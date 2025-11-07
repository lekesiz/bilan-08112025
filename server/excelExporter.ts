import * as XLSX from 'xlsx';

/**
 * Module d'export Excel pour BilanCompetence.AI
 * Génère des fichiers Excel à partir des données de la plateforme
 */

interface BilanExport {
  id: number;
  titre: string;
  beneficiaire: string;
  consultant: string;
  statut: string;
  phase: string;
  dateDebut: Date | null;
  dateFin: Date | null;
  progression: number;
  heuresRealisees: number;
}

interface UserExport {
  id: number;
  name: string;
  email: string;
  role: string;
  createdAt: Date;
  lastSignedIn: Date;
}

interface StatisticsExport {
  periode: string;
  totalBilans: number;
  bilansEnCours: number;
  bilansTermines: number;
  totalConsultants: number;
  totalBeneficiaires: number;
  tauxReussite: number;
}

interface ActivityLogExport {
  id: number;
  userId: number;
  userName: string;
  action: string;
  details: string;
  timestamp: Date;
}

/**
 * Exporte la liste des bilans en Excel
 */
export function exportBilansToExcel(bilans: BilanExport[]): Buffer {
  // Préparer les données pour Excel
  const data = bilans.map(bilan => ({
    'ID': bilan.id,
    'Titre': bilan.titre,
    'Bénéficiaire': bilan.beneficiaire,
    'Consultant': bilan.consultant,
    'Statut': bilan.statut,
    'Phase': bilan.phase,
    'Date de début': bilan.dateDebut ? new Date(bilan.dateDebut).toLocaleDateString('fr-FR') : '',
    'Date de fin': bilan.dateFin ? new Date(bilan.dateFin).toLocaleDateString('fr-FR') : '',
    'Progression (%)': bilan.progression,
    'Heures réalisées': bilan.heuresRealisees,
  }));

  // Créer un nouveau classeur
  const workbook = XLSX.utils.book_new();
  
  // Créer une feuille à partir des données
  const worksheet = XLSX.utils.json_to_sheet(data);
  
  // Définir la largeur des colonnes
  worksheet['!cols'] = [
    { wch: 5 },  // ID
    { wch: 30 }, // Titre
    { wch: 20 }, // Bénéficiaire
    { wch: 20 }, // Consultant
    { wch: 15 }, // Statut
    { wch: 15 }, // Phase
    { wch: 12 }, // Date de début
    { wch: 12 }, // Date de fin
    { wch: 15 }, // Progression
    { wch: 15 }, // Heures réalisées
  ];
  
  // Ajouter la feuille au classeur
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Bilans');
  
  // Générer le buffer Excel
  const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  
  return excelBuffer;
}

/**
 * Exporte la liste des utilisateurs en Excel
 */
export function exportUsersToExcel(users: UserExport[]): Buffer {
  // Préparer les données pour Excel
  const data = users.map(user => ({
    'ID': user.id,
    'Nom': user.name,
    'Email': user.email,
    'Rôle': user.role,
    'Date d\'inscription': new Date(user.createdAt).toLocaleDateString('fr-FR'),
    'Dernière connexion': new Date(user.lastSignedIn).toLocaleDateString('fr-FR'),
  }));

  // Créer un nouveau classeur
  const workbook = XLSX.utils.book_new();
  
  // Créer une feuille à partir des données
  const worksheet = XLSX.utils.json_to_sheet(data);
  
  // Définir la largeur des colonnes
  worksheet['!cols'] = [
    { wch: 5 },  // ID
    { wch: 25 }, // Nom
    { wch: 30 }, // Email
    { wch: 15 }, // Rôle
    { wch: 18 }, // Date d'inscription
    { wch: 18 }, // Dernière connexion
  ];
  
  // Ajouter la feuille au classeur
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Utilisateurs');
  
  // Générer le buffer Excel
  const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  
  return excelBuffer;
}

/**
 * Exporte les statistiques en Excel
 */
