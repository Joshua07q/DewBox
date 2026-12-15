require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const backupPath = path.join(__dirname, '../src/backup.sql');

function getDatabaseConfig() {
  const host = process.env.MYSQLHOST || process.env.DB_HOST;
  const database = process.env.MYSQLDATABASE || process.env.DB_NAME;
  const user = process.env.MYSQLUSER || process.env.DB_USERNAME;
  const password = process.env.MYSQLPASSWORD || process.env.DB_PASSWORD;

  if (!host || !database || !user || !password) {
    throw new Error('Database connection settings are incomplete.');
  }

  const config = {
    host,
    port: Number(process.env.MYSQLPORT || process.env.DB_PORT || 3306),
    database,
    user,
    password,
    multipleStatements: true,
    connectTimeout: 30000,
  };

  if (host !== 'localhost' && host !== '127.0.0.1') {
    config.ssl = { rejectUnauthorized: false };
  }

  return config;
}

async function getTableNames(connection) {
  const [tables] = await connection.query(
    `SELECT TABLE_NAME
       FROM information_schema.TABLES
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_TYPE = 'BASE TABLE'`,
  );
  return tables.map(({ TABLE_NAME }) => TABLE_NAME);
}

async function assertDatabaseIsEmpty(connection, tableNames) {
  const populatedTables = [];

  for (const tableName of tableNames) {
    const escapedTableName = `\`${tableName.replace(/`/g, '``')}\``;
    const [[{ rowCount }]] = await connection.query(
      `SELECT COUNT(*) AS rowCount FROM ${escapedTableName}`,
    );
    if (Number(rowCount) > 0) populatedTables.push(tableName);
  }

  if (populatedTables.length) {
    throw new Error(
      `Refusing to import because the dev database contains rows in: ${populatedTables.join(', ')}`,
    );
  }
}

async function ensureSubscriberRegistrationColumns(connection) {
  const [columns] = await connection.query(
    `SELECT COLUMN_NAME
       FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'subscribers'`,
  );
  const columnNames = new Set(columns.map(({ COLUMN_NAME }) => COLUMN_NAME));

  if (!columnNames.has('lga')) {
    await connection.query('ALTER TABLE `subscribers` ADD COLUMN `lga` varchar(255) DEFAULT NULL');
  }
  if (!columnNames.has('joinEsusu')) {
    await connection.query(
      "ALTER TABLE `subscribers` ADD COLUMN `joinEsusu` varchar(255) NOT NULL DEFAULT 'no'",
    );
  }
}

function prepareBackupSql() {
  let sql = fs.readFileSync(backupPath, 'utf8');

  // These dump-only optimizations are unnecessary for InnoDB and may require
  // table-lock privileges that are not granted to the Railway app user.
  sql = sql.replace(/^\s*LOCK TABLES\s+.*?;\s*$/gim, '');
  sql = sql.replace(/^\s*UNLOCK TABLES\s*;\s*$/gim, '');
  sql = sql.replace(
    /^\s*\/\*!\d+\s+ALTER TABLE `[^`]+` (?:DISABLE|ENABLE) KEYS\s*\*\/;\s*$/gim,
    '',
  );

  return sql;
}

async function main() {
  if (process.env.ALLOW_DEV_DATABASE_IMPORT !== 'YES') {
    throw new Error(
      'Set ALLOW_DEV_DATABASE_IMPORT=YES in the dev service console to confirm this import.',
    );
  }

  if (!fs.existsSync(backupPath)) {
    throw new Error(`Database backup not found at ${backupPath}`);
  }

  const connection = await mysql.createConnection(getDatabaseConfig());

  try {
    const [[identity]] = await connection.query(
      'SELECT DATABASE() AS databaseName, @@hostname AS serverHost',
    );
    const tablesBefore = await getTableNames(connection);
    await assertDatabaseIsEmpty(connection, tablesBefore);

    console.log(
      `Importing backup into the explicitly confirmed target database ${identity.databaseName}.`,
    );

    await connection.query(prepareBackupSql());
    await ensureSubscriberRegistrationColumns(connection);

    const tablesAfter = await getTableNames(connection);
    let totalRows = 0;
    for (const tableName of tablesAfter) {
      const escapedTableName = `\`${tableName.replace(/`/g, '``')}\``;
      const [[{ rowCount }]] = await connection.query(
        `SELECT COUNT(*) AS rowCount FROM ${escapedTableName}`,
      );
      totalRows += Number(rowCount);
    }

    console.log(
      `Import complete: ${tablesAfter.length} tables and ${totalRows} rows are now in ${identity.databaseName}.`,
    );
  } finally {
    await connection.end();
  }
}

main().catch((error) => {
  console.error('Dev database import failed:', error.message);
  process.exitCode = 1;
});
