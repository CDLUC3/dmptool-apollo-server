-- Monthly usage statistics per affiliation, for its admins: plans created, users joined, plans
-- shared and plans exported. The migration from the Rails DMP Tool fills the months Rails counted,
-- and a script adds each new month.
--
-- One row per affiliation, statType, month and filtered:
--   statType  PLANS_CREATED, USERS_JOINED, PLANS_SHARED or PLANS_EXPORTED
--   date      the last day of the month counted
--   filtered  1 when the count leaves out test plans
--   details   for PLANS_CREATED only, the plans by template name:
--             {"byTemplate": [{"name": "...", "count": 3}], "usingTemplate": [...]}
--             byTemplate counts the affiliation's users' plans, usingTemplate the plans on the
--             affiliation's own templates
CREATE TABLE `usageStats` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `affiliationId` varchar(255) NOT NULL,
  `statType` varchar(32) NOT NULL,
  `date` date NOT NULL,
  `count` int unsigned NOT NULL DEFAULT 0,
  `details` json DEFAULT NULL,
  `filtered` tinyint(1) NOT NULL DEFAULT 0,
  `createdById` int unsigned NOT NULL,
  `created` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `modifiedById` int unsigned NOT NULL,
  `modified` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `usageStats_affiliation_type_date_filtered` (`affiliationId`, `statType`, `date`, `filtered`),
  KEY `createdById` (`createdById`),
  KEY `modifiedById` (`modifiedById`),
  CONSTRAINT `usageStats_createdById_fk` FOREIGN KEY (`createdById`) REFERENCES `users` (`id`),
  CONSTRAINT `usageStats_modifiedById_fk` FOREIGN KEY (`modifiedById`) REFERENCES `users` (`id`),
  CONSTRAINT `usageStats_affiliationId_fk` FOREIGN KEY (`affiliationId`) REFERENCES `affiliations` (`uri`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- How many times each plan has been downloaded. totalDownloadCount counts every download;
-- externalDownloadCount the ones from outside the DMP Tool's own pages.
ALTER TABLE plans
  ADD COLUMN totalDownloadCount INT UNSIGNED NOT NULL DEFAULT 0,
  ADD COLUMN externalDownloadCount INT UNSIGNED NOT NULL DEFAULT 0;
