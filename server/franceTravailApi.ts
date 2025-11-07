/**
 * Module d'intégration API France Travail
 * 
 * Documentation: https://francetravail.io/
 * 
 * Pour utiliser ce module, vous devez :
 * 1. Créer un compte développeur sur https://francetravail.io/
 * 2. Créer une application et obtenir vos credentials OAuth 2.0
 * 3. Ajouter les variables d'environnement suivantes :
 *    - FRANCE_TRAVAIL_CLIENT_ID
 *    - FRANCE_TRAVAIL_CLIENT_SECRET
 *    - FRANCE_TRAVAIL_SCOPE (par défaut: "api_offresdemploiv2 api_romev1 nomenclatureRome")
 */

interface FranceTravailConfig {
  clientId: string;
  clientSecret: string;
  scope: string;
  tokenUrl: string;
  apiBaseUrl: string;
}

interface AccessToken {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
  expiresAt: number; // Timestamp calculé
}

interface OffreEmploi {
  id: string;
  intitule: string;
  description: string;
  dateCreation: string;
  lieuTravail: {
    libelle: string;
    latitude?: number;
    longitude?: number;
    codePostal?: string;
    commune?: string;
  };
  romeCode?: string;
  romeLibelle?: string;
  entreprise?: {
    nom?: string;
    description?: string;
  };
  typeContrat?: string;
  natureContrat?: string;
  experienceExige?: string;
  competences?: Array<{
    code: string;
    libelle: string;
    exigence: string;
  }>;
  salaire?: {
    libelle?: string;
  };
  dureeTravailLibelle?: string;
  alternance?: boolean;
  contact?: {
    nom?: string;
    coordonnees1?: string;
    coordonnees2?: string;
    coordonnees3?: string;
  };
  agence?: {
    courriel?: string;
  };
  nombrePostes?: number;
  accessibleTH?: boolean;
  qualificationCode?: string;
  qualificationLibelle?: string;
  secteurActivite?: string;
  secteurActiviteLibelle?: string;
  origineOffre?: {
    origine?: string;
    urlOrigine?: string;
  };
}

interface ReferentielRome {
  code: string;
  libelle: string;
  definition?: string;
  accesEmploi?: string;
  conditionsTravail?: string;
  competencesBase?: Array<{
    code: string;
    libelle: string;
  }>;
  competencesSpecifiques?: Array<{
    code: string;
    libelle: string;
  }>;
  savoirFaire?: Array<{
    code: string;
    libelle: string;
  }>;
  savoirEtre?: Array<{
    code: string;
    libelle: string;
  }>;
  contextesTravail?: Array<{
    code: string;
    libelle: string;
  }>;
  mobilites?: Array<{
    code: string;
    libelle: string;
  }>;
}

class FranceTravailAPI {
  private config: FranceTravailConfig;
  private accessToken: AccessToken | null = null;

  constructor() {
    this.config = {
      clientId: process.env.FRANCE_TRAVAIL_CLIENT_ID || '',
      clientSecret: process.env.FRANCE_TRAVAIL_CLIENT_SECRET || '',
      scope: process.env.FRANCE_TRAVAIL_SCOPE || 'api_offresdemploiv2 api_romev1 nomenclatureRome',
      tokenUrl: 'https://entreprise.francetravail.fr/connexion/oauth2/access_token',
      apiBaseUrl: 'https://api.francetravail.io/partenaire',
    };

    if (!this.config.clientId || !this.config.clientSecret) {
      console.warn('[France Travail API] Credentials non configurées. Veuillez ajouter FRANCE_TRAVAIL_CLIENT_ID et FRANCE_TRAVAIL_CLIENT_SECRET dans vos variables d\'environnement.');
    }
  }

  /**
   * Vérifie si l'API est configurée
   */
  isConfigured(): boolean {
    return !!(this.config.clientId && this.config.clientSecret);
  }

  /**
   * Obtient un access token via OAuth 2.0 Client Credentials Flow
   */
  private async getAccessToken(): Promise<string> {
    // Si on a déjà un token valide, on le retourne
    if (this.accessToken && this.accessToken.expiresAt > Date.now()) {
      return this.accessToken.access_token;
    }

    if (!this.isConfigured()) {
      throw new Error('France Travail API non configurée. Veuillez ajouter les credentials dans les variables d\'environnement.');
    }

    // Requête OAuth 2.0
    const params = new URLSearchParams({
      grant_type: 'client_credentials',
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
      scope: this.config.scope,
    });

    const response = await fetch(this.config.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Erreur d'authentification France Travail: ${response.status} - ${error}`);
    }

    const data = await response.json();
    
    // Stocker le token avec sa date d'expiration
    this.accessToken = {
      access_token: data.access_token,
      token_type: data.token_type,
      expires_in: data.expires_in,
      scope: data.scope,
      expiresAt: Date.now() + (data.expires_in * 1000) - 60000, // -1 minute de marge
    };

    return this.accessToken.access_token;
  }

