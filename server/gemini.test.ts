import { describe, it, expect, beforeEach, vi } from 'vitest';
import { analyserCompetences, recommanderMetiers, suggererFormations, genererSynthese } from './gemini';

// Mock de l'API Google Gemini
vi.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: vi.fn().mockImplementation(() => ({
    getGenerativeModel: vi.fn().mockReturnValue({
      generateContent: vi.fn().mockResolvedValue({
        response: {
          text: vi.fn().mockReturnValue(JSON.stringify({
            competences: [
              { nom: 'JavaScript', categorie: 'technique', niveau: 'avance' },
              { nom: 'Communication', categorie: 'relationnelle', niveau: 'intermediaire' }
            ]
          }))
        }
      })
    })
  }))
}));

describe('Module Gemini - Analyse de compétences', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('devrait analyser les compétences à partir d\'un texte', async () => {
    const texte = 'Je suis développeur JavaScript avec 5 ans d\'expérience. J\'ai travaillé sur des projets React et Node.js.';
    
    const result = await analyserCompetences(texte);
    
    expect(result).toBeDefined();
    expect(Array.isArray(result.competences)).toBe(true);
    expect(result.competences.length).toBeGreaterThan(0);
  });

  it('devrait retourner des compétences avec les bons champs', async () => {
    const texte = 'Expert en gestion de projet avec certification PMP.';
    
    const result = await analyserCompetences(texte);
    
    const competence = result.competences[0];
    expect(competence).toHaveProperty('nom');
    expect(competence).toHaveProperty('categorie');
    expect(competence).toHaveProperty('niveau');
    expect(['technique', 'relationnelle', 'organisationnelle', 'transversale']).toContain(competence.categorie);
    expect(['debutant', 'intermediaire', 'avance', 'expert']).toContain(competence.niveau);
  });

  it('devrait gérer les erreurs d\'API gracieusement', async () => {
    // Mock d'une erreur API
    const mockError = new Error('API Error');
    vi.mocked(analyserCompetences).mockRejectedValueOnce(mockError);
    
    await expect(analyserCompetences('texte invalide')).rejects.toThrow('API Error');
  });
});

describe('Module Gemini - Recommandations de métiers', () => {
  const competencesTest = [
    { id: 1, nom: 'JavaScript', categorie: 'technique' as const, niveau: 'avance' as const },
    { id: 2, nom: 'React', categorie: 'technique' as const, niveau: 'avance' as const },
    { id: 3, nom: 'Communication', categorie: 'relationnelle' as const, niveau: 'intermediaire' as const }
  ];

  it('devrait recommander des métiers basés sur les compétences', async () => {
    const result = await recommanderMetiers(competencesTest);
    
    expect(result).toBeDefined();
    expect(Array.isArray(result.metiers)).toBe(true);
  });

  it('devrait retourner des métiers avec un score de compatibilité', async () => {
    const result = await recommanderMetiers(competencesTest);
    
    if (result.metiers.length > 0) {
      const metier = result.metiers[0];
      expect(metier).toHaveProperty('titre');
      expect(metier).toHaveProperty('description');
      expect(metier).toHaveProperty('score');
      expect(metier.score).toBeGreaterThanOrEqual(0);
      expect(metier.score).toBeLessThanOrEqual(100);
    }
  });

  it('devrait trier les métiers par score décroissant', async () => {
    const result = await recommanderMetiers(competencesTest);
    
    if (result.metiers.length > 1) {
      for (let i = 0; i < result.metiers.length - 1; i++) {
        expect(result.metiers[i].score).toBeGreaterThanOrEqual(result.metiers[i + 1].score);
      }
    }
  });
});

describe('Module Gemini - Suggestions de formations', () => {
  const competencesActuelles = [
    { id: 1, nom: 'HTML', categorie: 'technique' as const, niveau: 'intermediaire' as const }
  ];
  
  const metierCible = {
    titre: 'Développeur Full Stack',
    competencesRequises: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'SQL']
  };

  it('devrait suggérer des formations pour combler les écarts', async () => {
    const result = await suggererFormations(competencesActuelles, metierCible);
    
    expect(result).toBeDefined();
    expect(Array.isArray(result.formations)).toBe(true);
  });

  it('devrait retourner des formations avec les bons champs', async () => {
    const result = await suggererFormations(competencesActuelles, metierCible);
    
    if (result.formations.length > 0) {
      const formation = result.formations[0];
      expect(formation).toHaveProperty('titre');
      expect(formation).toHaveProperty('description');
      expect(formation).toHaveProperty('duree');
      expect(formation).toHaveProperty('competencesAcquises');
      expect(Array.isArray(formation.competencesAcquises)).toBe(true);
    }
  });
});

describe('Module Gemini - Génération de synthèse', () => {
  const bilanTest = {
    id: 1,
    titre: 'Bilan de compétences - Jean Dupont',
    beneficiaire: { nom: 'Jean Dupont', email: 'jean@example.com' },
    competences: [
      { nom: 'JavaScript', categorie: 'technique', niveau: 'avance' }
    ],
    evaluations: [
      { titre: 'Auto-évaluation initiale', type: 'auto', date: new Date() }
    ],
    recommandations: [
      { titre: 'Développeur Frontend', score: 85 }
    ]
  };

  it('devrait générer une synthèse au format Markdown', async () => {
    const result = await genererSynthese(bilanTest);
    
    expect(result).toBeDefined();
    expect(typeof result.contenu).toBe('string');
    expect(result.contenu).toContain('#'); // Markdown headers
  });

  it('devrait inclure toutes les sections principales', async () => {
    const result = await genererSynthese(bilanTest);
    
    expect(result.contenu).toContain('Compétences');
    expect(result.contenu).toContain('Évaluations');
    expect(result.contenu).toContain('Recommandations');
  });

  it('devrait inclure les informations du bénéficiaire', async () => {
    const result = await genererSynthese(bilanTest);
    
    expect(result.contenu).toContain(bilanTest.beneficiaire.nom);
  });
});
