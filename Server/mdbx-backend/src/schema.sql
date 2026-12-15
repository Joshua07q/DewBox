-- Schema-only bootstrap derived from backup.sql. No data is included.

CREATE TABLE IF NOT EXISTS `user` (
  `id` varchar(36) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `mobile` varchar(255) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `balance` decimal(10,2) NOT NULL DEFAULT '0.00',
  `subscriber_id` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_e12875dfb3b1d92d7d7c5377e2` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `coop` (
  `coop_id` int NOT NULL,
  `type` int DEFAULT NULL,
  `coop_name` varchar(45) DEFAULT NULL,
  `coop_contact_name` varchar(45) DEFAULT NULL,
  `contact_phoneno` int DEFAULT NULL,
  `coop_adress_line1` varchar(45) DEFAULT NULL,
  `coop_adress_line2` varchar(45) DEFAULT NULL,
  `city` varchar(45) DEFAULT NULL,
  `state` varchar(45) DEFAULT NULL,
  `state_registration#` varchar(45) DEFAULT NULL,
  `purpose` varchar(45) DEFAULT NULL,
  `motto` varchar(45) DEFAULT NULL,
  `country` varchar(4) DEFAULT NULL,
  `subscription` decimal(10,0) DEFAULT NULL,
  PRIMARY KEY (`coop_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `coop_members` (
  `coop_id` int NOT NULL,
  `membership_serial#` int DEFAULT NULL,
  `membership_officialid` varchar(12) DEFAULT NULL,
  `member_name` varchar(45) DEFAULT NULL,
  `member_phoneno` int DEFAULT NULL,
  `subscription_ytd` decimal(10,0) DEFAULT NULL,
  `coop_loan_collected` decimal(10,0) DEFAULT NULL,
  `coop_loan_repayment` decimal(10,0) DEFAULT NULL,
  `coop_loan_repaid` decimal(10,0) DEFAULT NULL,
  `coop_investment` decimal(10,0) DEFAULT NULL,
  `coop_investment_yield` decimal(10,0) DEFAULT NULL,
  `coop_investment_payback` decimal(10,0) DEFAULT NULL,
  `coop_mdbx_subscriber_id` int DEFAULT NULL,
  `date_loan_disbursed` date DEFAULT NULL,
  `date_loan_matures` date DEFAULT NULL,
  `loan_repayment_frequency` int DEFAULT NULL,
  `date_investment_begins` date DEFAULT NULL,
  `date_investment_matures` date DEFAULT NULL,
  `investment_repayment_frequency` int DEFAULT NULL,
  PRIMARY KEY (`coop_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `coop_types` (
  `coop_type_id` int NOT NULL,
  `coop_type_description` varchar(45) DEFAULT NULL,
  PRIMARY KEY (`coop_type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `device_used_type` (
  `device_used_id` int NOT NULL,
  `device_name` varchar(45) NOT NULL,
  PRIMARY KEY (`device_used_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `grants_yearly` (
  `grants_year` year NOT NULL,
  `cashgrant_01` decimal(10,0) DEFAULT NULL,
  `cashgrant_02` decimal(10,0) DEFAULT NULL,
  `cashgrant_03` decimal(10,0) DEFAULT NULL,
  `cashgrant_04` decimal(10,0) DEFAULT NULL,
  `grant_egfed` decimal(10,0) DEFAULT NULL,
  `cash01_year_limit` decimal(10,0) DEFAULT NULL,
  `cash02_year_limit` decimal(10,0) DEFAULT NULL,
  `cash03_year_limit` decimal(10,0) DEFAULT NULL,
  `cash04_year_limit` decimal(10,0) DEFAULT NULL,
  `egfed_year_limit` decimal(10,0) DEFAULT NULL,
  `cash01_ytdno_given` decimal(10,0) DEFAULT NULL,
  `cash02_ytdno_given` decimal(10,0) DEFAULT NULL,
  `cash03_ytdno_given` decimal(10,0) DEFAULT NULL,
  `cash04_ytdno_given` decimal(10,0) DEFAULT NULL,
  `egfed_ytdno_given` decimal(10,0) DEFAULT NULL,
  PRIMARY KEY (`grants_year`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `service_channels` (
  `service_channel_id` int NOT NULL,
  `service_channel_description` varchar(45) DEFAULT NULL,
  `service_channel_ytdno` int DEFAULT NULL,
  `service_channel_ytdamount` decimal(10,0) DEFAULT NULL,
  `service_channel_mtdno` int DEFAULT NULL,
  `service_channel_mtdamount` decimal(10,0) DEFAULT NULL,
  PRIMARY KEY (`service_channel_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `subscriber_balance` (
  `subscriber_id` int NOT NULL,
  `mtd_contributed` decimal(11,0) DEFAULT NULL,
  `ytd_contributed` decimal(12,0) DEFAULT NULL,
  `available_balance` decimal(12,0) NOT NULL,
  `mtd_wallets` decimal(12,0) DEFAULT NULL,
  `mtd_wallets_copy1` decimal(12,0) DEFAULT NULL,
  `mtd_esusu` decimal(12,0) DEFAULT NULL,
  `ytd_esusu` decimal(12,0) DEFAULT NULL,
  `mtd_purchases` decimal(12,0) DEFAULT NULL,
  `ytd_purchases` decimal(12,0) DEFAULT NULL,
  PRIMARY KEY (`subscriber_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `subscriber_beneficiaries` (
  `subscriber_id` int NOT NULL,
  `beneficiary_serial#` int NOT NULL,
  `beneficiary_surname` varchar(45) DEFAULT NULL,
  `percent_benefit` int DEFAULT NULL,
  PRIMARY KEY (`subscriber_id`),
  UNIQUE KEY `beneficiary_serial#_UNIQUE` (`beneficiary_serial#`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `subscribers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `firstname` varchar(255) NOT NULL,
  `address1` varchar(255) NOT NULL,
  `country` varchar(255) NOT NULL,
  `state` varchar(255) NOT NULL,
  `dob` date NOT NULL,
  `mobile` varchar(255) NOT NULL,
  `alternatePhone` varchar(255) DEFAULT NULL,
  `currency` varchar(255) NOT NULL,
  `referral` varchar(255) DEFAULT NULL,
  `referralPhone` varchar(255) DEFAULT NULL,
  `nextOfKinName` varchar(255) NOT NULL,
  `nextOfKinContact` varchar(255) NOT NULL,
  `surname` varchar(255) NOT NULL,
  `city` varchar(255) NOT NULL,
  `gender` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `userId` varchar(255) DEFAULT NULL,
  `othername` varchar(255) DEFAULT NULL,
  `lga` varchar(255) DEFAULT NULL,
  `joinEsusu` varchar(255) NOT NULL DEFAULT 'no',
  `contribution_mode` varchar(32) NOT NULL DEFAULT 'auto',
  `ica_balance` decimal(10,2) NOT NULL DEFAULT '0.00',
  `piggy_balance` decimal(10,2) NOT NULL DEFAULT '0.00',
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  PRIMARY KEY (`id`),
  UNIQUE KEY `REL_3e82da94a504e2d6dff5c9f393` (`userId`),
  CONSTRAINT `FK_3e82da94a504e2d6dff5c9f393f` FOREIGN KEY (`userId`) REFERENCES `user` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `transaction` (
  `id` varchar(36) NOT NULL,
  `type` enum('contribution','withdrawal') NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `currency` varchar(255) NOT NULL,
  `status` enum('pending','completed','failed') NOT NULL DEFAULT 'pending',
  `createdAt` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  `userId` varchar(36) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `FK_605baeb040ff0fae995404cea37` (`userId`),
  CONSTRAINT `FK_605baeb040ff0fae995404cea37` FOREIGN KEY (`userId`) REFERENCES `user` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `transaction_type` (
  `transaction_type_id` int NOT NULL,
  `transaction_type` varchar(45) DEFAULT NULL,
  PRIMARY KEY (`transaction_type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `transactions_mdbx` (
  `subscriber_id` int NOT NULL,
  `lineno` int DEFAULT NULL,
  `date` date DEFAULT NULL,
  `timestamp` timestamp(6) NULL DEFAULT NULL,
  `service_channel_id` int DEFAULT NULL,
  `transaction_type_id` int DEFAULT NULL,
  `device_used_id` int DEFAULT NULL,
  `opening_balance` decimal(10,0) DEFAULT NULL,
  `amount_transaction` decimal(10,0) DEFAULT NULL,
  PRIMARY KEY (`subscriber_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `email` varchar(255) DEFAULT NULL,
  `password` varchar(255) NOT NULL,
  `mobile` varchar(255) NOT NULL,
  `random_number` varchar(6) NOT NULL DEFAULT '381922',
  PRIMARY KEY (`id`),
  UNIQUE KEY `IDX_d376a9f93bba651f32a2c03a7d` (`mobile`),
  UNIQUE KEY `IDX_97672ac88f789774dd47f7c8be` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `wallets_pay` (
  `wallet_id` int NOT NULL,
  `line_no` int NOT NULL,
  `paid_invoice_ref` decimal(10,0) DEFAULT NULL,
  `invoice_amount` decimal(10,0) DEFAULT NULL,
  `amount_paid` decimal(10,0) DEFAULT NULL,
  PRIMARY KEY (`wallet_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `wallets_subscribers` (
  `subscriber_id` int NOT NULL,
  `wallets_serial#` int DEFAULT NULL,
  `wallets_amount_created` decimal(10,0) DEFAULT NULL,
  `wallets_available_balance` decimal(10,0) DEFAULT NULL,
  PRIMARY KEY (`subscriber_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `yearly_summary` (
  `year` year NOT NULL,
  `subscriber_id` int NOT NULL,
  `piggy` decimal(10,0) DEFAULT NULL,
  `ica` decimal(10,0) DEFAULT NULL,
  `wallets` decimal(10,0) DEFAULT NULL,
  `purchases` decimal(10,0) DEFAULT NULL,
  `loans` decimal(10,0) DEFAULT NULL,
  `coop_esusu` decimal(10,0) DEFAULT NULL,
  `coop_external` decimal(10,0) DEFAULT NULL,
  PRIMARY KEY (`year`,`subscriber_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
