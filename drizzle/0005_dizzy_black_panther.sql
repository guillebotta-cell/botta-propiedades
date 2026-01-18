ALTER TABLE `notification_preferences` ADD `whatsappNotifications` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `users` ADD `whatsappPhone` varchar(20);