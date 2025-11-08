import { describe, it, expect, beforeEach, vi } from 'vitest';
import { logActivity, ActivityActions, ActivityEntities } from './activityLogger';

// Mock de la base de données
vi.mock('./db', () => ({
  getDb: vi.fn().mockResolvedValue({
    insert: vi.fn().mockReturnValue({
      values: vi.fn().mockResolvedValue([{ insertId: 1 }])
    })
  })
}));

describe('Module ActivityLogger', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('devrait enregistrer une activité avec tous les champs requis', async () => {
    const logData = {
      userId: 1,
      userRole: 'consultant' as const,
      action: ActivityActions.BILAN_CREATED,
      entity: ActivityEntities.BILAN,
      entityId: 123,
      details: JSON.stringify({ titre: 'Nouveau bilan' })
    };

    const result = await logActivity(logData);
    
    expect(result).toBeDefined();
    expect(result.success).toBe(true);
  });

  it('devrait accepter des détails sous forme d\'objet', async () => {
    const logData = {
      userId: 1,
      userRole: 'beneficiaire' as const,
      action: ActivityActions.MESSAGE_SENT,
      entity: ActivityEntities.MESSAGE,
      entityId: 456,
      details: { contenu: 'Bonjour', destinataire: 2 }
    };

    const result = await logActivity(logData);
    
    expect(result).toBeDefined();
    expect(result.success).toBe(true);
  });

  it('devrait gérer les erreurs de base de données', async () => {
    const mockError = new Error('Database error');
    vi.mocked(logActivity).mockRejectedValueOnce(mockError);

    const logData = {
      userId: 1,
      userRole: 'admin' as const,
      action: ActivityActions.USER_UPDATED,
      entity: ActivityEntities.USER,
      entityId: 789
    };

    await expect(logActivity(logData)).rejects.toThrow('Database error');
  });

  it('devrait valider les types d\'action', () => {
    const validActions = Object.values(ActivityActions);
    
    expect(validActions).toContain(ActivityActions.BILAN_CREATED);
    expect(validActions).toContain(ActivityActions.MESSAGE_SENT);
    expect(validActions).toContain(ActivityActions.DOCUMENT_GENERATED);
    expect(validActions).toContain(ActivityActions.USER_LOGIN);
  });

  it('devrait valider les types d\'entité', () => {
    const validEntities = Object.values(ActivityEntities);
    
    expect(validEntities).toContain(ActivityEntities.BILAN);
    expect(validEntities).toContain(ActivityEntities.MESSAGE);
    expect(validEntities).toContain(ActivityEntities.DOCUMENT);
    expect(validEntities).toContain(ActivityEntities.USER);
  });
});

describe('ActivityActions - Constantes', () => {
  it('devrait avoir toutes les actions de bilan', () => {
    expect(ActivityActions.BILAN_CREATED).toBe('bilan_created');
    expect(ActivityActions.BILAN_UPDATED).toBe('bilan_updated');
    expect(ActivityActions.BILAN_DELETED).toBe('bilan_deleted');
    expect(ActivityActions.BILAN_STATUS_CHANGED).toBe('bilan_status_changed');
  });

  it('devrait avoir toutes les actions de message', () => {
    expect(ActivityActions.MESSAGE_SENT).toBe('message_sent');
    expect(ActivityActions.MESSAGE_READ).toBe('message_read');
  });

  it('devrait avoir toutes les actions de document', () => {
    expect(ActivityActions.DOCUMENT_GENERATED).toBe('document_generated');
    expect(ActivityActions.DOCUMENT_DOWNLOADED).toBe('document_downloaded');
  });

  it('devrait avoir toutes les actions utilisateur', () => {
    expect(ActivityActions.USER_LOGIN).toBe('user_login');
    expect(ActivityActions.USER_LOGOUT).toBe('user_logout');
    expect(ActivityActions.USER_CREATED).toBe('user_created');
    expect(ActivityActions.USER_UPDATED).toBe('user_updated');
  });
});

describe('ActivityEntities - Constantes', () => {
  it('devrait avoir toutes les entités principales', () => {
    expect(ActivityEntities.BILAN).toBe('bilan');
    expect(ActivityEntities.COMPETENCE).toBe('competence');
    expect(ActivityEntities.EVALUATION).toBe('evaluation');
    expect(ActivityEntities.MESSAGE).toBe('message');
    expect(ActivityEntities.SEANCE).toBe('seance');
    expect(ActivityEntities.DOCUMENT).toBe('document');
    expect(ActivityEntities.USER).toBe('user');
    expect(ActivityEntities.RECOMMENDATION).toBe('recommendation');
  });
});
