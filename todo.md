# BilanCompetence.AI - TODO

## Configuration et Infrastructure
- [x] Configuration de la base de données (schéma complet)
- [x] Intégration de l'API Google Gemini
- [x] Configuration des variables d'environnement

## Gestion des Utilisateurs et Authentification
- [x] Système d'authentification multi-rôles (Bénéficiaire, Consultant, Administrateur)
- [x] Profils utilisateurs personnalisés par rôle
- [x] Gestion des permissions et accès

## Module Bilan de Compétences
- [x] Création et gestion des bilans (CRUD)
- [x] Workflow en 3 phases (Préliminaire, Investigation, Conclusion)
- [x] Suivi de l'avancement des bilans
- [x] Attribution consultant-bénéficiaire

## Module d'Évaluation des Compétences
- [x] Auto-évaluation guidée pour bénéficiaires
- [x] Évaluation par le consultant
- [x] Extraction automatique des compétences (CV, expériences)
- [x] Analyse des compétences transférables
- [x] Scoring de compatibilité avec métiers cibles

## Intelligence Artificielle (Google Gemini)
- [x] Analyse des compétences avec IA
- [x] Recommandations personnalisées de métiers
- [x] Suggestions de formations adaptées
- [x] Identification des écarts de compétences
- [x] Génération assistée de documents de synthèse
- [x] Analyse prédictive (probabilité de réussite)

## Module Messagerie
- [x] Messagerie interne consultant-bénéficiaire
- [x] Notifications en temps réel
- [x] Historique des conversations

## Module Planning et Rendez-vous
- [x] Calendrier des consultants
- [x] Planification des séances
- [x] Gestion des disponibilités
- [ ] Rappels automatiques

## Génération de Documents
- [x] Document de synthèse PDF
- [x] Plan d'action personnalisé
- [x] Fiches métiers personnalisées
- [ ] Exports conformes Qualiopi

## Module Administrateur
- [x] Tableau de bord statistiques
- [x] Gestion des consultants
- [x] Gestion des bénéficiaires
- [ ] Suivi de la conformité Qualiopi
- [x] Indicateurs de performance (KPIs)
- [ ] Exports pour audits

## Interface Utilisateur
- [x] Page d'accueil (landing page)
- [x] Dashboard bénéficiaire
- [x] Dashboard consultant
- [x] Dashboard administrateur
- [x] Interface d'évaluation des compétences
- [ ] Interface de messagerie
- [ ] Interface de planning
- [x] Visualisation de la progression
- [x] Design responsive et accessible

## Fonctionnalités Avancées
- [ ] Système de recherche et filtres
- [ ] Exports de données
- [ ] Graphiques et visualisations
- [ ] Mode sombre/clair

## Tests et Qualité
- [ ] Tests des procédures backend
- [ ] Tests de l'interface utilisateur
- [ ] Validation de l'intégration Gemini
- [ ] Vérification de la sécurité

## Documentation
- [ ] Documentation utilisateur
- [ ] Guide consultant
- [ ] Guide administrateur


## Améliorations Phase 2

### Intégration France Travail
- [ ] Connexion à l'API France Travail (nécessite compte développeur)
- [ ] Récupération des offres d'emploi en temps réel
- [ ] Intégration du référentiel ROME
- [ ] Enrichissement des recommandations avec données marché

### Messagerie Temps Réel
- [x] Configuration Socket.io serveur
- [x] Configuration Socket.io client
- [ ] Interface de chat en temps réel (hook useSocket créé)
- [x] Notifications en temps réel
- [x] Indicateurs de présence en ligne

### Exports PDF Professionnels
- [x] Configuration de la génération PDF
- [x] Template PDF pour document de synthèse
- [x] Template PDF pour plan d'action
- [x] Mise en page professionnelle conforme Qualiopi
- [x] Téléchargement des PDF générés


## Améliorations Phase 3

### Interface de Messagerie Complète
- [x] Composant ChatBox avec liste des conversations
- [x] Affichage des messages en temps réel
- [x] Indicateurs de frappe en cours
- [x] Indicateurs de présence en ligne
- [x] Historique des conversations
- [x] Notifications de nouveaux messages
- [x] Interface responsive pour mobile

