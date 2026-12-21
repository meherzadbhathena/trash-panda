CREATE TABLE `endless` (
	`player` text PRIMARY KEY NOT NULL,
	`ticket` text,
	`seed` integer NOT NULL,
	`opened` integer NOT NULL,
	`alias` text,
	`score` integer DEFAULT 0 NOT NULL,
	`waves` integer DEFAULT 0 NOT NULL,
	`posted` integer DEFAULT 0 NOT NULL
);
CREATE INDEX `leader_order` ON `endless` (`score`,`posted`);
