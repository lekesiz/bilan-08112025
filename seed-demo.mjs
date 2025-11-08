/**
 * Script de génération de données de démonstration pour BilanCompetence.AI
 * 
 * Ce script génère des données fictives réalistes pour tester toutes les fonctionnalités :
 * - 5 consultants
 * - 15 bénéficiaires
 * - 10 bilans avec différents statuts
 * - 50 compétences
 * - 30 évaluations
 * - 50 messages
 * - 20 séances planifiées
 * - 10 documents de synthèse
 * - Logs d'activité
 * 
 * Usage: node seed-demo.mjs
 */

import { drizzle } from 'drizzle-orm/mysql2';
import mysql from 'mysql2/promise';

// Configuration de la base de données
const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('❌ DATABASE_URL non définie');
  process.exit(1);
}

const connection = await mysql.createConnection(DATABASE_URL);
const db = drizzle(connection);

console.log('🚀 Démarrage de la génération de données de démonstration...\n');

// Données fictives
const consultants = [
  { name: 'Sophie Martin', email: 'sophie.martin@example.com', phone: '+33 6 12 34 56 78', specialization: 'Reconversion professionnelle', certifications: 'Certification Qualiopi, Coach certifié ICF' },
  { name: 'Pierre Durand', email: 'pierre.durand@example.com', phone: '+33 6 23 45 67 89', specialization: 'Développement de carrière', certifications: 'Master RH, Consultant certifié' },
  { name: 'Marie Lefebvre', email: 'marie.lefebvre@example.com', phone: '+33 6 34 56 78 90', specialization: 'Orientation professionnelle', certifications: 'Psychologue du travail, Certification Qualiopi' },
  { name: 'Jean Moreau', email: 'jean.moreau@example.com', phone: '+33 6 45 67 89 01', specialization: 'Bilan de compétences seniors', certifications: 'Consultant senior, 15 ans d\\'expérience' },
  { name: 'Claire Bernard', email: 'claire.bernard@example.com', phone: '+33 6 56 78 90 12', specialization: 'Accompagnement jeunes diplômés', certifications: 'Coach professionnel, Certification Qualiopi' },
];

const beneficiaires = [
  { name: 'Thomas Petit', email: 'thomas.petit@example.com', phone: '+33 6 11 22 33 44', bio: 'Ingénieur informatique cherchant une reconversion' },
  { name: 'Julie Roux', email: 'julie.roux@example.com', phone: '+33 6 22 33 44 55', bio: 'Responsable marketing en quête de nouvelles opportunités' },
  { name: 'Alexandre Simon', email: 'alexandre.simon@example.com', phone: '+33 6 33 44 55 66', bio: 'Commercial souhaitant évoluer vers le management' },
  { name: 'Camille Laurent', email: 'camille.laurent@example.com', phone: '+33 6 44 55 66 77', bio: 'Professeur envisageant une reconversion' },
  { name: 'Nicolas Blanc', email: 'nicolas.blanc@example.com', phone: '+33 6 55 66 77 88', bio: 'Chef de projet IT en transition professionnelle' },
  { name: 'Emma Garnier', email: 'emma.garnier@example.com', phone: '+33 6 66 77 88 99', bio: 'Assistante RH souhaitant monter en compétences' },
  { name: 'Lucas Faure', email: 'lucas.faure@example.com', phone: '+33 6 77 88 99 00', bio: 'Développeur web cherchant à devenir freelance' },
  { name: 'Léa Vincent', email: 'lea.vincent@example.com', phone: '+33 6 88 99 00 11', bio: 'Infirmière en reconversion vers la formation' },
  { name: 'Hugo Fournier', email: 'hugo.fournier@example.com', phone: '+33 6 99 00 11 22', bio: 'Comptable souhaitant évoluer vers l\\'audit' },
  { name: 'Chloé Girard', email: 'chloe.girard@example.com', phone: '+33 6 00 11 22 33', bio: 'Graphiste freelance cherchant la stabilité' },
  { name: 'Antoine Morel', email: 'antoine.morel@example.com', phone: '+33 6 11 33 55 77', bio: 'Technicien en reconversion vers le commercial' },
  { name: 'Sarah Bonnet', email: 'sarah.bonnet@example.com', phone: '+33 6 22 44 66 88', bio: 'Juriste souhaitant se spécialiser en droit social' },
  { name: 'Maxime Lambert', email: 'maxime.lambert@example.com', phone: '+33 6 33 55 77 99', bio: 'Architecte cherchant à devenir formateur' },
  { name: 'Laura Rousseau', email: 'laura.rousseau@example.com', phone: '+33 6 44 66 88 00', bio: 'Pharmacienne en quête de nouvelles perspectives' },
  { name: 'Julien Caron', email: 'julien.caron@example.com', phone: '+33 6 55 77 99 11', bio: 'Électricien souhaitant créer son entreprise' },
];

const competencesTypes = [
  { nom: 'Gestion de projet', categorie: 'management', niveau: 'avance' },
  { nom: 'Communication interpersonnelle', categorie: 'soft_skills', niveau: 'expert' },
  { nom: 'Analyse de données', categorie: 'technique', niveau: 'intermediaire' },
  { nom: 'Leadership', categorie: 'management', niveau: 'avance' },
  { nom: 'Développement web', categorie: 'technique', niveau: 'expert' },
  { nom: 'Marketing digital', categorie: 'marketing', niveau: 'avance' },
  { nom: 'Gestion budgétaire', categorie: 'finance', niveau: 'intermediaire' },
  { nom: 'Négociation commerciale', categorie: 'commercial', niveau: 'avance' },
  { nom: 'Formation et pédagogie', categorie: 'enseignement', niveau: 'expert' },
  { nom: 'Résolution de problèmes', categorie: 'soft_skills', niveau: 'avance' },
];

const metiers = [
  'Chef de projet digital',
  'Consultant en transformation digitale',
  'Responsable formation',
  'Coach professionnel',
  'Formateur indépendant',
  'Responsable RH',
  'Business analyst',
  'Product owner',
  'Consultant en stratégie',
  'Entrepreneur',
];

console.log('📝 Génération des utilisateurs...');

// Générer les consultants
const consultantIds = [];
for (const consultant of consultants) {
  const result = await db.execute(`
    INSERT INTO users (openId, name, email, phone, role, specialization, certifications, createdAt, updatedAt, lastSignedIn)
    VALUES (?, ?, ?, ?, 'consultant', ?, ?, NOW(), NOW(), NOW())
  `, [
    `demo-consultant-${Math.random().toString(36).substring(7)}`,
    consultant.name,
    consultant.email,
    consultant.phone,
    consultant.specialization,
    consultant.certifications
  ]);
  consultantIds.push(result[0].insertId);
}
console.log(`✅ ${consultants.length} consultants créés`);

// Générer les bénéficiaires
const beneficiaireIds = [];
for (const beneficiaire of beneficiaires) {
  const result = await db.execute(`
    INSERT INTO users (openId, name, email, phone, role, bio, createdAt, updatedAt, lastSignedIn)
    VALUES (?, ?, ?, ?, 'beneficiaire', ?, NOW(), NOW(), NOW())
  `, [
    `demo-beneficiaire-${Math.random().toString(36).substring(7)}`,
    beneficiaire.name,
    beneficiaire.email,
    beneficiaire.phone,
    beneficiaire.bio
  ]);
  beneficiaireIds.push(result[0].insertId);
}
console.log(`✅ ${beneficiaires.length} bénéficiaires créés\n`);

console.log('📋 Génération des bilans...');

// Générer les bilans
const statuts = ['en_attente', 'preliminaire', 'investigation', 'conclusion', 'termine'];
const phases = ['preliminaire', 'investigation', 'conclusion'];
const bilanIds = [];

for (let i = 0; i < 10; i++) {
  const beneficiaireId = beneficiaireIds[i % beneficiaireIds.length];
  const consultantId = consultantIds[i % consultantIds.length];
  const statut = statuts[i % statuts.length];
  const phase = phases[Math.min(i % phases.length, phases.length - 1)];
  const progression = Math.min((i + 1) * 10, 100);
  
  const dateDebut = new Date();
  dateDebut.setDate(dateDebut.getDate() - (30 - i * 3));
  
  const result = await db.execute(`
    INSERT INTO bilans (beneficiaireId, consultantId, titre, statut, phase, objectifs, progression, heuresRealisees, heuresPrevues, dateDebut, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 24, ?, NOW(), NOW())
  `, [
    beneficiaireId,
    consultantId,
    `Bilan de compétences ${i + 1}`,
    statut,
    phase,
    `Objectifs du bilan ${i + 1}: clarifier le projet professionnel, identifier les compétences transférables, définir un plan d'action`,
    progression,
    Math.floor(progression / 10) * 2,
    dateDebut
  ]);
  bilanIds.push(result[0].insertId);
}
console.log(`✅ ${bilanIds.length} bilans créés\n`);

console.log('🎯 Génération des compétences...');

// Générer les compétences
const competenceIds = [];
for (let i = 0; i < 50; i++) {
  const bilanId = bilanIds[i % bilanIds.length];
  const competence = competencesTypes[i % competencesTypes.length];
  const source = ['cv', 'auto_evaluation', 'consultant', 'ia'][i % 4];
  
  const result = await db.execute(`
    INSERT INTO competences (bilanId, nom, categorie, niveau, description, source, validee, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
  `, [
    bilanId,
    competence.nom,
    competence.categorie,
    competence.niveau,
    `Description détaillée de la compétence ${competence.nom}`,
    source,
    i % 3 !== 0 // 2/3 des compétences sont validées
  ]);
  competenceIds.push(result[0].insertId);
}
console.log(`✅ ${competenceIds.length} compétences créées\n`);

console.log('📊 Génération des évaluations...');

// Générer les évaluations
for (let i = 0; i < 30; i++) {
  const bilanId = bilanIds[i % bilanIds.length];
  const competenceId = competenceIds[i % competenceIds.length];
  const type = ['auto_evaluation', 'evaluation_consultant'][i % 2];
  const score = Math.floor(Math.random() * 5) + 1;
  
  await db.execute(`
    INSERT INTO evaluations (bilanId, competenceId, type, score, commentaire, completee, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())
  `, [
    bilanId,
    competenceId,
    type,
    score,
    `Commentaire d'évaluation pour la compétence ${competenceId}`,
    i % 4 !== 0 // 3/4 des évaluations sont complétées
  ]);
}
console.log(`✅ 30 évaluations créées\n`);

console.log('💼 Génération des recommandations...');

// Générer les recommandations de métiers
for (let i = 0; i < 20; i++) {
  const bilanId = bilanIds[i % bilanIds.length];
  const metier = metiers[i % metiers.length];
  const score = Math.floor(Math.random() * 30) + 70; // Score entre 70 et 100
  
  await db.execute(`
    INSERT INTO recommandations (bilanId, type, titre, description, scoreCompatibilite, competencesRequises, formationsSuggerees, genereParIA, createdAt, updatedAt)
    VALUES (?, 'metier', ?, ?, ?, ?, ?, 1, NOW(), NOW())
  `, [
    bilanId,
    metier,
    `Description détaillée du métier de ${metier}`,
    score,
    JSON.stringify(['Gestion de projet', 'Communication', 'Leadership']),
    JSON.stringify(['Formation en management', 'Certification professionnelle'])
  ]);
}
console.log(`✅ 20 recommandations de métiers créées\n`);

console.log('📅 Génération des séances...');

// Générer les séances
const typesSeance = ['entretien_preliminaire', 'seance_investigation', 'seance_conclusion', 'suivi'];
for (let i = 0; i < 20; i++) {
  const bilanId = bilanIds[i % bilanIds.length];
  const type = typesSeance[i % typesSeance.length];
  const dateSeance = new Date();
  dateSeance.setDate(dateSeance.getDate() + (i - 10)); // Séances passées et futures
  
  await db.execute(`
    INSERT INTO seances (bilanId, titre, dateHeure, duree, type, statut, notes, createdAt, updatedAt)
    VALUES (?, ?, ?, 120, ?, ?, ?, NOW(), NOW())
  `, [
    bilanId,
    `Séance ${i + 1} - ${type}`,
    dateSeance,
    type,
    i < 10 ? 'realisee' : 'planifiee',
    i < 10 ? `Compte-rendu de la séance ${i + 1}` : `Notes pour la séance ${i + 1}`
  ]);
}
console.log(`✅ 20 séances créées\n`);

console.log('💬 Génération des messages...');

// Générer les messages
const messagesExemples = [
  'Bonjour, j\\'ai une question concernant mon bilan.',
  'Merci pour votre retour, je vais réfléchir à ces pistes.',
  'Pouvez-vous m\\'en dire plus sur cette formation ?',
  'J\\'ai terminé l\\'auto-évaluation, que faire ensuite ?',
  'Quand pouvons-nous planifier notre prochaine séance ?',
];

for (let i = 0; i < 50; i++) {
  const bilanId = bilanIds[i % bilanIds.length];
  
  // Récupérer le consultant et bénéficiaire du bilan
  const bilanResult = await db.execute(`
    SELECT beneficiaireId, consultantId FROM bilans WHERE id = ?
  `, [bilanId]);
  
  const bilan = bilanResult[0][0];
  const estBeneficiaireExpediteur = i % 2 === 0;
  
  await db.execute(`
    INSERT INTO messages (bilanId, expediteurId, destinataireId, contenu, lu, createdAt)
    VALUES (?, ?, ?, ?, ?, NOW())
  `, [
    bilanId,
    estBeneficiaireExpediteur ? bilan.beneficiaireId : bilan.consultantId,
    estBeneficiaireExpediteur ? bilan.consultantId : bilan.beneficiaireId,
    messagesExemples[i % messagesExemples.length],
    i % 3 !== 0 // 2/3 des messages sont lus
  ]);
}
console.log(`✅ 50 messages créés\n`);

console.log('📄 Génération des documents...');

// Générer les documents de synthèse
for (let i = 0; i < 10; i++) {
  const bilanId = bilanIds[i];
  
  await db.execute(`
    INSERT INTO documents (bilanId, type, titre, contenu, genereParIA, createdAt, updatedAt)
    VALUES (?, 'synthese', ?, ?, 1, NOW(), NOW())
  `, [
    bilanId,
    `Document de synthèse - Bilan ${i + 1}`,
    `# Synthèse du Bilan de Compétences\n\n## Compétences identifiées\n\n- Compétence 1\n- Compétence 2\n- Compétence 3\n\n## Métiers recommandés\n\n- Métier 1\n- Métier 2\n\n## Plan d'action\n\n1. Action 1\n2. Action 2\n3. Action 3`
  ]);
}
console.log(`✅ 10 documents de synthèse créés\n`);

console.log('📊 Génération des logs d\\'activité...');

// Générer des logs d'activité
const actions = ['bilan_created', 'bilan_updated', 'message_sent', 'document_generated', 'evaluation_completed'];
for (let i = 0; i < 50; i++) {
  const userId = i % 2 === 0 ? beneficiaireIds[i % beneficiaireIds.length] : consultantIds[i % consultantIds.length];
  const userRole = i % 2 === 0 ? 'beneficiaire' : 'consultant';
  const action = actions[i % actions.length];
  
  const userResult = await db.execute(`
    SELECT name FROM users WHERE id = ?
  `, [userId]);
  const userName = userResult[0][0]?.name || 'Utilisateur';
  
  await db.execute(`
    INSERT INTO activity_logs (userId, userName, userRole, action, entity, entityId, createdAt)
    VALUES (?, ?, ?, ?, 'bilan', ?, NOW())
  `, [
    userId,
    userName,
    userRole,
    action,
    bilanIds[i % bilanIds.length]
  ]);
}
console.log(`✅ 50 logs d'activité créés\n`);

console.log('✨ Génération terminée avec succès!\n');
console.log('📊 Résumé:');
console.log(`   - ${consultants.length} consultants`);
console.log(`   - ${beneficiaires.length} bénéficiaires`);
console.log(`   - ${bilanIds.length} bilans`);
console.log(`   - ${competenceIds.length} compétences`);
console.log(`   - 30 évaluations`);
console.log(`   - 20 recommandations`);
console.log(`   - 20 séances`);
console.log(`   - 50 messages`);
console.log(`   - 10 documents`);
console.log(`   - 50 logs d'activité\n`);

await connection.end();
console.log('🎉 Script terminé!');
