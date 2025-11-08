# Changelog

Toutes les modifications notables de ce projet seront documentées dans ce fichier.

Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/),
et ce projet adhère au [Semantic Versioning](https://semver.org/lang/fr/).

## [1.0.0] - 2025-11-08

### 🎉 Version Initiale - Production Ready

Première version stable de BilanCompetence.AI, plateforme SaaS complète pour la digitalisation des bilans de compétences avec intelligence artificielle.

### ✨ Fonctionnalités Ajoutées

#### Gestion des Bilans de Compétences
- Système complet de gestion des bilans selon les 3 phases réglementaires (préliminaire, investigation, conclusion)
- Suivi de progression en temps réel avec pourcentages et heures réalisées
- Workflow structuré conforme aux exigences Qualiopi
- Gestion des compétences identifiées avec validation consultant
- Historique des expériences professionnelles

#### Intelligence Artificielle (Google Gemini)
- Analyse automatique des compétences des bénéficiaires
- Recommandations personnalisées de métiers avec scoring de compatibilité
- Suggestions de formations adaptées pour combler les écarts
- Identification des compétences transférables
- Génération de synthèses en Markdown

#### Système Multi-Rôles
- 3 types d'utilisateurs : bénéficiaires, consultants, administrateurs
- Interfaces dédiées par rôle avec permissions granulaires
- Middleware d'autorisation (protectedProcedure, consultantProcedure, adminProcedure)
- Gestion des profils utilisateurs avec photos

#### Messagerie Temps Réel
- Chat instantané basé sur Socket.io
- Indicateurs de présence en ligne
- Notifications de frappe en cours
- Historique complet des conversations
- Marquage des messages comme lus

#### Génération de Documents
- Génération automatique de PDF de synthèse
- Plans d'action personnalisés
- Fiches métiers détaillées
- Rapports de phase conformes Qualiopi
- Stockage sécurisé sur Amazon S3

#### Dashboard Administrateur
- KPIs en temps réel (bilans, consultants, bénéficiaires, taux de réussite)
- Graphiques Chart.js (répartition par statut, évolution temporelle)
- Exports Excel (bilans, utilisateurs, statistiques, logs)
- Gestion des utilisateurs (modification de rôle, désactivation)
- Logs d'activité pour audit et conformité

#### Notifications
- Système de notifications in-app
- Notifications email via Resend API
- Notifications pour nouveaux messages, séances, documents

#### Planification de Séances
- Gestion des rendez-vous consultant-bénéficiaire
- Types de séances (entretien préliminaire, investigation, conclusion, suivi)
- Statuts (planifiée, confirmée, réalisée, annulée)
- Notes et comptes-rendus

### 🔒 Sécurité

#### Rate Limiting
- 6 limiteurs configurés (API générale, auth, IA, upload, PDF, export)
- Headers standards (RateLimit-Limit, RateLimit-Remaining, RateLimit-Reset)
- Protection contre les abus et attaques par force brute

#### Security Headers
- Helmet.js configuré avec CSP, HSTS, X-Frame-Options
- Permissions-Policy pour désactiver APIs sensibles
- Cache-Control pour routes API
- Configuration différente dev/production

#### Authentification
- OAuth Manus avec JWT sécurisé
- Cookies HTTP-only pour les sessions
- Expiration automatique des sessions
- Protection CSRF

### 📚 Documentation

- README.md complet avec guide de démarrage
- USER_GUIDE.md (80 pages) pour les utilisateurs finaux
- ENV_SETUP.md pour la configuration des variables d'environnement
- PRE_DEPLOYMENT_CHECKLIST.md avec 40+ points de vérification
- ARCHITECTURE_DIAGRAMS.md avec 10 diagrammes Mermaid
- RGAA_ACCESSIBILITY_CHECKLIST.md (98 critères, 65% conforme)
- RATE_LIMITING_GUIDE.md pour la politique de rate limiting
- DATABASE_BACKUP_STRATEGY.md pour les sauvegardes
- SECURITY_HEADERS_GUIDE.md pour la configuration de sécurité
- DEPLOYMENT_READINESS_REPORT.md avec rapport complet

### 🏗️ Architecture Technique

#### Stack
- **Frontend** : React 19, TypeScript, Tailwind CSS 4, Vite 7
- **Backend** : Express 4, tRPC 11, Node.js 22
- **Base de données** : MySQL 8 / TiDB
- **Temps réel** : Socket.io 4
- **Authentification** : Manus OAuth
- **Stockage** : Amazon S3
- **IA** : Google Gemini API
- **Email** : Resend API
- **ORM** : Drizzle ORM

#### Base de Données
- 12 tables interconnectées
- Schéma complet avec relations many-to-many
- Migrations automatiques avec Drizzle
- Script de seed pour données de démonstration

#### Communication
- tRPC pour communication type-safe frontend-backend
- Validation des entrées avec Zod
- Superjson pour sérialisation avancée (Date, Map, Set)
- Procédures organisées par domaine fonctionnel

### 🛠️ Scripts Utilitaires

- `seed-demo.ts` : Génération de données de démonstration
- `scripts/backup-database.sh` : Backup manuel de la base de données
- `pre_deployment_check.py` : Vérification automatique pré-déploiement

### 📦 Dépendances Principales

#### Frontend
- react@19.0.0
- @tanstack/react-query@5.62.11
- @trpc/client@11.0.0-rc.698
- tailwindcss@4.1.0
- socket.io-client@4.8.1
- chart.js@4.4.7
- lucide-react@0.469.0

#### Backend
- express@4.21.2
- @trpc/server@11.0.0-rc.698
- drizzle-orm@0.38.3
- socket.io@4.8.1
- helmet@8.1.0
- express-rate-limit@7.5.0
- zod@4.1.12

### 🧪 Tests

- Script de vérification automatique (53 points)
- Tests TypeScript (0 erreur)
- Validation du schéma de base de données
- Vérification de la structure du projet

### 🌐 Intégrations

- **Google Gemini** : Analyse IA et recommandations
- **Resend** : Notifications email
- **Amazon S3** : Stockage de fichiers
- **Manus OAuth** : Authentification
- **France Travail API** : Prêt à l'emploi (credentials optionnels)

### 📊 Conformité

- **Qualiopi** : 3 phases réglementaires respectées
- **RGPD** : Gestion des données personnelles
- **RGAA 4.1** : 65% conforme niveau AA (plan d'action fourni)

### 🚀 Déploiement

- Configuration automatique des variables d'environnement système
- Guide de déploiement complet
- Checklist pré-déploiement
- Plan de rollback d'urgence
- Stratégie de backup documentée

### 📈 Performance

- Images optimisées
- Lazy loading des composants
- Cache des requêtes tRPC
- Pagination pour les longues listes
- Compression gzip des backups

---

## [0.1.0] - 2025-11-01

### Ajouté
- Configuration initiale du projet
- Structure de base React + Express
- Configuration tRPC
- Schéma de base de données initial

---

## Légende des Types de Changements

- **Ajouté** : Nouvelles fonctionnalités
- **Modifié** : Changements dans les fonctionnalités existantes
- **Déprécié** : Fonctionnalités qui seront supprimées dans les prochaines versions
- **Supprimé** : Fonctionnalités supprimées
- **Corrigé** : Corrections de bugs
- **Sécurité** : Corrections de vulnérabilités de sécurité
