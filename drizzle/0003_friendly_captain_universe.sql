CREATE TABLE `favorite_folder_items` (
	`id` int AUTO_INCREMENT NOT NULL,
	`uniqueId` varchar(64) NOT NULL,
	`folderId` int NOT NULL,
	`favoriteId` int NOT NULL,
	`sortOrder` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `favorite_folder_items_id` PRIMARY KEY(`id`),
	CONSTRAINT `favorite_folder_items_uniqueId_unique` UNIQUE(`uniqueId`)
);
--> statement-breakpoint
CREATE TABLE `favorite_folders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`uniqueId` varchar(64) NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`color` varchar(20) DEFAULT '#3b82f6',
	`icon` varchar(50) DEFAULT 'folder',
	`sortOrder` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `favorite_folders_id` PRIMARY KEY(`id`),
	CONSTRAINT `favorite_folders_uniqueId_unique` UNIQUE(`uniqueId`)
);
