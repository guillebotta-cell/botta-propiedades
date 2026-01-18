CREATE TABLE `team_goals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`uniqueId` varchar(64) NOT NULL,
	`teamLeaderId` int NOT NULL,
	`month` int NOT NULL,
	`year` int NOT NULL,
	`goalType` enum('sales','rentals','contacts','properties') NOT NULL,
	`targetValue` int NOT NULL,
	`currentValue` int NOT NULL DEFAULT 0,
	`notes` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `team_goals_id` PRIMARY KEY(`id`),
	CONSTRAINT `team_goals_uniqueId_unique` UNIQUE(`uniqueId`)
);
--> statement-breakpoint
CREATE TABLE `team_messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`uniqueId` varchar(64) NOT NULL,
	`senderId` int NOT NULL,
	`receiverId` int NOT NULL,
	`message` text NOT NULL,
	`isRead` boolean NOT NULL DEFAULT false,
	`readAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `team_messages_id` PRIMARY KEY(`id`),
	CONSTRAINT `team_messages_uniqueId_unique` UNIQUE(`uniqueId`)
);
