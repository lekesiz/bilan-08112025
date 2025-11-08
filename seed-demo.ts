/**
 * Script de génération de données de démonstration pour BilanCompetence.AI
 * 
 * Usage: node seed-demo.mjs
 */

import { drizzle } from 'drizzle-orm/mysql2';
import { eq } from 'drizzle-orm';
import mysql from 'mysql2/promise';
import { 
  users, bilans, competences, evaluations, recommandations,
  seances, messages, documents, activityLogs
} from './drizzle/schema';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL non définie');
  process.exit(1);
}

const connection = await mysql.createConnection(DATABASE_URL);
const db = drizzle(connection);

console.log('🚀 Démarrage de la génération de données de démonstration...\n');

console.log('📝 Génération des utilisateurs...');

// Consultants
const consultantsData = [
  { openId: `demo-c1-${Date.now()}`, name: 'Sophie Martin', email: 'sophie.martin@example.com', phone: '+33 6 12 34 56 78', role: 'consultant', specialization: 'Reconversion professionnelle', certifications: 'Certification Qualiopi, Coach certifié ICF' },
  { openId: `demo-c2-${Date.now()}`, name: 'Pierre Durand', email: 'pierre.durand@example.com', phone: '+33 6 23 45 67 89', role: 'consultant', specialization: 'Développement de carrière', certifications: 'Master RH, Consultant certifié' },
  { openId: `demo-c3-${Date.now()}`, name: 'Marie Lefebvre', email: 'marie.lefebvre@example.com', phone: '+33 6 34 56 78 90', role: 'consultant', specialization: 'Orientation professionnelle', certifications: 'Psychologue du travail' },
  { openId: `demo-c4-${Date.now()}`, name: 'Jean Moreau', email: 'jean.moreau@example.com', phone: '+33 6 45 67 89 01', role: 'consultant', specialization: 'Bilan seniors', certifications: 'Consultant senior, 15 ans' },
  { openId: `demo-c5-${Date.now()}`, name: 'Claire Bernard', email: 'claire.bernard@example.com', phone: '+33 6 56 78 90 12', role: 'consultant', specialization: 'Jeunes diplômés', certifications: 'Coach professionnel' },
];

const consultantIds = [];
for (const consultant of consultantsData) {
  const result = await db.insert(users).values(consultant);
  consultantIds.push(Number(result[0].insertId));
}
console.log(`✅ ${consultantIds.length} consultants créés`);

// Bénéficiaires
const beneficiairesData = [
  { openId: `demo-b1-${Date.now()}`, name: 'Thomas Petit', email: 'thomas.petit@example.com', phone: '+33 6 11 22 33 44', role: 'beneficiaire', bio: 'Ingénieur informatique' },
  { openId: `demo-b2-${Date.now()}`, name: 'Julie Roux', email: 'julie.roux@example.com', phone: '+33 6 22 33 44 55', role: 'beneficiaire', bio: 'Responsable marketing' },
  { openId: `demo-b3-${Date.now()}`, name: 'Alexandre Simon', email: 'alexandre.simon@example.com', phone: '+33 6 33 44 55 66', role: 'beneficiaire', bio: 'Commercial' },
  { openId: `demo-b4-${Date.now()}`, name: 'Camille Laurent', email: 'camille.laurent@example.com', phone: '+33 6 44 55 66 77', role: 'beneficiaire', bio: 'Professeur' },
  { openId: `demo-b5-${Date.now()}`, name: 'Nicolas Blanc', email: 'nicolas.blanc@example.com', phone: '+33 6 55 66 77 88', role: 'beneficiaire', bio: 'Chef de projet IT' },
  { openId: `demo-b6-${Date.now()}`, name: 'Emma Garnier', email: 'emma.garnier@example.com', phone: '+33 6 66 77 88 99', role: 'beneficiaire', bio: 'Assistante RH' },
  { openId: `demo-b7-${Date.now()}`, name: 'Lucas Faure', email: 'lucas.faure@example.com', phone: '+33 6 77 88 99 00', role: 'beneficiaire', bio: 'Développeur web' },
  { openId: `demo-b8-${Date.now()}`, name: 'Léa Vincent', email: 'lea.vincent@example.com', phone: '+33 6 88 99 00 11', role: 'beneficiaire', bio: 'Infirmière' },
  { openId: `demo-b9-${Date.now()}`, name: 'Hugo Fournier', email: 'hugo.fournier@example.com', phone: '+33 6 99 00 11 22', role: 'beneficiaire', bio: 'Comptable' },
  { openId: `demo-b10-${Date.now()}`, name: 'Chloé Girard', email: 'chloe.girard@example.com', phone: '+33 6 00 11 22 33', role: 'beneficiaire', bio: 'Graphiste freelance' },
];

