CREATE TABLE `analysesIA` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bilanId` int NOT NULL,
	`type` enum('analyse_competences','recommandation_metiers','generation_document','analyse_predictive') NOT NULL,
	`prompt` text,
	`reponse` text,
	`metadonnees` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `analysesIA_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `bilans` (
	`id` int AUTO_INCREMENT NOT NULL,
	`beneficiaireId` int NOT NULL,
	`consultantId` int,
	`titre` varchar(255) NOT NULL,
	`statut` enum('en_attente','preliminaire','investigation','conclusion','termine','archive') NOT NULL DEFAULT 'en_attente',
	`phase` enum('preliminaire','investigation','conclusion') DEFAULT 'preliminaire',
	`objectifs` text,
	`dateDebut` timestamp,
	`dateFin` timestamp,
	`progression` int DEFAULT 0,
	`heuresRealisees` int DEFAULT 0,
	`heuresPrevues` int DEFAULT 24,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `bilans_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `competences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bilanId` int NOT NULL,
	`nom` varchar(255) NOT NULL,
	`categorie` enum('technique','transversale','comportementale','linguistique') NOT NULL,
	`niveau` enum('debutant','intermediaire','avance','expert'),
	`description` text,
	`source` enum('cv','auto_evaluation','consultant','ia') DEFAULT 'auto_evaluation',
	`validee` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `competences_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bilanId` int NOT NULL,
	`type` enum('synthese','plan_action','fiche_metier','rapport_phase') NOT NULL,
	`titre` varchar(255) NOT NULL,
	`contenu` text,
	`url` varchar(500),
	`genereParIA` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `documents_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `evaluations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bilanId` int NOT NULL,
	`type` enum('auto_evaluation','questionnaire_motivation','test_personnalite','evaluation_consultant') NOT NULL,
	`titre` varchar(255) NOT NULL,
	`reponses` text,
	`score` int,
	`analyse` text,
	`completee` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `evaluations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `experiences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bilanId` int NOT NULL,
	`poste` varchar(255) NOT NULL,
	`entreprise` varchar(255),
	`dateDebut` varchar(50),
	`dateFin` varchar(50),
	`description` text,
	`competencesAcquises` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `experiences_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bilanId` int NOT NULL,
	`expediteurId` int NOT NULL,
	`destinataireId` int NOT NULL,
	`contenu` text NOT NULL,
	`lu` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`titre` varchar(255) NOT NULL,
	`message` text NOT NULL,
	`type` enum('info','rappel','action_requise','nouveau_message') DEFAULT 'info',
	`lue` boolean DEFAULT false,
	`lien` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `recommandations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bilanId` int NOT NULL,
	`type` enum('metier','formation','action') NOT NULL,
	`titre` varchar(255) NOT NULL,
	`description` text,
	`scoreCompatibilite` int,
	`arguments` text,
	`ecartCompetences` text,
	`sourceIA` boolean DEFAULT true,
	`validee` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `recommandations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `seances` (
	`id` int AUTO_INCREMENT NOT NULL,
	`bilanId` int NOT NULL,
	`titre` varchar(255) NOT NULL,
	`dateHeure` timestamp NOT NULL,
	`duree` int DEFAULT 120,
	`type` enum('entretien_preliminaire','seance_investigation','seance_conclusion','suivi') NOT NULL,
	`statut` enum('planifiee','confirmee','realisee','annulee') DEFAULT 'planifiee',
	`notes` text,
	`compteRendu` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `seances_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` enum('beneficiaire','consultant','admin') NOT NULL DEFAULT 'beneficiaire';--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `bio` text;--> statement-breakpoint
ALTER TABLE `users` ADD `specialization` text;--> statement-breakpoint
ALTER TABLE `users` ADD `certifications` text;--> statement-breakpoint
ALTER TABLE `users` ADD `availability` text;