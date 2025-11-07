import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialiser le client Gemini avec la clé API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

/**
 * Analyser les compétences d'un bénéficiaire avec l'IA
 */
export async function analyserCompetences(params: {
  experiences: Array<{ poste: string; entreprise?: string; description?: string }>;
  competencesDeclarees: Array<{ nom: string; niveau?: string }>;
  objectifs?: string;
}) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

  const prompt = `Tu es un expert en bilan de compétences. Analyse les informations suivantes d'un bénéficiaire et identifie :
1. Les compétences techniques
2. Les compétences transversales
3. Les compétences comportementales (soft skills)
4. Les compétences transférables vers d'autres métiers

Expériences professionnelles :
${params.experiences.map(exp => `- ${exp.poste}${exp.entreprise ? ` chez ${exp.entreprise}` : ''}: ${exp.description || 'Non renseigné'}`).join('\n')}

Compétences déclarées :
${params.competencesDeclarees.map(c => `- ${c.nom} (niveau: ${c.niveau || 'non précisé'})`).join('\n')}

Objectifs : ${params.objectifs || 'Non renseignés'}

Réponds au format JSON avec cette structure :
{
  "competencesTechniques": [{"nom": "...", "niveau": "debutant|intermediaire|avance|expert", "justification": "..."}],
  "competencesTransversales": [{"nom": "...", "niveau": "...", "justification": "..."}],
  "competencesComportementales": [{"nom": "...", "niveau": "...", "justification": "..."}],
  "competencesTransferables": [{"nom": "...", "versMetiers": ["...", "..."], "justification": "..."}],
  "analyse": "Synthèse globale du profil"
}`;

  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();
  
  // Extraire le JSON de la réponse
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }
  
  throw new Error("Format de réponse invalide");
}

/**
 * Recommander des métiers basés sur le profil
 */
export async function recommanderMetiers(params: {
  competences: Array<{ nom: string; niveau: string; categorie: string }>;
  experiences: Array<{ poste: string; duree?: string }>;
  aspirations?: string;
  contraintes?: string;
}) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

  const prompt = `Tu es un conseiller en orientation professionnelle. Recommande 5 à 8 métiers adaptés au profil suivant :

Compétences :
${params.competences.map(c => `- ${c.nom} (${c.categorie}, niveau ${c.niveau})`).join('\n')}

Expériences :
${params.experiences.map(e => `- ${e.poste}${e.duree ? ` (${e.duree})` : ''}`).join('\n')}

Aspirations : ${params.aspirations || 'Non renseignées'}
Contraintes : ${params.contraintes || 'Aucune'}

Pour chaque métier, fournis :
- Le titre du métier
- Un score de compatibilité (0-100)
- Les arguments pour ce choix
- Les compétences manquantes éventuelles
- Le niveau de formation requis
- Les perspectives d'évolution

Réponds au format JSON avec cette structure :
{
  "metiers": [
    {
      "titre": "...",
      "scoreCompatibilite": 85,
      "arguments": ["argument 1", "argument 2", "..."],
      "competencesManquantes": ["compétence 1", "compétence 2"],
      "formationRequise": "...",
      "perspectives": "...",
      "secteurs": ["secteur 1", "secteur 2"]
    }
  ],
  "analyseGlobale": "Synthèse des recommandations"
}`;

  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();
  
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }
  
  throw new Error("Format de réponse invalide");
}

/**
 * Recommander des formations
 */
export async function recommanderFormations(params: {
  metierCible: string;
  competencesActuelles: Array<{ nom: string; niveau: string }>;
  competencesManquantes: string[];
  budget?: string;
  dureeMax?: string;
}) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

  const prompt = `Tu es un expert en formation professionnelle. Recommande des formations pour atteindre le métier cible.

Métier cible : ${params.metierCible}

Compétences actuelles :
${params.competencesActuelles.map(c => `- ${c.nom} (niveau ${c.niveau})`).join('\n')}

Compétences à acquérir :
${params.competencesManquantes.join(', ')}

Budget : ${params.budget || 'Non précisé'}
Durée maximale : ${params.dureeMax || 'Non précisée'}

Recommande 5 à 8 formations pertinentes avec :
- Le titre de la formation
- Le type (diplôme, certification, formation courte, MOOC)
- La durée estimée
- Le coût estimé
- Les compétences acquises
- L'éligibilité CPF (oui/non/probable)
- Le niveau de priorité (haute/moyenne/basse)

Réponds au format JSON :
{
  "formations": [
    {
      "titre": "...",
      "type": "...",
      "duree": "...",
      "cout": "...",
      "competencesAcquises": ["...", "..."],
      "eligibleCPF": true,
      "priorite": "haute",
      "description": "..."
    }
  ],
  "planFormation": "Suggestion d'ordre et de timing pour les formations"
}`;

  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();
  
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }
  
  throw new Error("Format de réponse invalide");
}