  /**
   * Recherche des offres d'emploi
   * 
   * @param params Paramètres de recherche
   * @returns Liste des offres d'emploi
   */
  async rechercherOffres(params: {
    motsCles?: string;
    codeROME?: string;
    commune?: string;
    distance?: number; // en km
    typeContrat?: string; // CDI, CDD, MIS, SAI, etc.
    experience?: '1' | '2' | '3'; // 1=Débutant, 2=Expérimenté, 3=Cadre
    qualification?: '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9';
    tempsPlein?: boolean;
    range?: string; // Format: "0-149" pour pagination
  }): Promise<{ offres: OffreEmploi[]; total: number }> {
    if (!this.isConfigured()) {
      throw new Error('API France Travail non configurée');
    }

    const token = await this.getAccessToken();

    // Construction des paramètres de requête
    const queryParams = new URLSearchParams();
    if (params.motsCles) queryParams.append('motsCles', params.motsCles);
    if (params.codeROME) queryParams.append('codeROME', params.codeROME);
    if (params.commune) queryParams.append('commune', params.commune);
    if (params.distance) queryParams.append('distance', params.distance.toString());
    if (params.typeContrat) queryParams.append('typeContrat', params.typeContrat);
    if (params.experience) queryParams.append('experience', params.experience);
    if (params.qualification) queryParams.append('qualification', params.qualification);
    if (params.tempsPlein !== undefined) queryParams.append('tempsPlein', params.tempsPlein.toString());

    const url = `${this.config.apiBaseUrl}/offresdemploi/v2/offres/search?${queryParams.toString()}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Range': params.range || '0-149', // Par défaut, 150 résultats
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Erreur recherche offres: ${response.status} - ${error}`);
    }

    const data = await response.json();
    
    return {
      offres: data.resultats || [],
      total: parseInt(response.headers.get('Content-Range')?.split('/')[1] || '0'),
    };
  }

  /**
   * Récupère les détails d'une offre d'emploi
   */
  async getOffreDetails(offreId: string): Promise<OffreEmploi> {
    if (!this.isConfigured()) {
      throw new Error('API France Travail non configurée');
    }

    const token = await this.getAccessToken();
    const url = `${this.config.apiBaseUrl}/offresdemploi/v2/offres/${offreId}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Erreur récupération offre: ${response.status} - ${error}`);
    }

    return await response.json();
  }

  /**
   * Récupère les informations d'un métier via le référentiel ROME 4.0
   */
  async getMetierROME(codeROME: string): Promise<ReferentielRome> {
    if (!this.isConfigured()) {
      throw new Error('API France Travail non configurée');
    }

    const token = await this.getAccessToken();
    const url = `${this.config.apiBaseUrl}/rome/v1/metier/${codeROME}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Erreur récupération métier ROME: ${response.status} - ${error}`);
    }

    return await response.json();
  }

  /**
   * Recherche de métiers dans le référentiel ROME par mots-clés
   */
  async rechercherMetiersROME(motsCles: string): Promise<ReferentielRome[]> {
    if (!this.isConfigured()) {
      throw new Error('API France Travail non configurée');
    }

    const token = await this.getAccessToken();
    const url = `${this.config.apiBaseUrl}/rome/v1/metier/search?motsCles=${encodeURIComponent(motsCles)}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Erreur recherche métiers ROME: ${response.status} - ${error}`);
    }

    const data = await response.json();
    return data.resultats || [];
  }

  /**
   * Enrichit les recommandations de métiers avec des données du marché du travail
   */
  async enrichirRecommandations(codeROME: string, commune?: string): Promise<{
    metier: ReferentielRome;
    offresDisponibles: number;
    offresExemples: OffreEmploi[];
  }> {
    if (!this.isConfigured()) {
      throw new Error('API France Travail non configurée');
    }

    // Récupérer les infos du métier
    const metier = await this.getMetierROME(codeROME);

    // Rechercher les offres correspondantes
    const { offres, total } = await this.rechercherOffres({
      codeROME,
      commune,
      range: '0-9', // Seulement 10 exemples
    });

    return {
      metier,
      offresDisponibles: total,
      offresExemples: offres,
    };
  }
}

// Instance singleton
export const franceTravailAPI = new FranceTravailAPI();

// Types exportés
export type { OffreEmploi, ReferentielRome };
