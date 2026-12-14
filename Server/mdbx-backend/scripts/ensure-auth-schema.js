require('dotenv').config();

const pool = require('../src/db');

const createAuthTables = [
  `CREATE TABLE IF NOT EXISTS \`user\` (
    \`id\` varchar(36) NOT NULL,
    \`name\` varchar(255) NOT NULL,
    \`email\` varchar(255) NOT NULL,
    \`mobile\` varchar(255) DEFAULT NULL,
    \`password\` varchar(255) NOT NULL,
    \`balance\` decimal(10,2) NOT NULL DEFAULT 0.00,
    \`subscriber_id\` varchar(255) DEFAULT NULL,
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_user_email\` (\`email\`),
    KEY \`idx_user_mobile\` (\`mobile\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`subscribers\` (
    \`id\` int NOT NULL AUTO_INCREMENT,
    \`firstname\` varchar(255) NOT NULL,
    \`address1\` varchar(255) NOT NULL,
    \`country\` varchar(255) NOT NULL,
    \`state\` varchar(255) NOT NULL,
    \`dob\` date NOT NULL,
    \`mobile\` varchar(255) NOT NULL,
    \`alternatePhone\` varchar(255) DEFAULT NULL,
    \`currency\` varchar(255) NOT NULL,
    \`referral\` varchar(255) DEFAULT NULL,
    \`referralPhone\` varchar(255) DEFAULT NULL,
    \`nextOfKinName\` varchar(255) NOT NULL,
    \`nextOfKinContact\` varchar(255) NOT NULL,
    \`surname\` varchar(255) NOT NULL,
    \`city\` varchar(255) NOT NULL,
    \`gender\` varchar(255) NOT NULL,
    \`password\` varchar(255) NOT NULL,
    \`userId\` varchar(255) DEFAULT NULL,
    \`othername\` varchar(255) DEFAULT NULL,
    \`lga\` varchar(255) DEFAULT NULL,
    \`joinEsusu\` varchar(255) NOT NULL DEFAULT 'no',
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_subscribers_user_id\` (\`userId\`),
    KEY \`idx_subscribers_mobile\` (\`mobile\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS \`users\` (
    \`id\` int NOT NULL AUTO_INCREMENT,
    \`email\` varchar(255) DEFAULT NULL,
    \`password\` varchar(255) NOT NULL,
    \`mobile\` varchar(255) NOT NULL,
    \`random_number\` varchar(6) NOT NULL DEFAULT '381922',
    PRIMARY KEY (\`id\`),
    UNIQUE KEY \`uq_users_mobile\` (\`mobile\`),
    UNIQUE KEY \`uq_users_email\` (\`email\`)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

async function ensureOptionalSubscriberColumns() {
  const [columns] = await pool.query(
    `SELECT COLUMN_NAME
       FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'subscribers'`,
  );
  const columnNames = new Set(columns.map(({ COLUMN_NAME }) => COLUMN_NAME));

  if (!columnNames.has('lga')) {
    await pool.query('ALTER TABLE `subscribers` ADD COLUMN `lga` varchar(255) DEFAULT NULL');
  }
  if (!columnNames.has('joinEsusu')) {
    await pool.query(
      "ALTER TABLE `subscribers` ADD COLUMN `joinEsusu` varchar(255) NOT NULL DEFAULT 'no'",
    );
  }
}

async function copyLegacyAccounts() {
  const [legacyUsers] = await pool.query(
    `SELECT TABLE_NAME
       FROM information_schema.TABLES
      WHERE TABLE_SCHEMA = DATABASE()
        AND TABLE_NAME = 'users'`,
  );

  if (legacyUsers.length) {
    await pool.query(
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

  await pool.query(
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
  for (const statement of createAuthTables) {
    await pool.query(statement);
  }

  await ensureOptionalSubscriberColumns();
  await copyLegacyAccounts();
  console.log('Auth database schema is ready.');
}

main()
  .catch((error) => {
    console.error('Could not prepare the auth database schema:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
