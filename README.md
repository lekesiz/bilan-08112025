# BilanCompetence.AI

**Plateforme SaaS de digitalisation des bilans de compétences avec intelligence artificielle**

BilanCompetence.AI est une solution complète qui transforme la gestion des bilans de compétences en combinant une interface moderne, une architecture robuste et l'intelligence artificielle de Google Gemini pour fournir des recommandations personnalisées de métiers et formations.

---

## 📋 Table des matières

- [Fonctionnalités principales](#fonctionnalités-principales)
- [Architecture technique](#architecture-technique)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration](#configuration)
- [Utilisation](#utilisation)
- [Structure du projet](#structure-du-projet)
- [API et intégrations](#api-et-intégrations)
- [Déploiement](#déploiement)
- [Contribution](#contribution)

---

## 🚀 Fonctionnalités principales

### Gestion des bilans de compétences

La plateforme permet de gérer l'intégralité du processus de bilan de compétences selon les trois phases réglementaires : **préliminaire**, **investigation** et **conclusion**. Chaque bilan est suivi en temps réel avec un workflow structuré qui assure la conformité aux exigences Qualiopi.

### Intelligence artificielle avec Google Gemini

L'intégration de l'API Google Gemini permet d'analyser automatiquement les compétences des bénéficiaires et de générer des recommandations personnalisées. Le système identifie les compétences transférables, propose des métiers compatibles avec scoring de probabilité de réussite, et suggère des formations adaptées pour combler les écarts identifiés.

### Système multi-rôles

Trois types d'utilisateurs coexistent sur la plateforme avec des interfaces dédiées. Les **bénéficiaires** suivent leur progression et accèdent aux outils d'auto-évaluation. Les **consultants** gèrent leurs bilans en cours et communiquent avec leurs bénéficiaires. Les **administrateurs** supervisent l'ensemble de la plateforme avec des tableaux de bord statistiques et des outils de conformité.

### Messagerie temps réel

Un système de messagerie instantanée basé sur Socket.io permet aux consultants et bénéficiaires d'échanger en temps réel. Les indicateurs de présence en ligne, les notifications de frappe et l'historique complet des conversations facilitent la communication tout au long du processus.

### Génération automatique de documents

Le système génère automatiquement des documents de synthèse professionnels au format PDF, des plans d'action personnalisés et des fiches métiers détaillées. Tous les documents sont conformes aux exigences Qualiopi et stockés de manière sécurisée sur Amazon S3.

### Intégration API France Travail

La plateforme est prête à s'intégrer avec l'API France Travail pour enrichir les recommandations avec des offres d'emploi réelles et accéder au référentiel ROME 4.0. Cette fonctionnalité nécessite l'obtention de credentials OAuth 2.0 auprès de France Travail.

---

## 🏗️ Architecture technique

### Stack technologique

Le projet utilise une architecture full-stack moderne basée sur **React 19** avec **TypeScript** pour le frontend, **Express 4** avec **tRPC 11** pour le backend, et **MySQL/TiDB** comme base de données. L'authentification est gérée par **Manus OAuth**, et le stockage des fichiers est assuré par **Amazon S3**.

### Base de données

Le schéma de base de données comprend **12 tables** interconnectées qui couvrent tous les aspects du système. Les tables principales incluent `users` (utilisateurs), `bilans` (bilans de compétences), `competences` (compétences identifiées), `evaluations` (évaluations), `seances` (rendez-vous), `messages` (messagerie), `documents` (documents générés), `recommendations` (recommandations IA), `activity_logs` (logs d'activité), et plusieurs tables de liaison pour les relations many-to-many.

### Communication frontend-backend

L'ensemble de la communication entre le frontend et le backend passe par **tRPC**, ce qui garantit une sécurité de type end-to-end sans nécessiter de génération manuelle de contrats d'API. Les procédures tRPC sont organisées par domaine fonctionnel (bilans, messages, documents, etc.) et utilisent **Zod** pour la validation des entrées.

### Temps réel avec Socket.io

Le serveur Socket.io est intégré directement dans l'application Express et partage le même système d'authentification. Les événements temps réel incluent l'envoi et la réception de messages, les indicateurs de frappe, les notifications de lecture et la gestion de la présence en ligne.

---

## 📦 Prérequis

Avant de commencer, assurez-vous d'avoir installé les outils suivants sur votre machine :

- **Node.js** version 22.13.0 ou supérieure
- **pnpm** (gestionnaire de paquets)
- **MySQL** version 8.0 ou supérieure (ou accès à une base de données TiDB)
- **Git** pour le clonage du dépôt

---

## 🔧 Installation

### 1. Cloner le dépôt

```bash
git clone <repository-url>
cd bilancompetence-ai
```

### 2. Installer les dépendances

```bash
pnpm install
```

### 3. Configurer la base de données

Créez une base de données MySQL et notez les informations de connexion. Le schéma sera automatiquement créé lors de la première exécution.

---

## ⚙️ Configuration

### Variables d'environnement

Le projet nécessite plusieurs variables d'environnement pour fonctionner correctement. Les variables système sont automatiquement injectées par la plateforme Manus, mais certaines doivent être configurées manuellement.

#### Variables système (automatiques)

Ces variables sont automatiquement fournies par la plateforme Manus et ne nécessitent aucune configuration manuelle :

- `DATABASE_URL` : Chaîne de connexion MySQL/TiDB
- `JWT_SECRET` : Secret pour la signature des cookies de session
- `VITE_APP_ID` : Identifiant de l'application Manus OAuth
- `OAUTH_SERVER_URL` : URL du serveur OAuth Manus (backend)
- `VITE_OAUTH_PORTAL_URL` : URL du portail de connexion Manus (frontend)
- `OWNER_OPEN_ID`, `OWNER_NAME` : Informations du propriétaire
- `VITE_APP_TITLE` : Titre par défaut de l'application
- `VITE_APP_LOGO` : Logo de l'application (favicon)
- `BUILT_IN_FORGE_API_URL`, `BUILT_IN_FORGE_API_KEY` : APIs intégrées Manus (backend)
- `VITE_FRONTEND_FORGE_API_KEY`, `VITE_FRONTEND_FORGE_API_URL` : APIs intégrées Manus (frontend)

#### Variables à configurer

##### Google Gemini API (OBLIGATOIRE)

La clé API Google Gemini est **déjà configurée** dans le projet avec la valeur `AIzaSyB315p0xmgLbksBzqJr_OMNsyruCTgepEA`. Cette clé permet d'utiliser toutes les fonctionnalités d'analyse IA sans configuration supplémentaire.

Si vous souhaitez utiliser votre propre clé API Gemini, ajoutez la variable suivante via l'interface de gestion des secrets :

- `GEMINI_API_KEY` : Votre clé API Google Gemini (optionnel, une clé est déjà configurée)

##### API France Travail (OPTIONNEL)

Pour activer l'intégration avec l'API France Travail et enrichir les recommandations avec des offres d'emploi réelles, vous devez créer un compte développeur sur [francetravail.io](https://francetravail.io) et obtenir vos credentials OAuth 2.0.

Consultez le fichier `FRANCE_TRAVAIL_SETUP.md` pour un guide complet d'activation, puis ajoutez les variables suivantes :

- `FRANCE_TRAVAIL_CLIENT_ID` : Identifiant client OAuth 2.0
- `FRANCE_TRAVAIL_CLIENT_SECRET` : Secret client OAuth 2.0

---

## 🚀 Utilisation

### Démarrer le serveur de développement

```bash
pnpm dev
```

Le serveur démarre sur `http://localhost:3000`. L'application est accessible via le navigateur et se recharge automatiquement à chaque modification du code.

### Pousser le schéma de base de données

Lors de la première exécution ou après modification du schéma dans `drizzle/schema.ts`, exécutez :

```bash
pnpm db:push
```

Cette commande génère les migrations et les applique automatiquement à la base de données.

### Générer des données de démonstration

Pour tester la plateforme avec des données fictives réalistes, exécutez le script de seed :

```bash
pnpm exec tsx seed-demo.ts
```

Ce script génère :
- **5 consultants** avec des profils variés
- **10 bénéficiaires** inscrits
- **10 bilans** à différentes phases (préliminaire, investigation, conclusion)
- **25 compétences** identifiées
- **15 évaluations** de compétences
- **10 recommandations** de métiers générées par l'IA
- **10 séances** planifiées
- **20 messages** échangés entre consultants et bénéficiaires
- **5 documents** de synthèse
- **20 logs d'activité** pour la traçabilité

### Compiler pour la production

```bash
pnpm build
```

Les fichiers compilés sont générés dans le dossier `dist/` et sont prêts pour le déploiement.

---

## 📁 Structure du projet

```
bilancompetence-ai/
├── client/                    # Application frontend React
│   ├── public/               # Fichiers statiques (images, favicon)
│   └── src/
│       ├── components/       # Composants réutilisables (UI, ChatBox, UserAvatar, etc.)
│       ├── pages/            # Pages de l'application (dashboards, détails, etc.)
│       ├── hooks/            # Hooks personnalisés (useSocket, useAuth)
│       ├── lib/              # Utilitaires et configuration (trpc, utils)
│       ├── contexts/         # Contextes React (ThemeContext)
│       ├── App.tsx           # Configuration des routes
│       ├── main.tsx          # Point d'entrée de l'application
│       └── index.css         # Styles globaux et thème
│
├── server/                    # Application backend Express + tRPC
│   ├── _core/                # Infrastructure (OAuth, context, LLM, etc.)
│   ├── routers.ts            # Définition des procédures tRPC
│   ├── db.ts                 # Fonctions d'accès à la base de données
│   ├── gemini.ts             # Intégration Google Gemini
│   ├── socket.ts             # Configuration Socket.io
│   ├── pdfGenerator.ts       # Génération de PDF
│   ├── excelExporter.ts      # Génération d'exports Excel
│   ├── activityLogger.ts     # Système de logs d'activité
│   ├── franceTravailApi.ts   # Intégration API France Travail
│   └── photoUpload.ts        # Upload de photos de profil
│
├── drizzle/                   # Schéma et migrations de base de données
│   └── schema.ts             # Définition des tables (12 tables)
│
├── storage/                   # Helpers pour Amazon S3
├── shared/                    # Constantes et types partagés
├── seed-demo.ts              # Script de génération de données de test
├── FRANCE_TRAVAIL_SETUP.md   # Guide d'activation API France Travail
└── README.md                 # Ce fichier
```

---

## 🔌 API et intégrations

### Google Gemini API

L'API Google Gemini est utilisée pour toutes les fonctionnalités d'intelligence artificielle de la plateforme. Le module `server/gemini.ts` expose plusieurs fonctions principales :

**Analyse de compétences** : La fonction `analyserCompetences()` prend en entrée un texte libre (CV, description d'expériences) et retourne une liste structurée de compétences identifiées avec leur niveau et catégorie.

**Recommandations de métiers** : La fonction `recommanderMetiers()` analyse les compétences d'un bénéficiaire et génère une liste de métiers compatibles avec un score de probabilité de réussite pour chacun.

**Suggestions de formations** : La fonction `suggererFormations()` identifie les écarts de compétences pour un métier cible et propose des formations adaptées pour les combler.

**Génération de synthèses** : La fonction `genererSynthese()` crée un document de synthèse complet au format Markdown à partir de toutes les données d'un bilan.

### API France Travail

L'intégration avec l'API France Travail permet d'enrichir les recommandations avec des données du marché du travail. Le module `server/franceTravailApi.ts` implémente l'authentification OAuth 2.0 et expose trois endpoints principaux :

**Recherche d'offres d'emploi** : Recherche des offres correspondant à un métier ou des compétences spécifiques dans une zone géographique donnée.

**Accès au référentiel ROME** : Consultation du référentiel ROME 4.0 pour obtenir des informations détaillées sur les métiers et leurs compétences associées.

**Enrichissement des recommandations** : Combinaison des recommandations IA avec les données réelles du marché pour une pertinence maximale.

Consultez le fichier `FRANCE_TRAVAIL_SETUP.md` pour activer cette fonctionnalité.

### Amazon S3

Tous les fichiers (photos de profil, documents PDF générés) sont stockés sur Amazon S3 via le module `storage/`. Les credentials S3 sont automatiquement injectés par la plateforme Manus. Les helpers `storagePut()` et `storageGet()` permettent respectivement d'uploader des fichiers et de générer des URLs présignées pour l'accès.

---

## 🌐 Déploiement

### Déploiement sur Manus

Le projet est conçu pour être déployé sur la plateforme Manus. Pour déployer votre application :

1. **Créer un checkpoint** : Sauvegardez l'état actuel de votre projet via l'interface de développement
2. **Cliquer sur "Publish"** : Utilisez le bouton Publish dans l'interface de gestion pour déployer
3. **Configurer le domaine** : Personnalisez votre domaine dans Settings → Domains

La plateforme gère automatiquement le build, le déploiement et la configuration de l'infrastructure.

### Variables d'environnement en production

Toutes les variables système sont automatiquement configurées en production. Assurez-vous d'avoir ajouté vos variables personnalisées (GEMINI_API_KEY si vous utilisez votre propre clé, et les credentials France Travail si activés) via l'interface Settings → Secrets avant le déploiement.

---

## 🤝 Contribution

### Ajouter de nouvelles fonctionnalités

Pour ajouter une nouvelle fonctionnalité, suivez ce workflow :

1. **Mettre à jour le schéma** : Si nécessaire, modifiez `drizzle/schema.ts` et exécutez `pnpm db:push`
2. **Créer les helpers de base de données** : Ajoutez les fonctions d'accès aux données dans `server/db.ts`
3. **Définir les procédures tRPC** : Créez les endpoints dans `server/routers.ts`
4. **Développer l'interface** : Créez les composants et pages dans `client/src/`
5. **Tester** : Vérifiez le fonctionnement complet de la fonctionnalité
6. **Mettre à jour le todo.md** : Marquez les tâches complétées

### Logs d'activité

Pour tracer une action importante, utilisez la fonction `logActivity()` du module `server/activityLogger.ts`. Exemple :

```typescript
await logActivity({
  userId: ctx.user.id,
  userRole: ctx.user.role,
  action: ActivityActions.BILAN_CREATED,
  entity: ActivityEntities.BILAN,
  entityId: bilanId,
  details: JSON.stringify({ titre: input.titre }),
});
```

### Conventions de code

Le projet utilise **TypeScript** avec des règles strictes. Tous les composants React doivent être typés, et toutes les procédures tRPC doivent valider leurs entrées avec **Zod**. Les noms de fichiers utilisent le PascalCase pour les composants React et le camelCase pour les utilitaires.

---

## 📄 Licence

Ce projet a été développé pour la digitalisation des bilans de compétences avec l'API Google Gemini.

**Auteur** : Manus AI  
**Date de création** : Novembre 2025

---

## 📞 Support

Pour toute question ou problème :

1. Consultez la documentation technique dans les fichiers du projet
2. Vérifiez le fichier `todo.md` pour l'état d'avancement des fonctionnalités
3. Consultez `FRANCE_TRAVAIL_SETUP.md` pour l'intégration API France Travail
4. Contactez l'équipe de support Manus via [help.manus.im](https://help.manus.im)


---

## 🔒 Sécurité et Performance

### Rate Limiting

La plateforme implémente un système de rate limiting complet pour protéger contre les abus. Six limiteurs différents sont configurés selon les types d'opérations (API générale, authentification, analyses IA, uploads, génération de documents, exports). Chaque limiteur retourne des headers standards (`RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`) pour informer les clients.

Documentation complète : `RATE_LIMITING_GUIDE.md`

### Security Headers

Tous les headers de sécurité HTTP sont configurés via Helmet.js pour protéger contre les vulnérabilités web courantes. La configuration inclut Content-Security-Policy, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy et Permissions-Policy. Des configurations différentes sont appliquées en développement et en production.

Documentation complète : `SECURITY_HEADERS_GUIDE.md`

### Stratégie de Backup

Une stratégie de sauvegarde complète est documentée avec des sauvegardes quotidiennes, hebdomadaires et mensuelles. Le script de backup manuel permet d'effectuer des sauvegardes à la demande avec compression, checksum et upload vers S3. La procédure de restauration est entièrement documentée avec des tests réguliers recommandés.

Documentation complète : `DATABASE_BACKUP_STRATEGY.md`

### Accessibilité (RGAA)

La plateforme vise une conformité RGAA 4.1 niveau AA avec un taux actuel de 65%. Une checklist détaillée de 98 critères identifie les points conformes, partiels et non conformes. Un plan d'action prioritaire est fourni pour atteindre une conformité complète.

Documentation complète : `RGAA_ACCESSIBILITY_CHECKLIST.md`

---

## 📐 Documentation Technique

### Diagrammes d'Architecture

Des diagrammes Mermaid complets illustrent l'architecture du système, incluant le flux de données, le schéma de base de données, l'authentification, la messagerie temps réel, l'analyse IA, la génération de documents, le cycle de vie des bilans, les rôles et permissions, et l'architecture de déploiement.

Documentation complète : `ARCHITECTURE_DIAGRAMS.md`