/**
 * Générer un plan d'action personnalisé
 */
export async function genererPlanAction(params: {
  metierCible: string;
  situationActuelle: string;
  competencesAcquerir: string[];
  formationsRecommandees: Array<{ titre: string; duree: string }>;
  contraintes?: string;
}) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

  const prompt = `Tu es un coach en reconversion professionnelle. Génère un plan d'action détaillé et réaliste.

Métier cible : ${params.metierCible}
Situation actuelle : ${params.situationActuelle}

Compétences à acquérir :
${params.competencesAcquerir.join(', ')}

Formations recommandées :
${params.formationsRecommandees.map(f => `- ${f.titre} (${f.duree})`).join('\n')}

Contraintes : ${params.contraintes || 'Aucune'}

Génère un plan d'action structuré sur 6 à 18 mois avec :
- Des étapes concrètes et datées
- Des actions prioritaires
- Des jalons de progression
- Des ressources nécessaires
- Des indicateurs de réussite

Réponds au format JSON :
{
  "dureeEstimee": "12 mois",
  "etapes": [
    {
      "phase": "Préparation",
      "periode": "Mois 1-2",
      "actions": [
        {"action": "...", "priorite": "haute", "duree": "2 semaines"}
      ]
    }
  ],
  "jalons": [
    {"titre": "...", "date": "Mois 3", "criteres": ["...", "..."]}
  ],
  "ressources": ["...", "..."],
  "risques": [
    {"risque": "...", "mitigation": "..."}
  ],
  "conseils": "Recommandations générales"
}`;

  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();
  
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }
  
  throw new Error("Format de réponse invalide");
}

/**
 * Générer un document de synthèse
 */
export async function genererSynthese(params: {
  beneficiaire: { nom: string; email?: string };
  bilan: { titre: string; dateDebut: Date; dateFin?: Date };
  competences: Array<{ nom: string; categorie: string; niveau: string }>;
  metiersRecommandes: Array<{ titre: string; scoreCompatibilite: number }>;
  planAction: string;
}) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

  const prompt = `Tu es un consultant en bilan de compétences. Rédige un document de synthèse professionnel et structuré.

Bénéficiaire : ${params.beneficiaire.nom}
Période : ${params.bilan.dateDebut.toLocaleDateString()} - ${params.bilan.dateFin?.toLocaleDateString() || 'En cours'}

Compétences identifiées :
${params.competences.map(c => `- ${c.nom} (${c.categorie}, niveau ${c.niveau})`).join('\n')}

Métiers recommandés :
${params.metiersRecommandes.map(m => `- ${m.titre} (compatibilité ${m.scoreCompatibilite}%)`).join('\n')}

Plan d'action : ${params.planAction}

Rédige un document de synthèse au format Markdown avec :
1. Introduction et contexte
2. Bilan des compétences
3. Projet professionnel
4. Plan d'action
5. Conclusion

Le document doit être professionnel, encourageant et actionnable.`;

  const result = await model.generateContent(prompt);
  const response = result.response;
  return response.text();
}

/**
 * Analyse prédictive de réussite
 */
export async function analyserProbabiliteReussite(params: {
  metierCible: string;
  competencesActuelles: Array<{ nom: string; niveau: string }>;
  competencesRequises: string[];
  experience: string;
  motivation: string;
  contraintes: string;
}) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-exp" });

  const prompt = `Tu es un analyste en reconversion professionnelle. Évalue la probabilité de réussite du projet.

Métier cible : ${params.metierCible}

Compétences actuelles :
${params.competencesActuelles.map(c => `- ${c.nom} (${c.niveau})`).join('\n')}

Compétences requises :
${params.competencesRequises.join(', ')}

Expérience : ${params.experience}
Motivation : ${params.motivation}
Contraintes : ${params.contraintes}

Évalue :
- La probabilité de réussite (0-100%)
- Les facteurs favorables
- Les risques et freins
- Les actions pour augmenter les chances de réussite

Réponds au format JSON :
{
  "probabiliteReussite": 75,
  "niveauConfiance": "élevé",
  "facteursPositifs": ["...", "..."],
  "risques": [
    {"risque": "...", "impact": "élevé", "probabilite": "moyenne"}
  ],
  "recommandations": ["...", "..."],
  "analyse": "Synthèse détaillée"
}`;

  const result = await model.generateContent(prompt);
  const response = result.response;
  const text = response.text();
  
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }
  
  throw new Error("Format de réponse invalide");
}