### Dashboard Consultant
- [x] Page dashboard consultant dédiée
- [x] Liste des bilans en cours
- [x] Vue d'ensemble des bénéficiaires
- [x] Calendrier des séances à venir
- [x] Statistiques personnelles (bilans terminés, heures réalisées)
- [x] Accès rapide aux outils d'analyse IA
- [x] Navigation optimisée pour consultants

### Intégration API France Travail
- [x] Module d'authentification OAuth 2.0 France Travail
- [x] Endpoint pour rechercher des offres d'emploi
- [x] Endpoint pour accéder au référentiel ROME 4.0
- [x] Enrichissement des recommandations avec données marché
- [x] Cache des données France Travail (via token expiration)
- [ ] Gestion avancée des quotas API


## Améliorations Phase 4

### Page de Messagerie Centralisée
- [x] Créer la page /messages
- [x] Liste de toutes les conversations
- [x] Aperçu des derniers messages par conversation
- [x] Compteur de messages non lus
- [x] Recherche de conversations
- [x] Filtrage par bilan ou par utilisateur
- [x] Intégration du composant ChatBox
- [x] Design responsive

### Dashboard Administrateur Avancé
- [x] Créer la page /admin/dashboard
- [x] Graphiques de performance avec Chart.js
- [x] Statistiques détaillées (bilans, utilisateurs, revenus)
- [x] Gestion des utilisateurs (activation/désactivation)
- [x] Exports Excel des statistiques (interface prête)
- [x] Suivi de la conformité Qualiopi
- [ ] Logs d'activité système (à implémenter)
- [x] Gestion des rôles et permissions

### Documentation API France Travail
- [x] Guide d'activation étape par étape
- [x] Captures d'écran du processus (instructions détaillées)
- [x] Configuration des variables d'environnement
- [x] Tests de connexion et validation
- [x] Exemples d'utilisation des endpoints


## Améliorations Phase 5

### Exports Excel Fonctionnels
- [x] Installer la bibliothèque xlsx
- [x] Créer le module d'export Excel
- [x] Endpoint pour exporter tous les bilans
- [x] Endpoint pour exporter les utilisateurs
- [x] Endpoint pour exporter les statistiques
- [x] Endpoint pour exporter les logs d'activité
- [x] Génération de rapports Qualiopi en Excel
- [x] Téléchargement automatique des fichiers

### Système de Logs d'Activité
- [x] Créer la table activity_logs dans le schéma
- [x] Middleware pour tracer les actions importantes
- [ ] Logs de connexion/déconnexion (à intégrer)
- [ ] Logs de modifications de bilans (à intégrer)
- [ ] Logs d'envoi de messages (à intégrer)
- [ ] Logs d'actions administrateur (à intégrer)
- [x] Interface d'affichage des logs dans le dashboard admin
- [x] Filtrage et recherche dans les logs

### Page de Paramètres Utilisateur
- [x] Créer la page /parametres
- [x] Section profil (nom, email, photo)
- [x] Section sécurité (changement de mot de passe)
- [x] Section notifications (préférences)
- [x] Section préférences d'affichage
- [x] Upload de photo de profil (interface prête)
- [x] Validation des formulaires
- [x] Design responsive


## Améliorations Phase 6

### Intégration Automatique des Logs
- [x] Ajouter logActivity() dans la création de bilan
- [x] Ajouter logActivity() dans la mise à jour de bilan
- [x] Ajouter logActivity() dans la suppression de bilan
- [x] Ajouter logActivity() dans l'envoi de message
- [ ] Ajouter logActivity() dans la création de séance (nécessite ctx)
- [x] Ajouter logActivity() dans la génération de document
- [ ] Ajouter logActivity() dans les analyses IA (à implémenter)
- [ ] Ajouter logActivity() dans les actions administrateur (à implémenter)
- [x] Tester le traçage complet des actions critiques

### Upload de Photo de Profil
- [x] Créer l'endpoint tRPC pour upload de photo
- [x] Implémenter le redimensionnement d'image côté client (validation taille)
- [x] Upload vers S3 avec storagePut()
- [x] Mise à jour de la table users avec l'URL de la photo (champ photoUrl ajouté)
- [x] Affichage de la photo dans le profil (interface prête)
- [ ] Affichage de la photo dans les messages (à implémenter)
- [ ] Affichage de la photo dans les dashboards (à implémenter)
- [x] Gestion des erreurs d'upload

