import { getDb } from "./db";
import { activityLogs, InsertActivityLog } from "../drizzle/schema";

/**
 * Module de gestion des logs d'activité
 * Trace toutes les actions importantes pour audit et conformité Qualiopi
 */

interface LogActivityParams {
  userId: number;
  userName?: string;
  userRole?: "beneficiaire" | "consultant" | "admin";
  action: string;
  entity?: string;
  entityId?: number;
  details?: string | object;
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Enregistre une activité dans les logs
 */
export async function logActivity(params: LogActivityParams): Promise<void> {
  try {
    const db = await getDb();
    if (!db) {
      console.warn("[Activity Logger] Database not available, skipping log");
      return;
    }

    const logEntry: InsertActivityLog = {
      userId: params.userId,
      userName: params.userName || null,
      userRole: params.userRole || null,
      action: params.action,
      entity: params.entity || null,
      entityId: params.entityId || null,
      details: typeof params.details === 'object' ? JSON.stringify(params.details) : params.details || null,
      ipAddress: params.ipAddress || null,
      userAgent: params.userAgent || null,
    };

    await db.insert(activityLogs).values(logEntry);
  } catch (error) {
    console.error("[Activity Logger] Failed to log activity:", error);
    // Ne pas propager l'erreur pour ne pas bloquer l'action principale
  }
}

/**
 * Actions prédéfinies pour cohérence
 */
export const ActivityActions = {
  // Authentification
  USER_LOGIN: "user_login",
  USER_LOGOUT: "user_logout",
  
  // Bilans
  BILAN_CREATED: "bilan_created",
  BILAN_UPDATED: "bilan_updated",
  BILAN_DELETED: "bilan_deleted",
  BILAN_STATUS_CHANGED: "bilan_status_changed",
  BILAN_PHASE_CHANGED: "bilan_phase_changed",
  
  // Évaluations
  EVALUATION_CREATED: "evaluation_created",
  EVALUATION_UPDATED: "evaluation_updated",
  EVALUATION_COMPLETED: "evaluation_completed",
  
  // Compétences
  COMPETENCE_ADDED: "competence_added",
  COMPETENCE_UPDATED: "competence_updated",
  COMPETENCE_DELETED: "competence_deleted",
  
  // Documents
  DOCUMENT_GENERATED: "document_generated",
  DOCUMENT_DOWNLOADED: "document_downloaded",
  DOCUMENT_DELETED: "document_deleted",
  
  // Messages
  MESSAGE_SENT: "message_sent",
  MESSAGE_READ: "message_read",
  
  // Séances
  SEANCE_SCHEDULED: "seance_scheduled",
  SEANCE_UPDATED: "seance_updated",
  SEANCE_CANCELLED: "seance_cancelled",
  SEANCE_COMPLETED: "seance_completed",
  
  // Analyses IA
  AI_ANALYSIS_REQUESTED: "ai_analysis_requested",
  AI_ANALYSIS_COMPLETED: "ai_analysis_completed",
  AI_RECOMMENDATION_GENERATED: "ai_recommendation_generated",
  
  // Administration
  USER_ROLE_CHANGED: "user_role_changed",
  USER_ACTIVATED: "user_activated",
  USER_DEACTIVATED: "user_deactivated",
  EXPORT_GENERATED: "export_generated",
  REPORT_GENERATED: "report_generated",
  
  // Système
  SYSTEM_ERROR: "system_error",
  SYSTEM_WARNING: "system_warning",
} as const;

/**
 * Entités prédéfinies
 */
export const ActivityEntities = {
  USER: "user",
  BILAN: "bilan",
  EVALUATION: "evaluation",
  COMPETENCE: "competence",
  DOCUMENT: "document",
  MESSAGE: "message",
  SEANCE: "seance",
  ANALYSE_IA: "analyse_ia",
  RECOMMANDATION: "recommandation",
  NOTIFICATION: "notification",
  EXPORT: "export",
} as const;

/**
 * Récupère les logs d'activité avec filtres
 */
export async function getActivityLogs(filters?: {
  userId?: number;
  action?: string;
  entity?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
}) {
  const db = await getDb();
  if (!db) {
    return [];
  }

  // Construction de la requête avec filtres
  let query = db.select().from(activityLogs);

  // Appliquer les filtres (simplification - dans une vraie app, utiliser drizzle query builder)
  const results = await query;

  // Filtrage manuel (à améliorer avec drizzle query builder)
  let filteredResults = results;

  if (filters?.userId) {
    filteredResults = filteredResults.filter(log => log.userId === filters.userId);
  }

  if (filters?.action) {
    filteredResults = filteredResults.filter(log => log.action === filters.action);
  }

  if (filters?.entity) {
    filteredResults = filteredResults.filter(log => log.entity === filters.entity);
  }

  if (filters?.startDate) {
    filteredResults = filteredResults.filter(log => 
      new Date(log.createdAt) >= filters.startDate!
    );
  }

  if (filters?.endDate) {
    filteredResults = filteredResults.filter(log => 
      new Date(log.createdAt) <= filters.endDate!
    );
  }

  // Trier par date décroissante
  filteredResults.sort((a, b) => 
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  // Limiter les résultats
  if (filters?.limit) {
    filteredResults = filteredResults.slice(0, filters.limit);
  }

  return filteredResults;
}

/**
 * Récupère les statistiques d'activité
 */
export async function getActivityStats(filters?: {
  startDate?: Date;
  endDate?: Date;
}) {
  const logs = await getActivityLogs(filters);

  const stats = {
    total: logs.length,
    byAction: {} as Record<string, number>,
    byEntity: {} as Record<string, number>,
    byUser: {} as Record<number, number>,
    byDay: {} as Record<string, number>,
  };

  logs.forEach(log => {
    // Par action
    stats.byAction[log.action] = (stats.byAction[log.action] || 0) + 1;

    // Par entité
    if (log.entity) {
      stats.byEntity[log.entity] = (stats.byEntity[log.entity] || 0) + 1;
    }

    // Par utilisateur
    stats.byUser[log.userId] = (stats.byUser[log.userId] || 0) + 1;

    // Par jour
    const day = new Date(log.createdAt).toISOString().split('T')[0];
    stats.byDay[day] = (stats.byDay[day] || 0) + 1;
  });

  return stats;
}
