import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

/**
 * Envoie un email via Resend
 */
export async function sendEmail(options: EmailOptions): Promise<{ success: boolean; error?: string }> {
  try {
    if (!process.env.RESEND_API_KEY) {
      console.warn('[Email] RESEND_API_KEY non configurée');
      return { success: false, error: 'RESEND_API_KEY non configurée' };
    }

    const { data, error } = await resend.emails.send({
      from: 'BilanCompetence.AI <noreply@bilancompetence.ai>',
      to: options.to,
      subject: options.subject,
      html: options.html,
    });

    if (error) {
      console.error('[Email] Erreur d\'envoi:', error);
      return { success: false, error: error.message };
    }

    console.log('[Email] Email envoyé avec succès:', data?.id);
    return { success: true };
  } catch (error) {
    console.error('[Email] Exception lors de l\'envoi:', error);
    return { success: false, error: String(error) };
  }
}

/**
 * Template: Nouveau message reçu
 */
export function templateNouveauMessage(params: {
  destinataireNom: string;
  expediteurNom: string;
  contenuMessage: string;
  bilanTitre?: string;
  urlMessage: string;
}): string {
  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nouveau message</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 24px;">📬 Nouveau Message</h1>
  </div>
  
  <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
    <p style="font-size: 16px; margin-bottom: 20px;">Bonjour <strong>${params.destinataireNom}</strong>,</p>
    
    <p style="font-size: 16px; margin-bottom: 20px;">
      Vous avez reçu un nouveau message de <strong>${params.expediteurNom}</strong>
      ${params.bilanTitre ? ` concernant le bilan <em>"${params.bilanTitre}"</em>` : ''}.
    </p>
    
    <div style="background: white; padding: 20px; border-left: 4px solid #667eea; margin: 20px 0; border-radius: 5px;">
      <p style="margin: 0; color: #666; font-style: italic;">${params.contenuMessage}</p>
    </div>
    
    <div style="text-align: center; margin-top: 30px;">
      <a href="${params.urlMessage}" 
         style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                color: white; 
                padding: 12px 30px; 
                text-decoration: none; 
                border-radius: 5px; 
                display: inline-block;
                font-weight: bold;">
        Voir le message
      </a>
    </div>
    
    <p style="font-size: 14px; color: #666; margin-top: 30px; text-align: center;">
      Cet email a été envoyé automatiquement par BilanCompetence.AI
    </p>
  </div>
</body>
</html>
  `;
}

/**
 * Template: Séance planifiée
 */
export function templateSeancePlanifiee(params: {
  beneficiaireNom: string;
  consultantNom: string;
  dateSeance: Date;
  duree: number;
  lieu?: string;
  notes?: string;
  urlSeance: string;
}): string {
  const dateFormatted = params.dateSeance.toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const heureFormatted = params.dateSeance.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Séance planifiée</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 24px;">📅 Séance Planifiée</h1>
  </div>
  
  <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
    <p style="font-size: 16px; margin-bottom: 20px;">Bonjour <strong>${params.beneficiaireNom}</strong>,</p>
    
    <p style="font-size: 16px; margin-bottom: 20px;">
      Une nouvelle séance a été planifiée avec <strong>${params.consultantNom}</strong>.
    </p>
    
    <div style="background: white; padding: 20px; border-radius: 5px; margin: 20px 0;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #eee;"><strong>📅 Date :</strong></td>
          <td style="padding: 10px 0; border-bottom: 1px solid #eee; text-align: right;">${dateFormatted}</td>
        </tr>
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #eee;"><strong>🕐 Heure :</strong></td>
          <td style="padding: 10px 0; border-bottom: 1px solid #eee; text-align: right;">${heureFormatted}</td>
        </tr>
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #eee;"><strong>⏱️ Durée :</strong></td>
          <td style="padding: 10px 0; border-bottom: 1px solid #eee; text-align: right;">${params.duree} minutes</td>
        </tr>
        ${
          params.lieu
            ? `
        <tr>
          <td style="padding: 10px 0; border-bottom: 1px solid #eee;"><strong>📍 Lieu :</strong></td>
          <td style="padding: 10px 0; border-bottom: 1px solid #eee; text-align: right;">${params.lieu}</td>
        </tr>
        `
            : ''
        }
      </table>
      
      ${
        params.notes
          ? `
      <div style="margin-top: 20px; padding: 15px; background: #f0f0f0; border-radius: 5px;">
        <strong>📝 Notes :</strong>
        <p style="margin: 10px 0 0 0;">${params.notes}</p>
      </div>
      `
          : ''
      }
    </div>
    
    <div style="text-align: center; margin-top: 30px;">
      <a href="${params.urlSeance}" 
         style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                color: white; 
                padding: 12px 30px; 
                text-decoration: none; 
                border-radius: 5px; 
                display: inline-block;
                font-weight: bold;">
        Voir les détails
      </a>
    </div>
    
    <p style="font-size: 14px; color: #666; margin-top: 30px; text-align: center;">
      Cet email a été envoyé automatiquement par BilanCompetence.AI
    </p>
  </div>
</body>
</html>
  `;
}