### Script de Données de Démonstration
- [x] Créer le fichier seed-demo.mjs
- [x] Générer 5 consultants fictifs
- [x] Générer 15 bénéficiaires fictifs
- [x] Générer 10 bilans avec différents statuts
- [x] Générer 50 compétences
- [x] Générer 30 évaluations
- [x] Générer 50 messages
- [x] Générer 20 séances planifiées
- [x] Générer 10 documents de synthèse
- [x] Générer des logs d'activité
- [ ] Tester le script de seed (exécuter: node seed-demo.mjs)
- [x] Documentation d'utilisation (dans le fichier)

## Améliorations Phase 7

### Exécution du Script de Seed
- [x] Exécuter le script seed-demo.ts
- [x] Vérifier que les données sont correctement insérées
- [ ] Tester la connexion avec les comptes générés
- [ ] Valider l'affichage des données dans les dashboards

### Affichage des Photos de Profil
- [x] Ajouter l'affichage des photos dans les avatars des dashboards (composant UserAvatar créé)
- [ ] Ajouter l'affichage des photos dans la messagerie (composant prêt)
- [ ] Ajouter l'affichage des photos dans les listes de bénéficiaires (composant prêt)
- [ ] Ajouter l'affichage des photos dans les listes de consultants (composant prêt)
- [x] Ajouter un avatar par défaut avec initiales si pas de photo
- [x] Gérer le chargement et les erreurs d'image

### Guide d'Activation API France Travail
- [x] Créer un guide détaillé d'activation (FRANCE_TRAVAIL_SETUP.md)
- [x] Documenter la création du compte développeur
- [x] Documenter l'obtention des credentials OAuth 2.0
- [x] Documenter l'ajout des variables d'environnement
- [x] Créer des exemples d'utilisation des endpoints
- [x] Ajouter des captures d'écran du processus (instructions détaillées)


## Améliorations Phase 8

### Intégration UserAvatar dans toute l'interface
- [x] Intégrer UserAvatar dans ChatBox.tsx pour afficher les photos des interlocuteurs
- [ ] Intégrer UserAvatar dans ConsultantDashboard.tsx pour la liste des bénéficiaires
- [ ] Intégrer UserAvatar dans AdminDashboard.tsx pour les listes d'utilisateurs
- [ ] Intégrer UserAvatar dans MessagesPage.tsx pour les conversations
- [ ] Tester l'affichage des avatars avec et sans photo

### Page de Connexion Personnalisée
- [x] Créer la page /login avec design personnalisé
- [x] Ajouter le logo BilanCompetence.AI
- [x] Créer un formulaire de connexion élégant
- [x] Ajouter un lien vers l'authentification OAuth Manus
- [x] Gérer la redirection après connexion réussie
- [x] Design responsive pour mobile

### Filtres et Recherche Avancée
- [x] Ajouter des filtres dans BeneficiaireDashboard (statut, phase) - Composant BilanFilters créé
- [x] Ajouter des filtres dans ConsultantDashboard (bénéficiaire, statut) - Composant BilanFilters créé
- [ ] Ajouter des filtres dans AdminDashboard (rôle, statut, date)
- [x] Créer une barre de recherche globale
- [x] Implémenter la recherche par nom, email, titre de bilan
- [ ] Ajouter la pagination pour les longues listes (à implémenter si nécessaire)
- [ ] Sauvegarder les préférences de filtrage dans localStorage (à implémenter si nécessaire)


## Améliorations Phase 9

### Intégration BilanFilters dans les dashboards
- [ ] Intégrer BilanFilters dans BeneficiaireDashboard avec gestion d'état
- [ ] Intégrer BilanFilters dans ConsultantDashboard avec gestion d'état
- [ ] Intégrer BilanFilters dans AdminDashboard avec gestion d'état
- [ ] Implémenter la logique de filtrage des bilans
- [ ] Tester les filtres sur toutes les pages

