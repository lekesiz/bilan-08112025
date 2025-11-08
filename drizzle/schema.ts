import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extended with role-specific fields for BilanCompetence.AI
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["beneficiaire", "consultant", "admin"]).default("beneficiaire").notNull(),
  phone: varchar("phone", { length: 20 }),
  photoUrl: varchar("photoUrl", { length: 500 }), // URL de la photo de profil sur S3
  bio: text("bio"),
  specialization: text("specialization"), // Pour consultants
  certifications: text("certifications"), // Pour consultants
  availability: text("availability"), // JSON pour consultants
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Bilans de compétences
 */
export const bilans = mysqlTable("bilans", {
  id: int("id").autoincrement().primaryKey(),
  beneficiaireId: int("beneficiaireId").notNull(),
  consultantId: int("consultantId"),
  titre: varchar("titre", { length: 255 }).notNull(),
  statut: mysqlEnum("statut", ["en_attente", "preliminaire", "investigation", "conclusion", "termine", "archive"]).default("en_attente").notNull(),
  phase: mysqlEnum("phase", ["preliminaire", "investigation", "conclusion"]).default("preliminaire"),
  objectifs: text("objectifs"),
  dateDebut: timestamp("dateDebut"),
  dateFin: timestamp("dateFin"),
  progression: int("progression").default(0), // Pourcentage 0-100
  heuresRealisees: int("heuresRealisees").default(0),
  heuresPrevues: int("heuresPrevues").default(24),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Bilan = typeof bilans.$inferSelect;
export type InsertBilan = typeof bilans.$inferInsert;

/**
 * Compétences identifiées
 */
export const competences = mysqlTable("competences", {
  id: int("id").autoincrement().primaryKey(),
  bilanId: int("bilanId").notNull(),
  nom: varchar("nom", { length: 255 }).notNull(),
  categorie: mysqlEnum("categorie", ["technique", "transversale", "comportementale", "linguistique"]).notNull(),
  niveau: mysqlEnum("niveau", ["debutant", "intermediaire", "avance", "expert"]),
  description: text("description"),
  source: mysqlEnum("source", ["cv", "auto_evaluation", "consultant", "ia"]).default("auto_evaluation"),
  validee: boolean("validee").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Competence = typeof competences.$inferSelect;
export type InsertCompetence = typeof competences.$inferInsert;

/**
 * Expériences professionnelles
 */
export const experiences = mysqlTable("experiences", {
  id: int("id").autoincrement().primaryKey(),
  bilanId: int("bilanId").notNull(),
  poste: varchar("poste", { length: 255 }).notNull(),
  entreprise: varchar("entreprise", { length: 255 }),
  dateDebut: varchar("dateDebut", { length: 50 }),
  dateFin: varchar("dateFin", { length: 50 }),
  description: text("description"),
  competencesAcquises: text("competencesAcquises"), // JSON array
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Experience = typeof experiences.$inferSelect;
export type InsertExperience = typeof experiences.$inferInsert;

/**
 * Évaluations et questionnaires
 */
export const evaluations = mysqlTable("evaluations", {
  id: int("id").autoincrement().primaryKey(),
  bilanId: int("bilanId").notNull(),
  type: mysqlEnum("type", ["auto_evaluation", "questionnaire_motivation", "test_personnalite", "evaluation_consultant"]).notNull(),
  titre: varchar("titre", { length: 255 }).notNull(),
  reponses: text("reponses"), // JSON
  score: int("score"),
  analyse: text("analyse"),
  completee: boolean("completee").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Evaluation = typeof evaluations.$inferSelect;
export type InsertEvaluation = typeof evaluations.$inferInsert;

/**
 * Recommandations IA (métiers, formations)
 */
export const recommandations = mysqlTable("recommandations", {
  id: int("id").autoincrement().primaryKey(),
  bilanId: int("bilanId").notNull(),
  type: mysqlEnum("type", ["metier", "formation", "action"]).notNull(),
  titre: varchar("titre", { length: 255 }).notNull(),
  description: text("description"),
  scoreCompatibilite: int("scoreCompatibilite"), // 0-100
  arguments: text("arguments"), // JSON - raisons de la recommandation
  ecartCompetences: text("ecartCompetences"), // JSON - compétences manquantes
  sourceIA: boolean("sourceIA").default(true),
  validee: boolean("validee").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Recommandation = typeof recommandations.$inferSelect;
export type InsertRecommandation = typeof recommandations.$inferInsert;

/**
 * Séances et rendez-vous
 */
export const seances = mysqlTable("seances", {
  id: int("id").autoincrement().primaryKey(),
  bilanId: int("bilanId").notNull(),
  titre: varchar("titre", { length: 255 }).notNull(),
  dateHeure: timestamp("dateHeure").notNull(),
  duree: int("duree").default(120), // en minutes
  type: mysqlEnum("type", ["entretien_preliminaire", "seance_investigation", "seance_conclusion", "suivi"]).notNull(),
  statut: mysqlEnum("statut", ["planifiee", "confirmee", "realisee", "annulee"]).default("planifiee"),
  notes: text("notes"),
  compteRendu: text("compteRendu"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Seance = typeof seances.$inferSelect;
export type InsertSeance = typeof seances.$inferInsert;

/**
 * Messages entre consultant et bénéficiaire
 */
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  bilanId: int("bilanId").notNull(),
  expediteurId: int("expediteurId").notNull(),
  destinataireId: int("destinataireId").notNull(),
  contenu: text("contenu").notNull(),
  lu: boolean("lu").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;

/**
 * Documents générés (synthèses, plans d'action)
 */
export const documents = mysqlTable("documents", {
  id: int("id").autoincrement().primaryKey(),
  bilanId: int("bilanId").notNull(),
  type: mysqlEnum("type", ["synthese", "plan_action", "fiche_metier", "rapport_phase"]).notNull(),
  titre: varchar("titre", { length: 255 }).notNull(),
  contenu: text("contenu"), // Markdown ou HTML
  url: varchar("url", { length: 500 }), // URL du PDF généré
  genereParIA: boolean("genereParIA").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;

/**
 * Analyses IA et historique
 */
export const analysesIA = mysqlTable("analysesIA", {
  id: int("id").autoincrement().primaryKey(),
  bilanId: int("bilanId").notNull(),
  type: mysqlEnum("type", ["analyse_competences", "recommandation_metiers", "generation_document", "analyse_predictive"]).notNull(),
  prompt: text("prompt"),
  reponse: text("reponse"),
  metadonnees: text("metadonnees"), // JSON - tokens utilisés, modèle, etc.
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AnalyseIA = typeof analysesIA.$inferSelect;
export type InsertAnalyseIA = typeof analysesIA.$inferInsert;

/**
 * Notifications
 */
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  titre: varchar("titre", { length: 255 }).notNull(),
  message: text("message").notNull(),
  type: mysqlEnum("type", ["info", "rappel", "action_requise", "nouveau_message"]).default("info"),
  lue: boolean("lue").default(false),
  lien: varchar("lien", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = typeof notifications.$inferInsert;

/**
 * Logs d'activité système
 * Trace toutes les actions importantes pour audit et conformité
 */
export const activityLogs = mysqlTable("activity_logs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  userName: varchar("userName", { length: 255 }),
  userRole: mysqlEnum("userRole", ["beneficiaire", "consultant", "admin"]),
  action: varchar("action", { length: 100 }).notNull(), // Type d'action
  entity: varchar("entity", { length: 50 }), // Type d'entité concernée (bilan, user, message, etc.)
  entityId: int("entityId"), // ID de l'entité concernée
  details: text("details"), // Détails supplémentaires en JSON
  ipAddress: varchar("ipAddress", { length: 45 }), // IPv4 ou IPv6
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ActivityLog = typeof activityLogs.$inferSelect;
export type InsertActivityLog = typeof activityLogs.$inferInsert;
