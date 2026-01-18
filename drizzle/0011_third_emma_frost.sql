CREATE TABLE `saved_searches` (
	`id` int AUTO_INCREMENT NOT NULL,
	`uniqueId` varchar(64) NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`filters` json NOT NULL,
	`notifyOnNewMatch` boolean DEFAULT false,
	`lastUsedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `saved_searches_id` PRIMARY KEY(`id`),
	CONSTRAINT `saved_searches_uniqueId_unique` UNIQUE(`uniqueId`)
);
