# API France Travail - Notes d'intégration

## Informations générales

- **Base URL**: `https://api.francetravail.io/partenaire/offresdemploi`
- **Authentification**: OAuth 2.0 (Client Credentials Grant)
- **Royaume**: `/partenaire`
- **Scopes requis**: `o2dsoffre`, `api_offresdemploiv2`

## APIs disponibles

### 1. API Offres d'emploi
- Accès aux offres d'emploi disponibles sur francetravail.fr
- Recherche et filtrage d'offres
- Consultation des détails d'une offre

### 2. API ROME 4.0
- **ROME 4.0 - Métiers**: Référentiel des métiers
- **ROME 4.0 - Compétences**: Référentiel des compétences
- **ROME 4.0 - Contextes de travail**: Contextes professionnels
- **ROME 4.0 - Fiches métiers**: Fiches détaillées par métier

### 3. API Marché du travail
- Informations sur le marché de l'emploi
- Statistiques et tendances

## Processus d'intégration

1. **Créer un compte** sur francetravail.io
2. **Déclarer une application** dans l'espace développeur
3. **Souscrire aux API** nécessaires pour obtenir:
   - Client ID
   - Client Secret
4. **Implémenter OAuth 2.0** (Client Credentials Grant)
5. **Requêter les API** avec l'access token

## Quotas
- Quota par défaut: 4 appels/seconde par application
- En cas de dépassement: HTTP 429 avec header `Retry-After`
- Possibilité de demander une augmentation si justifié

## Cas d'usage pour BilanCompetence.AI

1. **Recommandations de métiers enrichies**
   - Utiliser ROME 4.0 pour mapper les compétences identifiées aux métiers
   - Obtenir des fiches métiers détaillées

2. **Offres d'emploi en temps réel**
   - Rechercher des offres correspondant au profil du bénéficiaire
   - Afficher les opportunités concrètes sur le marché

3. **Analyse du marché**
   - Évaluer la demande pour les métiers recommandés
   - Identifier les compétences les plus recherchées

## Prochaines étapes

1. Créer un compte sur francetravail.io
2. Déclarer l'application BilanCompetence.AI
3. Souscrire aux API:
   - Offres d'emploi
   - ROME 4.0 - Métiers
   - ROME 4.0 - Compétences
   - Marché du travail
4. Implémenter l'authentification OAuth 2.0
5. Créer les endpoints backend pour interroger les API
6. Intégrer les données dans les recommandations IA
