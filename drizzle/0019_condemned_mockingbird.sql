CREATE TABLE `price_alert_notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`uniqueId` varchar(64) NOT NULL,
	`userId` int NOT NULL,
	`propertyId` int NOT NULL,
	`priceHistoryId` int NOT NULL,
	`notificationType` enum('whatsapp','email','push') NOT NULL,
	`oldPrice` int NOT NULL,
	`newPrice` int NOT NULL,
	`changePercentage` decimal(5,2) NOT NULL,
	`status` enum('pending','sent','failed','clicked') NOT NULL DEFAULT 'pending',
	`sentAt` timestamp,
	`clickedAt` timestamp,
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `price_alert_notifications_id` PRIMARY KEY(`id`),
	CONSTRAINT `price_alert_notifications_uniqueId_unique` UNIQUE(`uniqueId`)
);