const beneficiaireIds = [];
for (const beneficiaire of beneficiairesData) {
  const result = await db.insert(users).values(beneficiaire);
  beneficiaireIds.push(Number(result[0].insertId));
}
console.log(`✅ ${beneficiaireIds.length} bénéficiaires créés\n`);

console.log('📋 Génération des bilans...');

const statuts = ['en_attente', 'preliminaire', 'investigation', 'conclusion', 'termine'];
const phases = ['preliminaire', 'investigation', 'conclusion'];
const bilanIds = [];

for (let i = 0; i < 10; i++) {
  const dateDebut = new Date();
  dateDebut.setDate(dateDebut.getDate() - (30 - i * 3));
  
  const result = await db.insert(bilans).values({
    beneficiaireId: beneficiaireIds[i % beneficiaireIds.length],
    consultantId: consultantIds[i % consultantIds.length],
    titre: `Bilan de compétences ${i + 1}`,
    statut: statuts[i % statuts.length],
    phase: phases[Math.min(i % phases.length, phases.length - 1)],
    objectifs: `Clarifier le projet professionnel et identifier les compétences`,
    progression: Math.min((i + 1) * 10, 100),
    heuresRealisees: Math.floor((i + 1) * 2),
    heuresPrevues: 24,
    dateDebut: dateDebut,
  });
  bilanIds.push(Number(result[0].insertId));
}
console.log(`✅ ${bilanIds.length} bilans créés\n`);

console.log('🎯 Génération des compétences...');

const competencesTypes = [
  { nom: 'Gestion de projet', categorie: 'transversale', niveau: 'avance' },
  { nom: 'Communication', categorie: 'comportementale', niveau: 'expert' },
  { nom: 'Analyse de données', categorie: 'technique', niveau: 'intermediaire' },
  { nom: 'Leadership', categorie: 'comportementale', niveau: 'avance' },
  { nom: 'Développement web', categorie: 'technique', niveau: 'expert' },
];

for (let i = 0; i < 25; i++) {
  const comp = competencesTypes[i % competencesTypes.length];
  await db.insert(competences).values({
    bilanId: bilanIds[i % bilanIds.length],
    nom: comp.nom,
    categorie: comp.categorie,
    niveau: comp.niveau,
    description: `Description de ${comp.nom}`,
    source: ['cv', 'auto_evaluation', 'consultant'][i % 3],
    validee: i % 3 !== 0,
  });
}
console.log(`✅ 25 compétences créées\n`);

console.log('📊 Génération des évaluations...');

for (let i = 0; i < 15; i++) {
  await db.insert(evaluations).values({
    bilanId: bilanIds[i % bilanIds.length],
    type: i % 2 === 0 ? 'auto_evaluation' : 'evaluation_consultant',
    titre: `Évaluation ${i + 1}`,
    score: Math.floor(Math.random() * 5) + 1,
    completee: i % 4 !== 0,
  });
}
console.log(`✅ 15 évaluations créées\n`);

console.log('💼 Génération des recommandations...');

