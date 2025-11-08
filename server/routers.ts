import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import * as gemini from "./gemini";
import * as pdfGen from "./pdfGenerator";
import { storagePut } from "./storage";
import { franceTravailAPI } from "./franceTravailApi";
import * as excelExporter from "./excelExporter";
import { getActivityLogs, getActivityStats, logActivity, ActivityActions, ActivityEntities } from './activityLogger';
import { notifierNouveauMessage, notifierSeancePlanifiee, notifierDocumentGenere } from './emailService';

// Middleware pour vérifier le rôle
const consultantProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'consultant' && ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Accès réservé aux consultants' });
  }
  return next({ ctx });
});

const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Accès réservé aux administrateurs' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ============ PROFIL UTILISATEUR ============
  profile: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserById(ctx.user.id);
    }),
    
    update: protectedProcedure
      .input(z.object({
        name: z.string().optional(),
        phone: z.string().optional(),
        bio: z.string().optional(),
        specialization: z.string().optional(),
        certifications: z.string().optional(),
        availability: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateUserProfile(ctx.user.id, input);
        return { success: true };
      }),
    
    uploadPhoto: protectedProcedure
      .input(z.object({
        photoBase64: z.string(),
        mimeType: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { uploadProfilePhoto, validateImageMimeType, validateImageSize } = await import('./photoUpload');
        
        // Validation du type MIME
        if (!validateImageMimeType(input.mimeType)) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: 'Type de fichier non autorisé. Formats acceptés : JPEG, PNG, GIF, WebP' 
          });
        }
        
        // Validation de la taille
        if (!validateImageSize(input.photoBase64)) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: 'Fichier trop volumineux. Taille maximale : 2MB' 
          });
        }
        
        // Upload vers S3
        const photoUrl = await uploadProfilePhoto({
          userId: ctx.user.id,
          photoBase64: input.photoBase64,
          mimeType: input.mimeType,
        });
        
        // Mettre à jour le profil avec l'URL de la photo
        await db.updateUserProfile(ctx.user.id, { photoUrl });
        
        // Log de l'action
        await logActivity({
          userId: ctx.user.id,
          userName: ctx.user.name || undefined,
          userRole: ctx.user.role,
          action: 'profile_photo_updated',
          entity: ActivityEntities.USER,
          entityId: ctx.user.id,
        });
        
        return { photoUrl };
      }),
  }),

  // ============ BILANS ============
  bilans: router({
    // Créer un nouveau bilan
    create: protectedProcedure
      .input(z.object({
        titre: z.string(),
        objectifs: z.string().optional(),
        consultantId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const bilanId = await db.createBilan({
          beneficiaireId: ctx.user.id,
          consultantId: input.consultantId || null,
          titre: input.titre,
          objectifs: input.objectifs || null,
          statut: 'en_attente',
          phase: 'preliminaire',
        });
        
        // Log de l'action
        await logActivity({
          userId: ctx.user.id,
          userName: ctx.user.name || undefined,
          userRole: ctx.user.role,
          action: ActivityActions.BILAN_CREATED,
          entity: ActivityEntities.BILAN,
          entityId: bilanId || undefined,
          details: JSON.stringify({ titre: input.titre }),
        });
        
        return { bilanId };
      }),

    // Obtenir un bilan par ID
    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const bilan = await db.getBilanById(input.id);
        if (!bilan) {
          throw new TRPCError({ code: 'NOT_FOUND', message: 'Bilan non trouvé' });
        }
        
        // Vérifier les permissions
        if (ctx.user.role === 'beneficiaire' && bilan.beneficiaireId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }
        if (ctx.user.role === 'consultant' && bilan.consultantId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }
        
        return bilan;
      }),

    // Liste des bilans
    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role === 'admin') {
        return await db.getAllBilans();
      } else if (ctx.user.role === 'consultant') {
        return await db.getBilansByConsultant(ctx.user.id);
      } else {
        return await db.getBilansByBeneficiaire(ctx.user.id);
      }
    }),

    // Mettre à jour un bilan
    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        titre: z.string().optional(),
        statut: z.enum(['en_attente', 'preliminaire', 'investigation', 'conclusion', 'termine', 'archive']).optional(),
        phase: z.enum(['preliminaire', 'investigation', 'conclusion']).optional(),
        objectifs: z.string().optional(),
        progression: z.number().optional(),
        heuresRealisees: z.number().optional(),
        consultantId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        const bilan = await db.getBilanById(id);
        
        if (!bilan) {
          throw new TRPCError({ code: 'NOT_FOUND' });
        }
        
        // Vérifier les permissions
        if (ctx.user.role === 'beneficiaire' && bilan.beneficiaireId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }
        if (ctx.user.role === 'consultant' && bilan.consultantId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }
        
        await db.updateBilan(id, data);
        
        // Log de l'action
        await logActivity({
          userId: ctx.user.id,
          userName: ctx.user.name || undefined,
          userRole: ctx.user.role,
          action: ActivityActions.BILAN_UPDATED,
          entity: ActivityEntities.BILAN,
          entityId: id,
          details: JSON.stringify(data),
        });
        
        return { success: true };
      }),

    // Supprimer un bilan
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const bilan = await db.getBilanById(input.id);
        if (!bilan) {
          throw new TRPCError({ code: 'NOT_FOUND' });
        }
        
        if (ctx.user.role !== 'admin' && bilan.beneficiaireId !== ctx.user.id) {
          throw new TRPCError({ code: 'FORBIDDEN' });
        }
        
        await db.deleteBilan(input.id);
        
        // Log de l'action
        await logActivity({
          userId: ctx.user.id,
          userName: ctx.user.name || undefined,
          userRole: ctx.user.role,
          action: ActivityActions.BILAN_DELETED,
          entity: ActivityEntities.BILAN,
          entityId: input.id,
        });
        
        return { success: true };
      }),
  }),

  // ============ COMPETENCES ============
  competences: router({
    list: protectedProcedure
      .input(z.object({ bilanId: z.number() }))
      .query(async ({ input }) => {
        return await db.getCompetencesByBilan(input.bilanId);
      }),

    create: protectedProcedure
      .input(z.object({
        bilanId: z.number(),
        nom: z.string(),
        categorie: z.enum(['technique', 'transversale', 'comportementale', 'linguistique']),
        niveau: z.enum(['debutant', 'intermediaire', 'avance', 'expert']).optional(),
        description: z.string().optional(),
        source: z.enum(['cv', 'auto_evaluation', 'consultant', 'ia']).optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createCompetence(input);
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        nom: z.string().optional(),
        niveau: z.enum(['debutant', 'intermediaire', 'avance', 'expert']).optional(),
        description: z.string().optional(),
        validee: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateCompetence(id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteCompetence(input.id);
        return { success: true };
      }),

    // Analyser avec IA
    analyserAvecIA: protectedProcedure
      .input(z.object({
        bilanId: z.number(),
        experiences: z.array(z.object({
          poste: z.string(),
          entreprise: z.string().optional(),
          description: z.string().optional(),
        })),
        competencesDeclarees: z.array(z.object({
          nom: z.string(),
          niveau: z.string().optional(),
        })),
        objectifs: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const analyse = await gemini.analyserCompetences({
          experiences: input.experiences,
          competencesDeclarees: input.competencesDeclarees,
          objectifs: input.objectifs,
        });

        // Sauvegarder l'analyse
        await db.createAnalyseIA({
          bilanId: input.bilanId,
          type: 'analyse_competences',
          prompt: JSON.stringify(input),
          reponse: JSON.stringify(analyse),
        });

        // Créer les compétences détectées
        const competencesCreees = [];
        
        for (const comp of analyse.competencesTechniques || []) {
          const id = await db.createCompetence({
            bilanId: input.bilanId,
            nom: comp.nom,
            categorie: 'technique',
            niveau: comp.niveau,
            description: comp.justification,
            source: 'ia',
          });
          competencesCreees.push(id);
        }
        
        for (const comp of analyse.competencesTransversales || []) {
          const id = await db.createCompetence({
            bilanId: input.bilanId,
            nom: comp.nom,
            categorie: 'transversale',
            niveau: comp.niveau,
            description: comp.justification,
            source: 'ia',
          });
          competencesCreees.push(id);
        }
        
        for (const comp of analyse.competencesComportementales || []) {
          const id = await db.createCompetence({
            bilanId: input.bilanId,
            nom: comp.nom,
            categorie: 'comportementale',
            niveau: comp.niveau,
            description: comp.justification,
            source: 'ia',
          });
          competencesCreees.push(id);
        }

        return { analyse, competencesCreees };
      }),
  }),

  // ============ EXPERIENCES ============
  experiences: router({
    list: protectedProcedure
      .input(z.object({ bilanId: z.number() }))
      .query(async ({ input }) => {
        return await db.getExperiencesByBilan(input.bilanId);
      }),

    create: protectedProcedure
      .input(z.object({
        bilanId: z.number(),
        poste: z.string(),
        entreprise: z.string().optional(),
        dateDebut: z.string().optional(),
        dateFin: z.string().optional(),
        description: z.string().optional(),
        competencesAcquises: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const id = await db.createExperience(input);
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        poste: z.string().optional(),
        entreprise: z.string().optional(),
        dateDebut: z.string().optional(),
        dateFin: z.string().optional(),
        description: z.string().optional(),
        competencesAcquises: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateExperience(id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteExperience(input.id);
        return { success: true };
      }),
  }),

  // ============ RECOMMANDATIONS IA ============
  recommandations: router({
    list: protectedProcedure
      .input(z.object({ bilanId: z.number() }))
      .query(async ({ input }) => {
        return await db.getRecommandationsByBilan(input.bilanId);
      }),

    genererMetiers: protectedProcedure
      .input(z.object({
        bilanId: z.number(),
        competences: z.array(z.object({
          nom: z.string(),
          niveau: z.string(),
          categorie: z.string(),
        })),
        experiences: z.array(z.object({
          poste: z.string(),
          duree: z.string().optional(),
        })),
        aspirations: z.string().optional(),
        contraintes: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const recommandation = await gemini.recommanderMetiers({
          competences: input.competences,
          experiences: input.experiences,
          aspirations: input.aspirations,
          contraintes: input.contraintes,
        });

        // Sauvegarder l'analyse
        await db.createAnalyseIA({
          bilanId: input.bilanId,
          type: 'recommandation_metiers',
          prompt: JSON.stringify(input),
          reponse: JSON.stringify(recommandation),
        });

        // Créer les recommandations
        const recommandationsCreees = [];
        for (const metier of recommandation.metiers || []) {
          const id = await db.createRecommandation({
            bilanId: input.bilanId,
            type: 'metier',
            titre: metier.titre,
            description: metier.perspectives || '',
            scoreCompatibilite: metier.scoreCompatibilite,
            arguments: JSON.stringify(metier.arguments || []),
            ecartCompetences: JSON.stringify(metier.competencesManquantes || []),
            sourceIA: true,
          });
          recommandationsCreees.push(id);
        }

        return { recommandation, recommandationsCreees };
      }),

    genererFormations: protectedProcedure
      .input(z.object({
        bilanId: z.number(),
        metierCible: z.string(),
        competencesActuelles: z.array(z.object({
          nom: z.string(),
          niveau: z.string(),
        })),
        competencesManquantes: z.array(z.string()),
        budget: z.string().optional(),
        dureeMax: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const formations = await gemini.recommanderFormations({
          metierCible: input.metierCible,
          competencesActuelles: input.competencesActuelles,
          competencesManquantes: input.competencesManquantes,
          budget: input.budget,
          dureeMax: input.dureeMax,
        });

        // Sauvegarder dans les recommandations
        const formationsCreees = [];
        for (const formation of formations.formations || []) {
          const id = await db.createRecommandation({
            bilanId: input.bilanId,
            type: 'formation',
            titre: formation.titre,
            description: formation.description || '',
            arguments: JSON.stringify({
              type: formation.type,
              duree: formation.duree,
              cout: formation.cout,
              competencesAcquises: formation.competencesAcquises,
              eligibleCPF: formation.eligibleCPF,
              priorite: formation.priorite,
            }),
            sourceIA: true,
          });
          formationsCreees.push(id);
        }

        return { formations, formationsCreees };
      }),
  }),

  // ============ SEANCES ============
  seances: router({
    list: protectedProcedure
      .input(z.object({ bilanId: z.number() }))
      .query(async ({ input }) => {
        return await db.getSeancesByBilan(input.bilanId);
      }),

    create: protectedProcedure
      .input(z.object({
        bilanId: z.number(),
        titre: z.string(),
        dateHeure: z.date(),
        duree: z.number().optional(),
        type: z.enum(['entretien_preliminaire', 'seance_investigation', 'seance_conclusion', 'suivi']),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createSeance(input);
        
        // Récupérer les informations du bilan et du bénéficiaire pour la notification
        const bilan = await db.getBilanById(input.bilanId);
        if (bilan) {
          const beneficiaire = await db.getUserById(bilan.beneficiaireId);
          const consultant = bilan.consultantId ? await db.getUserById(bilan.consultantId) : null;
          
          // Envoyer la notification email au bénéficiaire
          if (beneficiaire?.email) {
            await notifierSeancePlanifiee({
              beneficiaireEmail: beneficiaire.email,
              beneficiaireNom: beneficiaire.name || 'Bénéficiaire',
              consultantNom: consultant?.name || 'Consultant',
              dateSeance: input.dateHeure,
              duree: input.duree || 60,
              notes: input.notes,
              urlSeance: `${process.env.VITE_OAUTH_PORTAL_URL || 'https://app.bilancompetence.ai'}/bilans/${input.bilanId}`,
            });
          }
        }
        
        // Log de l'action
        await logActivity({
          userId: ctx.user.id,
          userName: ctx.user.name || undefined,
          userRole: ctx.user.role,
          action: ActivityActions.SEANCE_SCHEDULED,
          entity: ActivityEntities.SEANCE,
          entityId: id || undefined,
          details: JSON.stringify({ bilanId: input.bilanId, date: input.dateHeure }),
        });
        
        return { id };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        titre: z.string().optional(),
        dateHeure: z.date().optional(),
        statut: z.enum(['planifiee', 'confirmee', 'realisee', 'annulee']).optional(),
        notes: z.string().optional(),
        compteRendu: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateSeance(id, data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteSeance(input.id);
        return { success: true };
      }),
  }),

  // ============ MESSAGES ============
  messages: router({
    list: protectedProcedure
      .input(z.object({ bilanId: z.number() }))
      .query(async ({ input }) => {
        return await db.getMessagesByBilan(input.bilanId);
      }),

    send: protectedProcedure
      .input(z.object({
        bilanId: z.number(),
        destinataireId: z.number(),
        contenu: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const id = await db.createMessage({
          bilanId: input.bilanId,
          expediteurId: ctx.user.id,
          destinataireId: input.destinataireId,
          contenu: input.contenu,
        });
        
        // Récupérer les informations du destinataire et du bilan pour la notification
        const destinataire = await db.getUserById(input.destinataireId);
        const bilan = await db.getBilanById(input.bilanId);
        
        // Envoyer la notification email
        if (destinataire?.email) {
          await notifierNouveauMessage({
            destinataireEmail: destinataire.email,
            destinataireNom: destinataire.name || 'Utilisateur',
            expediteurNom: ctx.user.name || 'Utilisateur',
            contenuMessage: input.contenu.substring(0, 200) + (input.contenu.length > 200 ? '...' : ''),
            bilanTitre: bilan?.titre,
            urlMessage: `${process.env.VITE_OAUTH_PORTAL_URL || 'https://app.bilancompetence.ai'}/bilans/${input.bilanId}`,
          });
        }
        
        // Log de l'action
        await logActivity({
          userId: ctx.user.id,
          userName: ctx.user.name || undefined,
          userRole: ctx.user.role,
          action: ActivityActions.MESSAGE_SENT,
          entity: ActivityEntities.MESSAGE,
          entityId: id || undefined,
          details: JSON.stringify({ destinataireId: input.destinataireId }),
        });
        
        
        // Créer une notification
        await db.createNotification({
          userId: input.destinataireId,
          titre: 'Nouveau message',
          message: `Vous avez reçu un nouveau message`,
          type: 'nouveau_message',
          lien: `/bilans/${input.bilanId}/messages`,
        });

        return { id };
      }),

    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.markMessageAsRead(input.id);
        return { success: true };
      }),

    unreadCount: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUnreadMessagesCount(ctx.user.id);
    }),
  }),

  // ============ DOCUMENTS ============
  documents: router({
    list: protectedProcedure
      .input(z.object({ bilanId: z.number() }))
      .query(async ({ input }) => {
        return await db.getDocumentsByBilan(input.bilanId);
      }),

    genererSynthese: protectedProcedure
      .input(z.object({
        bilanId: z.number(),
      }))
      .mutation(async ({ input }) => {
        // Récupérer les données du bilan
        const bilan = await db.getBilanById(input.bilanId);
        if (!bilan) {
          throw new TRPCError({ code: 'NOT_FOUND' });
        }

        const beneficiaire = await db.getUserById(bilan.beneficiaireId);
        const competences = await db.getCompetencesByBilan(input.bilanId);
        const recommandations = await db.getRecommandationsByBilan(input.bilanId);
        const metiersRecommandes = recommandations.filter(r => r.type === 'metier');

        // Générer avec l'IA
        const contenu = await gemini.genererSynthese({
          beneficiaire: {
            nom: beneficiaire?.name || 'Bénéficiaire',
            email: beneficiaire?.email || undefined,
          },
          bilan: {
            titre: bilan.titre,
            dateDebut: bilan.dateDebut || new Date(),
            dateFin: bilan.dateFin || undefined,
          },
          competences: competences.map(c => ({
            nom: c.nom,
            categorie: c.categorie,
            niveau: c.niveau || 'intermediaire',
          })),
          metiersRecommandes: metiersRecommandes.map(m => ({
            titre: m.titre,
            scoreCompatibilite: m.scoreCompatibilite || 0,
          })),
          planAction: 'Plan d\'action à définir',
        });
        // Sauvegarder dans la base de données
        const docId = await db.createDocument({
          bilanId: input.bilanId,
          type: 'synthese',
          titre: 'Document de synthèse',
          contenu: contenu,
        });
        
        // Log de l'action
        await logActivity({
          userId: bilan.beneficiaireId,
          userRole: 'beneficiaire',
          action: ActivityActions.DOCUMENT_GENERATED,
          entity: ActivityEntities.DOCUMENT,
          entityId: docId || undefined,
          details: JSON.stringify({ bilanId: input.bilanId, type: 'synthese' }),
        });
        
        return { documentId: docId, contenu: contenu };
      }),

    genererPDFSynthese: protectedProcedure
      .input(z.object({ bilanId: z.number() }))
      .mutation(async ({ input }) => {
        // Récupérer le bilan et les données
        const bilan = await db.getBilanById(input.bilanId);
        if (!bilan) {
          throw new TRPCError({ code: 'NOT_FOUND' });
        }

        const beneficiaire = await db.getUserById(bilan.beneficiaireId);
        const consultant = bilan.consultantId ? await db.getUserById(bilan.consultantId) : null;
        
        // Récupérer le document de synthèse existant
        const documents = await db.getDocumentsByBilan(input.bilanId);
        const syntheseDoc = documents.find(d => d.type === 'synthese');
        
        if (!syntheseDoc || !syntheseDoc.contenu) {
          throw new TRPCError({ 
            code: 'NOT_FOUND', 
            message: 'Aucun document de synthèse trouvé. Générez d\'abord la synthèse.' 
          });
        }

        // Générer le PDF
        const pdfBytes = await pdfGen.generateBilanSynthesePDF({
          beneficiaireName: beneficiaire?.name || 'Bénéficiaire',
          consultantName: consultant?.name || 'Consultant',
          bilanTitle: bilan.titre,
          dateDebut: bilan.dateDebut || new Date(),
          dateFin: bilan.dateFin || undefined,
          synthese: syntheseDoc.contenu,
        });

        // Uploader le PDF vers S3
        const fileName = `synthese-${input.bilanId}-${Date.now()}.pdf`;
        const { url } = await storagePut(
          `bilans/${input.bilanId}/${fileName}`,
          Buffer.from(pdfBytes),
          'application/pdf'
        );

        // Mettre à jour le document avec l'URL du PDF
        await db.updateDocument(syntheseDoc.id, { url });

        return { url, fileName };
      }),

    genererPDFPlanAction: protectedProcedure
      .input(z.object({ 
        bilanId: z.number(),
        objectifs: z.array(z.string()),
        actions: z.array(z.object({
          titre: z.string(),
          description: z.string(),
          echeance: z.string().optional(),
          priorite: z.enum(['haute', 'moyenne', 'basse']),
        })),
      }))
      .mutation(async ({ input }) => {
        const bilan = await db.getBilanById(input.bilanId);
        if (!bilan) {
          throw new TRPCError({ code: 'NOT_FOUND' });
        }

        const beneficiaire = await db.getUserById(bilan.beneficiaireId);

        // Générer le PDF
        const pdfBytes = await pdfGen.generatePlanActionPDF({
          beneficiaireName: beneficiaire?.name || 'Bénéficiaire',
          bilanTitle: bilan.titre,
          objectifs: input.objectifs,
          actions: input.actions,
        });

        // Uploader le PDF vers S3
        const fileName = `plan-action-${input.bilanId}-${Date.now()}.pdf`;
        const { url } = await storagePut(
          `bilans/${input.bilanId}/${fileName}`,
          Buffer.from(pdfBytes),
          'application/pdf'
        );

        // Sauvegarder le document
        const docId = await db.createDocument({
          bilanId: input.bilanId,
          type: 'plan_action',
          titre: 'Plan d\'action personnalisé',
          url,
          genereParIA: false,
        });

        return { docId, url, fileName };
      }),
  }),

  // ============ NOTIFICATIONS ============
  notifications: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getNotificationsByUser(ctx.user.id);
    }),

    markAsRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.markNotificationAsRead(input.id);
        return { success: true };
      }),

    unreadCount: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUnreadNotificationsCount(ctx.user.id);
    }),
  }),

  // ============ ADMIN ============
  admin: router({
    stats: adminProcedure.query(async () => {
      const bilans = await db.getAllBilans();
      const consultants = await db.getAllConsultants();
      const beneficiaires = await db.getAllBeneficiaires();

      return {
        totalBilans: bilans.length,
        bilansEnCours: bilans.filter(b => b.statut !== 'termine' && b.statut !== 'archive').length,
        bilansTermines: bilans.filter(b => b.statut === 'termine').length,
        totalConsultants: consultants.length,
        totalBeneficiaires: beneficiaires.length,
      };
    }),

    consultants: adminProcedure.query(async () => {
      return await db.getAllConsultants();
    }),

    beneficiaires: adminProcedure.query(async () => {
      return await db.getAllBeneficiaires();
    }),
  }),

  // ============ CONSULTANTS ============
  consultants: router({
    list: publicProcedure.query(async () => {
      return await db.getAllConsultants();
    }),
  }),

  // ============ FRANCE TRAVAIL API ============
  franceTravail: router({
    // Vérifier si l'API est configurée
    isConfigured: publicProcedure.query(() => {
      return { configured: franceTravailAPI.isConfigured() };
    }),

    // Rechercher des offres d'emploi
    rechercherOffres: protectedProcedure
      .input(z.object({
        motsCles: z.string().optional(),
        codeROME: z.string().optional(),
        commune: z.string().optional(),
        distance: z.number().optional(),
        typeContrat: z.string().optional(),
        experience: z.enum(['1', '2', '3']).optional(),
        qualification: z.enum(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']).optional(),
        tempsPlein: z.boolean().optional(),
        range: z.string().optional(),
      }))
      .query(async ({ input }) => {
        try {
          return await franceTravailAPI.rechercherOffres(input);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: error instanceof Error ? error.message : 'Erreur lors de la recherche d\'offres',
          });
        }
      }),

    // Récupérer les détails d'une offre
    getOffreDetails: protectedProcedure
      .input(z.object({ offreId: z.string() }))
      .query(async ({ input }) => {
        try {
          return await franceTravailAPI.getOffreDetails(input.offreId);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: error instanceof Error ? error.message : 'Erreur lors de la récupération de l\'offre',
          });
        }
      }),

    // Récupérer les infos d'un métier ROME
    getMetierROME: protectedProcedure
      .input(z.object({ codeROME: z.string() }))
      .query(async ({ input }) => {
        try {
          return await franceTravailAPI.getMetierROME(input.codeROME);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: error instanceof Error ? error.message : 'Erreur lors de la récupération du métier ROME',
          });
        }
      }),

    // Rechercher des métiers ROME par mots-clés
    rechercherMetiersROME: protectedProcedure
      .input(z.object({ motsCles: z.string() }))
      .query(async ({ input }) => {
        try {
          return await franceTravailAPI.rechercherMetiersROME(input.motsCles);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: error instanceof Error ? error.message : 'Erreur lors de la recherche de métiers ROME',
          });
        }
      }),

    // Enrichir les recommandations avec données marché
    enrichirRecommandations: protectedProcedure
      .input(z.object({
        codeROME: z.string(),
        commune: z.string().optional(),
      }))
      .query(async ({ input }) => {
        try {
          return await franceTravailAPI.enrichirRecommandations(input.codeROME, input.commune);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: error instanceof Error ? error.message : 'Erreur lors de l\'enrichissement des recommandations',
          });
        }
      }),
  }),

  // ============ EXPORTS EXCEL ============
  exports: router({
    // Exporter tous les bilans en Excel
    bilans: adminProcedure.mutation(async () => {
      const bilans = await db.getAllBilans();
      
      const bilansExport = bilans.map((bilan: any) => ({
        id: bilan.id,
        titre: bilan.titre,
        beneficiaire: `Bénéficiaire ${bilan.beneficiaireId}`,
        consultant: bilan.consultantId ? `Consultant ${bilan.consultantId}` : 'Non assigné',
        statut: bilan.statut,
        phase: bilan.phase,
        dateDebut: bilan.dateDebut,
        dateFin: bilan.dateFin,
        progression: bilan.progression || 0,
        heuresRealisees: bilan.heuresRealisees || 0,
      }));
      
      const buffer = excelExporter.exportBilansToExcel(bilansExport);
      const base64 = buffer.toString('base64');
      
      return {
        filename: `bilans_${new Date().toISOString().split('T')[0]}.xlsx`,
        data: base64,
      };
    }),

    // Exporter tous les utilisateurs en Excel
    users: adminProcedure.mutation(async () => {
      const consultants = await db.getAllConsultants();
      const beneficiaires = await db.getAllBeneficiaires();
      
      const usersExport = [...consultants, ...beneficiaires].map((user: any) => ({
        id: user.id,
        name: user.name || 'Sans nom',
        email: user.email || 'Sans email',
        role: user.role,
        createdAt: user.createdAt,
        lastSignedIn: user.lastSignedIn,
      }));
      
      const buffer = excelExporter.exportUsersToExcel(usersExport);
      const base64 = buffer.toString('base64');
      
      return {
        filename: `utilisateurs_${new Date().toISOString().split('T')[0]}.xlsx`,
        data: base64,
      };
    }),

    // Exporter les statistiques en Excel
    statistics: adminProcedure.mutation(async () => {
      const bilans = await db.getAllBilans();
      const consultants = await db.getAllConsultants();
      const beneficiaires = await db.getAllBeneficiaires();
      
      // Générer des statistiques mensuelles (exemple)
      const statsExport = [
        {
          periode: 'Janvier 2025',
          totalBilans: Math.floor(bilans.length * 0.15),
          bilansEnCours: Math.floor(bilans.length * 0.08),
          bilansTermines: Math.floor(bilans.length * 0.07),
          totalConsultants: consultants.length,
          totalBeneficiaires: beneficiaires.length,
          tauxReussite: 85,
        },
        {
          periode: 'Février 2025',
          totalBilans: Math.floor(bilans.length * 0.18),
          bilansEnCours: Math.floor(bilans.length * 0.10),
          bilansTermines: Math.floor(bilans.length * 0.08),
          totalConsultants: consultants.length,
          totalBeneficiaires: beneficiaires.length,
          tauxReussite: 88,
        },
        {
          periode: 'Mars 2025',
          totalBilans: bilans.length,
          bilansEnCours: bilans.filter((b: any) => b.statut !== 'termine' && b.statut !== 'archive').length,
          bilansTermines: bilans.filter((b: any) => b.statut === 'termine').length,
          totalConsultants: consultants.length,
          totalBeneficiaires: beneficiaires.length,
          tauxReussite: bilans.length > 0 ? Math.round((bilans.filter((b: any) => b.statut === 'termine').length / bilans.length) * 100) : 0,
        },
      ];
      
      const buffer = excelExporter.exportStatisticsToExcel(statsExport);
      const base64 = buffer.toString('base64');
      
      return {
        filename: `statistiques_${new Date().toISOString().split('T')[0]}.xlsx`,
        data: base64,
      };
    }),

    // Générer un rapport Qualiopi complet
    qualiopiReport: adminProcedure.mutation(async () => {
      const bilans = await db.getAllBilans();
      const consultants = await db.getAllConsultants();
      const beneficiaires = await db.getAllBeneficiaires();
      
      const bilansExport = bilans.map((bilan: any) => ({
        id: bilan.id,
        titre: bilan.titre,
        beneficiaire: `Bénéficiaire ${bilan.beneficiaireId}`,
        consultant: bilan.consultantId ? `Consultant ${bilan.consultantId}` : 'Non assigné',
        statut: bilan.statut,
        phase: bilan.phase,
        dateDebut: bilan.dateDebut,
        dateFin: bilan.dateFin,
        progression: bilan.progression || 0,
        heuresRealisees: bilan.heuresRealisees || 0,
      }));
      
      const usersExport = [...consultants, ...beneficiaires].map((user: any) => ({
        id: user.id,
        name: user.name || 'Sans nom',
        email: user.email || 'Sans email',
        role: user.role,
        createdAt: user.createdAt,
        lastSignedIn: user.lastSignedIn,
      }));
      
      const statsExport = [
        {
          periode: 'Trimestre 1 - 2025',
          totalBilans: bilans.length,
          bilansEnCours: bilans.filter((b: any) => b.statut !== 'termine' && b.statut !== 'archive').length,
          bilansTermines: bilans.filter((b: any) => b.statut === 'termine').length,
          totalConsultants: consultants.length,
          totalBeneficiaires: beneficiaires.length,
          tauxReussite: bilans.length > 0 ? Math.round((bilans.filter((b: any) => b.statut === 'termine').length / bilans.length) * 100) : 0,
        },
      ];
      
      const buffer = excelExporter.generateQualiopiReport({
        bilans: bilansExport,
        users: usersExport,
        stats: statsExport,
        conformite: {
          tauxSatisfaction: 92,
          tracabilite: 100,
          delaiMoyen: 18,
          tauxInsertion: 78,
        },
      });
      
      const base64 = buffer.toString('base64');
      
      return {
        filename: `rapport_qualiopi_${new Date().toISOString().split('T')[0]}.xlsx`,
        data: base64,
      };
    }),
  }),

  // ============ LOGS D'ACTIVITÉ ============
  activityLogs: router({
    // Récupérer les logs d'activité
    list: adminProcedure
      .input(z.object({
        userId: z.number().optional(),
        action: z.string().optional(),
        entity: z.string().optional(),
        startDate: z.date().optional(),
        endDate: z.date().optional(),
        limit: z.number().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await getActivityLogs(input || {});
      }),

    // Récupérer les statistiques d'activité
    stats: adminProcedure
      .input(z.object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }).optional())
      .query(async ({ input }) => {
        return await getActivityStats(input || {});
      }),

    // Exporter les logs en Excel
    export: adminProcedure
      .input(z.object({
        startDate: z.date().optional(),
        endDate: z.date().optional(),
      }).optional())
      .mutation(async ({ input }) => {
        const logs = await getActivityLogs(input || {});
        
        const logsExport = logs.map(log => ({
          id: log.id,
          userId: log.userId,
          userName: log.userName || 'Inconnu',
          action: log.action,
          details: log.details || '',
          timestamp: log.createdAt,
        }));
        
        const buffer = excelExporter.exportActivityLogsToExcel(logsExport);
        const base64 = buffer.toString('base64');
        
        return {
          filename: `logs_activite_${new Date().toISOString().split('T')[0]}.xlsx`,
          data: base64,
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
