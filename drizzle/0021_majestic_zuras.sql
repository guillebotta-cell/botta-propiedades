ALTER TABLE `properties` ADD `totalUnits` int;--> statement-breakpoint
ALTER TABLE `properties` ADD `totalFloors` int;--> statement-breakpoint
ALTER TABLE `properties` ADD `occupancyRate` int;--> statement-breakpoint
ALTER TABLE `properties` ADD `monthlyIncome` int;--> statement-breakpoint
ALTER TABLE `properties` ADD `vehicleCapacity` int;--> statement-breakpoint
ALTER TABLE `properties` ADD `garageType` enum('cubierto','descubierto','subterraneo','mixto');--> statement-breakpoint
ALTER TABLE `properties` ADD `hasSecurityGate` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `properties` ADD `has24hSecurity` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `properties` ADD `ceilingHeight` decimal(5,2);--> statement-breakpoint
ALTER TABLE `properties` ADD `hasTruckAccess` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `properties` ADD `hasLoadingDock` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `properties` ADD `floorType` enum('hormigon','asfalto','tierra','ceramico','otro');--> statement-breakpoint
ALTER TABLE `properties` ADD `unitsInComplex` int;--> statement-breakpoint
ALTER TABLE `properties` ADD `monthlyExpenses` int;--> statement-breakpoint
ALTER TABLE `properties` ADD `hasCommonAreas` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `properties` ADD `hasPool` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `properties` ADD `hasBBQ` boolean DEFAULT false;