const metiers = ['Chef de projet digital', 'Consultant', 'Formateur', 'Coach', 'Product owner'];
for (let i = 0; i < 10; i++) {
  await db.insert(recommandations).values({
    bilanId: bilanIds[i % bilanIds.length],
    type: 'metier',
    titre: metiers[i % metiers.length],
    description: `Description du métier ${metiers[i % metiers.length]}`,
    scoreCompatibilite: Math.floor(Math.random() * 30) + 70,
    competencesRequises: JSON.stringify(['Gestion de projet', 'Communication']),
    formationsSuggerees: JSON.stringify(['Formation management']),
    genereParIA: true,
  });
}
console.log(`✅ 10 recommandations créées\n`);

console.log('📅 Génération des séances...');

for (let i = 0; i < 10; i++) {
  const dateSeance = new Date();
  dateSeance.setDate(dateSeance.getDate() + (i - 5));
  
  await db.insert(seances).values({
    bilanId: bilanIds[i % bilanIds.length],
    titre: `Séance ${i + 1}`,
    dateHeure: dateSeance,
    duree: 120,
    type: ['entretien_preliminaire', 'seance_investigation', 'seance_conclusion'][i % 3],
    statut: i < 5 ? 'realisee' : 'planifiee',
    notes: `Notes séance ${i + 1}`,
  });
}
console.log(`✅ 10 séances créées\n`);

console.log('💬 Génération des messages...');

const messagesExemples = [
  'Bonjour, question sur mon bilan',
  'Merci pour votre retour',
  'Quand la prochaine séance ?',
];

for (let i = 0; i < 20; i++) {
  const bilanId = bilanIds[i % bilanIds.length];
  const [{ beneficiaireId, consultantId }] = await db.select({ beneficiaireId: bilans.beneficiaireId, consultantId: bilans.consultantId }).from(bilans).where(eq(bilans.id, bilanId));
  
  await db.insert(messages).values({
    bilanId,
    expediteurId: i % 2 === 0 ? beneficiaireId : consultantId,
    destinataireId: i % 2 === 0 ? consultantId : beneficiaireId,
    contenu: messagesExemples[i % messagesExemples.length],
    lu: i % 3 !== 0,
  });
}
console.log(`✅ 20 messages créés\n`);

console.log('📄 Génération des documents...');

for (let i = 0; i < 5; i++) {
  await db.insert(documents).values({
    bilanId: bilanIds[i],
    type: 'synthese',
    titre: `Synthèse bilan ${i + 1}`,
    contenu: `# Synthèse\n\nCompétences identifiées\n\nMétiers recommandés`,
    genereParIA: true,
  });
}
console.log(`✅ 5 documents créés\n`);

console.log('📊 Génération des logs...');

for (let i = 0; i < 20; i++) {
  const userId = i % 2 === 0 ? beneficiaireIds[0] : consultantIds[0];
  await db.insert(activityLogs).values({
    userId,
    userName: i % 2 === 0 ? 'Thomas Petit' : 'Sophie Martin',
    userRole: i % 2 === 0 ? 'beneficiaire' : 'consultant',
    action: ['bilan_created', 'message_sent', 'document_generated'][i % 3],
    entity: 'bilan',
    entityId: bilanIds[i % bilanIds.length],
  });
}
console.log(`✅ 20 logs créés\n`);

await connection.end();

console.log('✨ Génération terminée!\n');
console.log('📊 Résumé:');
console.log(`   - ${consultantIds.length} consultants`);
console.log(`   - ${beneficiaireIds.length} bénéficiaires`);
console.log(`   - ${bilanIds.length} bilans`);
console.log(`   - 25 compétences`);
console.log(`   - 15 évaluations`);
console.log(`   - 10 recommandations`);
console.log(`   - 10 séances`);
console.log(`   - 20 messages`);
console.log(`   - 5 documents`);
console.log(`   - 20 logs\n`);
console.log('🎉 Données de démonstration générées avec succès!');