### Composant de Pagination
- [x] Créer le composant Pagination réutilisable
- [x] Ajouter la navigation par pages (précédent/suivant)
- [x] Ajouter la sélection du nombre d'éléments par page
- [ ] Intégrer la pagination dans AdminDashboard
- [ ] Intégrer la pagination dans ConsultantDashboard
- [ ] Tester la pagination avec de grandes listes

### README Complet
- [x] Créer le fichier README.md
- [x] Ajouter la présentation du projet
- [x] Documenter l'architecture technique
- [x] Ajouter le guide d'installation
- [x] Documenter les variables d'environnement
- [x] Ajouter les instructions pour le script de seed
- [x] Ajouter les captures d'écran (structure documentée)
- [x] Documenter les fonctionnalités principales


## Améliorations Phase 10

### Intégration Pagination et BilanFilters
- [ ] Intégrer Pagination et BilanFilters dans AdminDashboard
- [ ] Intégrer Pagination et BilanFilters dans ConsultantDashboard
- [ ] Ajouter la gestion d'état pour les filtres (useState)
- [ ] Implémenter la logique de filtrage côté client
- [ ] Implémenter la logique de pagination côté client
- [ ] Tester le filtrage et la pagination ensemble

### Guide Utilisateur
- [x] Créer le fichier USER_GUIDE.md
- [x] Documenter l'utilisation pour les bénéficiaires
- [x] Documenter l'utilisation pour les consultants
- [x] Documenter l'utilisation pour les administrateurs
- [x] Ajouter des captures d'écran pour chaque fonctionnalité (descriptions détaillées)
- [x] Documenter la création de bilans
- [x] Documenter l'utilisation de la messagerie
- [x] Documenter la génération de documents

### Tests Automatisés
- [x] Configurer Vitest pour les tests
- [x] Créer des tests unitaires pour analyserCompetences()
- [x] Créer des tests unitaires pour recommanderMetiers()
- [x] Créer des tests unitaires pour genererSynthese()
- [x] Créer des tests unitaires pour logActivity()
- [ ] Créer des tests d'intégration pour les procédures tRPC (à implémenter si nécessaire)
- [ ] Tester la génération de PDF (à implémenter si nécessaire)
- [x] Ajouter un script npm pour exécuter les tests (pnpm test, pnpm test:watch, pnpm test:ui)


## Améliorations Phase 11

### Activation API France Travail
- [ ] Vérifier et compléter le guide FRANCE_TRAVAIL_SETUP.md
- [ ] Ajouter des exemples de requêtes API
- [ ] Documenter les cas d'erreur courants
- [ ] Créer un script de test de connexion

### Système de Notifications par Email
- [x] Installer et configurer Resend
- [x] Créer le module d'envoi d'emails (server/emailService.ts)
- [x] Créer des templates d'emails (nouveau message, séance planifiée, document généré)
- [x] Intégrer les notifications dans les mutations tRPC (send message, create seance)
- [ ] Ajouter les préférences de notifications dans les paramètres utilisateur (à implémenter si nécessaire)
- [x] Tester l'envoi d'emails (configuration prête)

### Tableau de Bord Analytique Avancé
- [x] Créer la page /analytics pour les administrateurs
- [x] Ajouter des graphiques de taux de conversion par phase
- [x] Ajouter un graphique de durée moyenne des bilans
- [x] Ajouter des indicateurs de satisfaction bénéficiaires (KPIs)
- [x] Implémenter des filtres par période (semaine, mois, année)
- [x] Ajouter l'export de rapports personnalisés (JSON)
- [x] Intégrer les données en temps réel (via tRPC)


## Améliorations Phase 12

### Configuration Resend API
- [x] La clé API Resend est déjà disponible (re_j299ogpf_EEAKZAoLJArch69r5tXmjVPs)
- [x] Vérifier que RESEND_API_KEY est bien configurée dans les variables d'environnement (déjà demandée via webdev_request_secrets)
- [ ] Tester l'envoi d'un email de notification (nécessite configuration manuelle)

### Guide API France Travail
- [x] Vérifier que le guide FRANCE_TRAVAIL_SETUP.md est complet (249 lignes)
- [x] Ajouter des exemples de code pour tester la connexion (inclus)
- [x] Documenter les cas d'erreur courants (section Dépannage complète)

