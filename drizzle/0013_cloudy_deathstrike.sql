ALTER TABLE `properties` ADD `hectares` decimal(10,2);--> statement-breakpoint
ALTER TABLE `properties` ADD `soilType` enum('agricola','ganadero','mixto','forestal','humedal','rocoso','arenoso','otro');--> statement-breakpoint
ALTER TABLE `properties` ADD `hasWater` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `properties` ADD `hasElectricity` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `properties` ADD `hasGas` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `properties` ADD `hasInternet` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `properties` ADD `hasSewage` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `properties` ADD `distanceToCity` int;--> statement-breakpoint
ALTER TABLE `properties` ADD `roadAccess` enum('asfalto','balasto','tierra','sin_acceso');