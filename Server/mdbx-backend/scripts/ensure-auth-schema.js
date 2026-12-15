require('dotenv').config();

const fs = require('fs');
const path = require('path');
const pool = require('../src/db');

const schemaPath = path.join(__dirname, '../src/schema.sql');

function getSchemaStatements() {
  const schema = fs.readFileSync(schemaPath, 'utf8');
  const statements = schema.match(
    /CREATE TABLE IF NOT EXISTS\s+`[^`]+`\s*\([\s\S]*?\)\s*ENGINE=[^;]+;/gi,
  );

  if (!statements?.length) {
    throw new Error(`No table definitions found in ${schemaPath}`);
  }

  return statements;
}

async function ensureOptionalSubscriberColumns(connection) {
  const [columns] = await connection.query(
    `SELECT COLUMN_NAME
       FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'subscribers'`,
  );
  const columnNames = new Set(columns.map(({ COLUMN_NAME }) => COLUMN_NAME));

  const missingColumns = [
    ['lga', '`lga` varchar(255) DEFAULT NULL'],
    ['joinEsusu', "`joinEsusu` varchar(255) NOT NULL DEFAULT 'no'"],
    ['contribution_mode', "`contribution_mode` varchar(32) NOT NULL DEFAULT 'auto'"],
    ['ica_balance', "`ica_balance` decimal(10,2) NOT NULL DEFAULT '0.00'"],
    ['piggy_balance', "`piggy_balance` decimal(10,2) NOT NULL DEFAULT '0.00'"],
    ['createdAt', '`createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6)'],
  ];

  for (const [name, definition] of missingColumns) {
    if (!columnNames.has(name)) {
      await connection.query(`ALTER TABLE \`subscribers\` ADD COLUMN ${definition}`);
    }
  }
}

async function copyLegacyAccounts(connection) {
  const [legacyUsers] = await connection.query(
    `SELECT TABLE_NAME
       FROM information_schema.TABLES
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'users'`,
  );

  if (legacyUsers.length) {
    await connection.query(
      `INSERT IGNORE INTO \`user\`
         (\`id\`, \`name\`, \`email\`, \`mobile\`, \`password\`, \`balance\`, \`subscriber_id\`)
       SELECT UUID(),
              COALESCE(NULLIF(TRIM(CONCAT_WS(' ', s.firstname, s.surname)), ''), u.mobile),
              COALESCE(NULLIF(TRIM(u.email), ''), CONCAT('legacy-user-', u.id, '@invalid.local')),
              u.mobile,
              u.password,
              0.00,
              CAST(s.id AS CHAR)
         FROM \`users\` u
         LEFT JOIN \`subscribers\` s ON s.mobile = u.mobile
        WHERE u.mobile IS NOT NULL
          AND u.password IS NOT NULL
          AND u.password <> ''`,
    );
  }

  await connection.query(
    `INSERT IGNORE INTO \`user\`
       (\`id\`, \`name\`, \`email\`, \`mobile\`, \`password\`, \`balance\`, \`subscriber_id\`)
     SELECT UUID(),
            COALESCE(NULLIF(TRIM(CONCAT_WS(' ', s.firstname, s.surname)), ''), s.mobile),
            CONCAT('legacy-subscriber-', s.id, '@invalid.local'),
            s.mobile,
            s.password,
            0.00,
            CAST(s.id AS CHAR)
       FROM \`subscribers\` s
      WHERE s.mobile IS NOT NULL
        AND s.password IS NOT NULL
        AND s.password <> ''
        AND NOT EXISTS (
          SELECT 1 FROM \`user\` u WHERE u.mobile = s.mobile
        )`,
  );
}

async function main() {
  const connection = await pool.getConnection();

  try {
    await connection.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const statement of getSchemaStatements()) {
      await connection.query(statement);
    }
    await connection.query('SET FOREIGN_KEY_CHECKS = 1');

    await ensureOptionalSubscriberColumns(connection);
    await copyLegacyAccounts(connection);
    console.log('Database schema is ready.');
  } finally {
    connection.release();
  }
}

main()
  .catch((error) => {
    console.error('Could not prepare the database schema:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
