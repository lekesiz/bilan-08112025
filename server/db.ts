import { eq, and, desc, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  bilans, InsertBilan,
  competences, InsertCompetence,
  experiences, InsertExperience,
  evaluations, InsertEvaluation,
  recommandations, InsertRecommandation,
  seances, InsertSeance,
  messages, InsertMessage,
  documents, InsertDocument,
  analysesIA, InsertAnalyseIA,
  notifications, InsertNotification
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============ USERS ============
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "phone", "photoUrl", "bio", "specialization", "certifications", "availability"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllConsultants() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).where(eq(users.role, 'consultant'));
}

export async function getAllBeneficiaires() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(users).where(eq(users.role, 'beneficiaire'));
}

export async function updateUserProfile(userId: number, data: Partial<InsertUser>) {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set(data).where(eq(users.id, userId));
}

// ============ BILANS ============
export async function createBilan(bilan: InsertBilan) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(bilans).values(bilan);
  return Number((result as any).insertId);
}

export async function getBilanById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(bilans).where(eq(bilans.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getBilansByBeneficiaire(beneficiaireId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(bilans).where(eq(bilans.beneficiaireId, beneficiaireId)).orderBy(desc(bilans.createdAt));
}

export async function getBilansByConsultant(consultantId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(bilans).where(eq(bilans.consultantId, consultantId)).orderBy(desc(bilans.createdAt));
}

export async function getAllBilans() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(bilans).orderBy(desc(bilans.createdAt));
}

export async function updateBilan(id: number, data: Partial<InsertBilan>) {
  const db = await getDb();
  if (!db) return;
  await db.update(bilans).set(data).where(eq(bilans.id, id));
}

export async function deleteBilan(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(bilans).where(eq(bilans.id, id));
}

// ============ COMPETENCES ============
export async function createCompetence(competence: InsertCompetence) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(competences).values(competence);
  return Number((result as any).insertId);
}

export async function getCompetencesByBilan(bilanId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(competences).where(eq(competences.bilanId, bilanId));
}

export async function updateCompetence(id: number, data: Partial<InsertCompetence>) {
  const db = await getDb();
  if (!db) return;
  await db.update(competences).set(data).where(eq(competences.id, id));
}

export async function deleteCompetence(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(competences).where(eq(competences.id, id));
}

// ============ EXPERIENCES ============
export async function createExperience(experience: InsertExperience) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(experiences).values(experience);
  return Number((result as any).insertId);
}

export async function getExperiencesByBilan(bilanId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(experiences).where(eq(experiences.bilanId, bilanId));
}

export async function updateExperience(id: number, data: Partial<InsertExperience>) {
  const db = await getDb();
  if (!db) return;
  await db.update(experiences).set(data).where(eq(experiences.id, id));
}

export async function deleteExperience(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(experiences).where(eq(experiences.id, id));
}

// ============ EVALUATIONS ============
export async function createEvaluation(evaluation: InsertEvaluation) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(evaluations).values(evaluation);
  return Number((result as any).insertId);
}

export async function getEvaluationsByBilan(bilanId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(evaluations).where(eq(evaluations.bilanId, bilanId));
}

export async function updateEvaluation(id: number, data: Partial<InsertEvaluation>) {
  const db = await getDb();
  if (!db) return;
  await db.update(evaluations).set(data).where(eq(evaluations.id, id));
}

// ============ RECOMMANDATIONS ============
export async function createRecommandation(recommandation: InsertRecommandation) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(recommandations).values(recommandation);
  return Number((result as any).insertId);
}

export async function getRecommandationsByBilan(bilanId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(recommandations).where(eq(recommandations.bilanId, bilanId));
}

export async function updateRecommandation(id: number, data: Partial<InsertRecommandation>) {
  const db = await getDb();
  if (!db) return;
  await db.update(recommandations).set(data).where(eq(recommandations.id, id));
}

// ============ SEANCES ============
export async function createSeance(seance: InsertSeance) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(seances).values(seance);
  return Number((result as any).insertId);
}

export async function getSeancesByBilan(bilanId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(seances).where(eq(seances.bilanId, bilanId)).orderBy(seances.dateHeure);
}

export async function updateSeance(id: number, data: Partial<InsertSeance>) {
  const db = await getDb();
  if (!db) return;
  await db.update(seances).set(data).where(eq(seances.id, id));
}

export async function deleteSeance(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(seances).where(eq(seances.id, id));
}

// ============ MESSAGES ============
export async function createMessage(message: InsertMessage) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(messages).values(message);
  return Number((result as any).insertId);
}

export async function getMessagesByBilan(bilanId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(messages).where(eq(messages.bilanId, bilanId)).orderBy(messages.createdAt);
}

export async function markMessageAsRead(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(messages).set({ lu: true }).where(eq(messages.id, id));
}

export async function getUnreadMessagesCount(userId: number) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select().from(messages).where(
    and(eq(messages.destinataireId, userId), eq(messages.lu, false))
  );
  return result.length;
}

// ============ DOCUMENTS ============
export async function createDocument(document: InsertDocument) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(documents).values(document);
  return Number((result as any).insertId);
}

export async function getDocumentsByBilan(bilanId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(documents).where(eq(documents.bilanId, bilanId)).orderBy(desc(documents.createdAt));
}

export async function updateDocument(id: number, data: Partial<InsertDocument>) {
  const db = await getDb();
  if (!db) return null;
  await db.update(documents).set(data).where(eq(documents.id, id));
  return true;
}

// ============ ANALYSES IA ============
export async function createAnalyseIA(analyse: InsertAnalyseIA) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(analysesIA).values(analyse);
  return Number((result as any).insertId);
}

export async function getAnalysesByBilan(bilanId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(analysesIA).where(eq(analysesIA.bilanId, bilanId)).orderBy(desc(analysesIA.createdAt));
}

// ============ NOTIFICATIONS ============
export async function createNotification(notification: InsertNotification) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(notifications).values(notification);
  return Number((result as any).insertId);
}

export async function getNotificationsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt)).limit(50);
}

export async function markNotificationAsRead(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(notifications).set({ lue: true }).where(eq(notifications.id, id));
}

export async function getUnreadNotificationsCount(userId: number) {
  const db = await getDb();
  if (!db) return 0;
  const result = await db.select().from(notifications).where(
    and(eq(notifications.userId, userId), eq(notifications.lue, false))
  );
  return result.length;
}