/**
 * Template: Document généré
 */
export function templateDocumentGenere(params: {
  beneficiaireNom: string;
  typeDocument: string;
  bilanTitre: string;
  urlDocument: string;
}): string {
  return `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Document généré</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
    <h1 style="color: white; margin: 0; font-size: 24px;">📄 Document Disponible</h1>
  </div>
  
  <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
    <p style="font-size: 16px; margin-bottom: 20px;">Bonjour <strong>${params.beneficiaireNom}</strong>,</p>
    
    <p style="font-size: 16px; margin-bottom: 20px;">
      Un nouveau document <strong>${params.typeDocument}</strong> a été généré pour votre bilan 
      <em>"${params.bilanTitre}"</em>.
    </p>
    
    <div style="background: white; padding: 20px; border-radius: 5px; margin: 20px 0; text-align: center;">
      <div style="font-size: 48px; margin-bottom: 10px;">📄</div>
      <p style="margin: 0; font-size: 18px; font-weight: bold; color: #667eea;">${params.typeDocument}</p>
      <p style="margin: 10px 0 0 0; color: #666;">${params.bilanTitre}</p>
    </div>
    
    <div style="text-align: center; margin-top: 30px;">
      <a href="${params.urlDocument}" 
         style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                color: white; 
                padding: 12px 30px; 
                text-decoration: none; 
                border-radius: 5px; 
                display: inline-block;
                font-weight: bold;">
        Télécharger le document
      </a>
    </div>
    
    <p style="font-size: 14px; color: #666; margin-top: 30px; text-align: center;">
      Cet email a été envoyé automatiquement par BilanCompetence.AI
    </p>
  </div>
</body>
</html>
  `;
}

/**
 * Envoie une notification de nouveau message
 */
export async function notifierNouveauMessage(params: {
  destinataireEmail: string;
  destinataireNom: string;
  expediteurNom: string;
  contenuMessage: string;
  bilanTitre?: string;
  urlMessage: string;
}): Promise<{ success: boolean; error?: string }> {
  return sendEmail({
    to: params.destinataireEmail,
    subject: `Nouveau message de ${params.expediteurNom}`,
    html: templateNouveauMessage(params),
  });
}

/**
 * Envoie une notification de séance planifiée
 */
export async function notifierSeancePlanifiee(params: {
  beneficiaireEmail: string;
  beneficiaireNom: string;
  consultantNom: string;
  dateSeance: Date;
  duree: number;
  lieu?: string;
  notes?: string;
  urlSeance: string;
}): Promise<{ success: boolean; error?: string }> {
  return sendEmail({
    to: params.beneficiaireEmail,
    subject: `Séance planifiée avec ${params.consultantNom}`,
    html: templateSeancePlanifiee(params),
  });
}

/**
 * Envoie une notification de document généré
 */
export async function notifierDocumentGenere(params: {
  beneficiaireEmail: string;
  beneficiaireNom: string;
  typeDocument: string;
  bilanTitre: string;
  urlDocument: string;
}): Promise<{ success: boolean; error?: string }> {
  return sendEmail({
    to: params.beneficiaireEmail,
    subject: `Nouveau document disponible : ${params.typeDocument}`,
    html: templateDocumentGenere(params),
  });
}