export function exportStatisticsToExcel(stats: StatisticsExport[]): Buffer {
  // Préparer les données pour Excel
  const data = stats.map(stat => ({
    'Période': stat.periode,
    'Total bilans': stat.totalBilans,
    'Bilans en cours': stat.bilansEnCours,
    'Bilans terminés': stat.bilansTermines,
    'Total consultants': stat.totalConsultants,
    'Total bénéficiaires': stat.totalBeneficiaires,
    'Taux de réussite (%)': stat.tauxReussite,
  }));

  // Créer un nouveau classeur
  const workbook = XLSX.utils.book_new();
  
  // Créer une feuille à partir des données
  const worksheet = XLSX.utils.json_to_sheet(data);
  
  // Définir la largeur des colonnes
  worksheet['!cols'] = [
    { wch: 15 }, // Période
    { wch: 15 }, // Total bilans
    { wch: 15 }, // Bilans en cours
    { wch: 15 }, // Bilans terminés
    { wch: 18 }, // Total consultants
    { wch: 20 }, // Total bénéficiaires
    { wch: 18 }, // Taux de réussite
  ];
  
  // Ajouter la feuille au classeur
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Statistiques');
  
  // Générer le buffer Excel
  const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  
  return excelBuffer;
}

/**
 * Exporte les logs d'activité en Excel
 */
export function exportActivityLogsToExcel(logs: ActivityLogExport[]): Buffer {
  // Préparer les données pour Excel
  const data = logs.map(log => ({
    'ID': log.id,
    'Utilisateur ID': log.userId,
    'Utilisateur': log.userName,
    'Action': log.action,
    'Détails': log.details,
    'Date et heure': new Date(log.timestamp).toLocaleString('fr-FR'),
  }));

  // Créer un nouveau classeur
  const workbook = XLSX.utils.book_new();
  
  // Créer une feuille à partir des données
  const worksheet = XLSX.utils.json_to_sheet(data);
  
  // Définir la largeur des colonnes
  worksheet['!cols'] = [
    { wch: 5 },  // ID
    { wch: 12 }, // Utilisateur ID
    { wch: 25 }, // Utilisateur
    { wch: 30 }, // Action
    { wch: 50 }, // Détails
    { wch: 20 }, // Date et heure
  ];
  
  // Ajouter la feuille au classeur
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Logs d\'activité');
  
  // Générer le buffer Excel
  const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  
  return excelBuffer;
}

/**
 * Génère un rapport Qualiopi complet en Excel
 */
export function generateQualiopiReport(data: {
  bilans: BilanExport[];
  users: UserExport[];
  stats: StatisticsExport[];
  conformite: {
    tauxSatisfaction: number;
    tracabilite: number;
    delaiMoyen: number;
    tauxInsertion: number;
  };
}): Buffer {
  const workbook = XLSX.utils.book_new();
  
  // Feuille 1 : Synthèse
  const synthese = [
    { 'Indicateur': 'Taux de satisfaction', 'Valeur': `${data.conformite.tauxSatisfaction}%`, 'Statut': 'Conforme' },
    { 'Indicateur': 'Traçabilité des actions', 'Valeur': `${data.conformite.tracabilite}%`, 'Statut': 'Conforme' },
    { 'Indicateur': 'Délai moyen de réalisation', 'Valeur': `${data.conformite.delaiMoyen} jours`, 'Statut': 'Conforme' },
    { 'Indicateur': 'Taux d\'insertion', 'Valeur': `${data.conformite.tauxInsertion}%`, 'Statut': 'Conforme' },
  ];
  const worksheetSynthese = XLSX.utils.json_to_sheet(synthese);
  worksheetSynthese['!cols'] = [{ wch: 30 }, { wch: 20 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(workbook, worksheetSynthese, 'Synthèse');
  
  // Feuille 2 : Bilans
  const bilanData = data.bilans.map(bilan => ({
    'ID': bilan.id,
    'Titre': bilan.titre,
    'Statut': bilan.statut,
    'Phase': bilan.phase,
    'Progression': `${bilan.progression}%`,
    'Heures': bilan.heuresRealisees,
  }));
  const worksheetBilans = XLSX.utils.json_to_sheet(bilanData);
  worksheetBilans['!cols'] = [{ wch: 5 }, { wch: 30 }, { wch: 15 }, { wch: 15 }, { wch: 12 }, { wch: 10 }];
  XLSX.utils.book_append_sheet(workbook, worksheetBilans, 'Bilans');
  
  // Feuille 3 : Statistiques
  const statsData = data.stats.map(stat => ({
    'Période': stat.periode,
    'Total bilans': stat.totalBilans,
    'Terminés': stat.bilansTermines,
    'Taux réussite': `${stat.tauxReussite}%`,
  }));
  const worksheetStats = XLSX.utils.json_to_sheet(statsData);
  worksheetStats['!cols'] = [{ wch: 15 }, { wch: 12 }, { wch: 12 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(workbook, worksheetStats, 'Statistiques');
  
  // Générer le buffer Excel
  const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  
  return excelBuffer;
}

// Types exportés
export type { BilanExport, UserExport, StatisticsExport, ActivityLogExport };