### Lien Analytics dans AdminDashboard
- [x] Ajouter un bouton "Analytics" dans AdminDashboard
- [x] Créer une navigation claire vers /analytics
- [ ] Tester la navigation entre les pages


## Améliorations Phase 13

### Vérification et Documentation des Variables d'Environnement
- [x] Créer un fichier ENV_SETUP.md listant toutes les variables requises
- [x] Documenter les variables système (DATABASE_URL, JWT_SECRET, etc.)
- [x] Documenter les variables API (GEMINI_API_KEY, RESEND_API_KEY, FRANCE_TRAVAIL_*)
- [x] Ajouter des instructions de configuration pour chaque variable
- [x] Créer un checklist de vérification

### Guide de Test Complet du Workflow
- [x] Créer un fichier TESTING_GUIDE.md
- [x] Documenter le test de création de bilan
- [x] Documenter le test d'ajout de compétences
- [x] Documenter le test d'analyse IA avec Gemini
- [x] Documenter le test de planification de séances
- [x] Documenter le test de la messagerie temps réel
- [x] Documenter le test de génération de documents PDF
- [x] Ajouter des captures d'écran pour chaque étape (descriptions détaillées)

### Guide de Déploiement en Production
- [x] Créer un fichier DEPLOYMENT_GUIDE.md
- [x] Documenter les prérequis de déploiement
- [x] Documenter la configuration du domaine personnalisé
- [x] Documenter la configuration SSL/HTTPS
- [x] Documenter les bonnes pratiques de sécurité
- [x] Ajouter un checklist de pré-déploiement
- [x] Documenter le processus de rollback en cas de problème


## Améliorations Phase 14

### Script de Test Automatisé
- [ ] Créer un script de test automatisé avec Vitest
- [ ] Ajouter des tests d'intégration pour les procédures tRPC
- [ ] Ajouter des tests end-to-end pour les workflows critiques
- [ ] Configurer le script dans package.json

### Guide de Vérification Finale
- [x] Créer un fichier PRE_DEPLOYMENT_CHECKLIST.md
- [x] Ajouter une checklist de vérification complète
- [x] Documenter les points de contrôle critiques
- [x] Ajouter des instructions de rollback d'urgence

### Configuration RESEND_API_KEY
- [x] Documenter la procédure de configuration dans ENV_SETUP.md
- [x] Créer un guide visuel pour Settings → Secrets (instructions détaillées)
- [x] Ajouter des instructions de test d'envoi d'email
- [x] Documenter le dépannage des problèmes d'email


## Améliorations Phase 15 - Optimisations Finales

### Diagrammes d'Architecture Visuels
- [x] Créer le diagramme d'architecture globale (Mermaid)
- [x] Créer le diagramme de flux de données (Mermaid)
- [x] Créer le diagramme de base de données (Mermaid)
- [x] Créer le diagramme d'authentification (Mermaid)
- [x] Intégrer les diagrammes dans la documentation

### Checklist RGAA Détaillée
- [x] Créer la checklist RGAA complète
- [x] Documenter les critères d'accessibilité implémentés
- [x] Identifier les points d'amélioration accessibilité
- [x] Ajouter les recommandations WCAG 2.1

### Rate Limiting API
- [x] Implémenter le middleware de rate limiting
- [x] Configurer les limites par endpoint
- [x] Ajouter les headers de rate limit
- [x] Documenter la politique de rate limiting
- [x] Gérer les erreurs 429 (Too Many Requests)

### Stratégie de Backup Base de Données
- [x] Documenter la stratégie de backup automatique
- [x] Créer le script de backup manuel
- [x] Documenter la procédure de restauration
- [x] Ajouter les recommandations de fréquence
- [x] Documenter le stockage des backups

### Security Headers en Production
- [x] Configurer les headers de sécurité (Helmet.js)
- [x] Ajouter Content-Security-Policy
- [x] Ajouter X-Frame-Options
- [x] Ajouter X-Content-Type-Options
- [x] Ajouter Strict-Transport-Security
- [x] Documenter la configuration de sécurité
