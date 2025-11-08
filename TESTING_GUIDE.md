# Guide de Test Complet - BilanCompetence.AI

Ce document décrit en détail comment tester toutes les fonctionnalités de la plateforme BilanCompetence.AI pour s'assurer que tout fonctionne correctement avant le déploiement en production.

## 📋 Vue d'ensemble

Le workflow complet d'un bilan de compétences comprend plusieurs étapes clés que nous allons tester une par une :

1. **Authentification** : Connexion à la plateforme
2. **Création de bilan** : Initialisation d'un nouveau bilan
3. **Ajout de compétences** : Saisie et évaluation des compétences
4. **Analyse IA** : Utilisation de Google Gemini pour l'analyse
5. **Planification de séances** : Gestion du calendrier
6. **Messagerie** : Communication temps réel
7. **Génération de documents** : Export PDF des synthèses

## 🎯 Prérequis

Avant de commencer les tests, assurez-vous que :

- [ ] Le serveur de développement est démarré (`pnpm dev`)
- [ ] La base de données est accessible et peuplée avec des données de test
- [ ] Les variables d'environnement sont correctement configurées (voir `ENV_SETUP.md`)
- [ ] Vous avez accès à trois comptes de test (bénéficiaire, consultant, administrateur)

### Générer des données de test

Si la base de données est vide, exécutez le script de seed :

```bash
cd /home/ubuntu/bilancompetence-ai
pnpm exec tsx seed-demo.ts
```

Ce script génère :
- 5 consultants
- 10 bénéficiaires
- 10 bilans avec différents statuts
- 25 compétences
- 15 évaluations
- 10 recommandations
- 10 séances
- 20 messages
- 5 documents
- 20 logs d'activité

## 🔐 Test 1 : Authentification

### Objectif
Vérifier que le système d'authentification OAuth Manus fonctionne correctement pour les trois rôles.

### Étapes

1. **Accéder à la page de connexion**
   - Ouvrez votre navigateur
   - Accédez à `http://localhost:3000/login`
   - Vérifiez que la page de connexion s'affiche avec le logo BilanCompetence.AI

2. **Se connecter avec OAuth Manus**
   - Cliquez sur le bouton "Se connecter avec Manus"
   - Vous êtes redirigé vers le portail OAuth Manus
   - Connectez-vous avec vos identifiants
   - Vous êtes redirigé vers le dashboard approprié selon votre rôle

3. **Vérifier la redirection selon le rôle**
   
   | Rôle | Redirection attendue | URL |
   |------|---------------------|-----|
   | Bénéficiaire | Dashboard bénéficiaire | `/beneficiaire/dashboard` |
   | Consultant | Dashboard consultant | `/consultant/dashboard` |
   | Administrateur | Dashboard admin | `/admin/dashboard` |

4. **Vérifier l'affichage du profil**
   - Vérifiez que votre nom s'affiche dans l'en-tête
   - Vérifiez que votre photo de profil s'affiche (ou les initiales par défaut)
   - Cliquez sur le menu utilisateur pour voir les options

5. **Tester la déconnexion**
   - Cliquez sur "Déconnexion" dans le menu utilisateur
   - Vérifiez que vous êtes redirigé vers la page de connexion
   - Vérifiez que vous ne pouvez plus accéder aux pages protégées

### Résultats attendus

✅ **Succès** si :
- La page de connexion s'affiche correctement
- L'authentification OAuth fonctionne
- La redirection selon le rôle est correcte
- Le profil utilisateur s'affiche
- La déconnexion fonctionne

❌ **Échec** si :
- Erreur 404 sur la page de connexion
- Erreur OAuth lors de la connexion
- Redirection incorrecte après connexion
- Profil utilisateur ne s'affiche pas

## 📝 Test 2 : Création de Bilan

### Objectif
Vérifier qu'un bénéficiaire peut créer un nouveau bilan et qu'il est correctement assigné à un consultant.

### Étapes

1. **Accéder au dashboard bénéficiaire**
   - Connectez-vous en tant que bénéficiaire
   - Accédez à `/beneficiaire/dashboard`
   - Vérifiez que la liste de vos bilans s'affiche

2. **Créer un nouveau bilan**
   - Cliquez sur le bouton "Créer un nouveau bilan"
   - Vous êtes redirigé vers `/beneficiaire/nouveau-bilan`
   - Remplissez le formulaire :
     * **Titre** : "Bilan de compétences - Test"
     * **Objectif** : "Reconversion professionnelle dans le domaine du numérique"
     * **Consultant** : Sélectionnez un consultant dans la liste
   - Cliquez sur "Créer le bilan"

3. **Vérifier la création**
   - Vous êtes redirigé vers `/beneficiaire/bilan/[id]`
   - Vérifiez que le bilan s'affiche avec les informations correctes
   - Vérifiez que le statut est "En attente"
   - Vérifiez que la phase est "Préliminaire"

4. **Vérifier dans la liste des bilans**
   - Retournez au dashboard (`/beneficiaire/dashboard`)
   - Vérifiez que le nouveau bilan apparaît dans la liste
   - Vérifiez que le consultant assigné est affiché

### Résultats attendus

✅ **Succès** si :
- Le formulaire de création s'affiche correctement
- Le bilan est créé avec les bonnes informations
- Le statut initial est "En attente"
- La phase initiale est "Préliminaire"
- Le bilan apparaît dans la liste

❌ **Échec** si :
- Erreur lors de la création
- Informations incorrectes dans le bilan
- Le bilan n'apparaît pas dans la liste

## 🎯 Test 3 : Ajout de Compétences

### Objectif
Vérifier qu'un bénéficiaire peut ajouter des compétences à son bilan et les évaluer.

### Étapes

1. **Accéder à la page du bilan**
   - Connectez-vous en tant que bénéficiaire
   - Accédez à votre bilan de test créé précédemment
   - Cliquez sur l'onglet "Compétences"

2. **Ajouter une compétence technique**
   - Cliquez sur "Ajouter une compétence"
   - Remplissez le formulaire :
     * **Nom** : "Développement web"
     * **Catégorie** : "Technique"
     * **Description** : "Maîtrise de HTML, CSS, JavaScript et React"
     * **Niveau** : 4/5
   - Cliquez sur "Ajouter"

3. **Ajouter une compétence transversale**
   - Cliquez à nouveau sur "Ajouter une compétence"
   - Remplissez le formulaire :
     * **Nom** : "Communication"
     * **Catégorie** : "Transversale"
     * **Description** : "Capacité à communiquer efficacement à l'oral et à l'écrit"
     * **Niveau** : 5/5
   - Cliquez sur "Ajouter"

4. **Ajouter une compétence comportementale**
   - Cliquez à nouveau sur "Ajouter une compétence"
   - Remplissez le formulaire :
     * **Nom** : "Travail en équipe"
     * **Catégorie** : "Comportementale"
     * **Description** : "Collaboration efficace avec des équipes multidisciplinaires"
     * **Niveau** : 4/5
   - Cliquez sur "Ajouter"

5. **Vérifier l'affichage des compétences**
   - Vérifiez que les 3 compétences s'affichent dans la liste
   - Vérifiez que les catégories sont correctement affichées (avec des couleurs différentes)
   - Vérifiez que les niveaux sont affichés sous forme d'étoiles ou de barres

6. **Modifier une compétence**
   - Cliquez sur le bouton "Modifier" d'une compétence
   - Changez le niveau de 4/5 à 3/5
   - Cliquez sur "Enregistrer"
   - Vérifiez que la modification est prise en compte

7. **Supprimer une compétence**
   - Cliquez sur le bouton "Supprimer" d'une compétence
   - Confirmez la suppression
   - Vérifiez que la compétence disparaît de la liste

### Résultats attendus

✅ **Succès** si :
- Les compétences sont ajoutées correctement
- Les catégories sont bien différenciées visuellement
- Les niveaux sont affichés correctement
- La modification fonctionne
- La suppression fonctionne

❌ **Échec** si :
- Erreur lors de l'ajout
- Catégories non affichées ou incorrectes
- Modification ou suppression ne fonctionne pas

## 🤖 Test 4 : Analyse IA avec Google Gemini

### Objectif
Vérifier que l'analyse automatique des compétences avec Google Gemini fonctionne correctement.

### Étapes

1. **Préparer le bilan**
   - Assurez-vous que votre bilan de test contient au moins 3 compétences
   - Accédez à la page du bilan

2. **Lancer l'analyse IA**
   - Cliquez sur le bouton "Analyser avec IA"
   - Un indicateur de chargement s'affiche
   - Attendez quelques secondes (l'analyse peut prendre 5-15 secondes)

3. **Vérifier les recommandations de métiers**
   - Une fois l'analyse terminée, vérifiez que des recommandations de métiers s'affichent
   - Chaque recommandation devrait contenir :
     * **Nom du métier** : Ex. "Développeur Full-Stack"
     * **Score de compatibilité** : Ex. 85%
     * **Description** : Courte description du métier
     * **Compétences requises** : Liste des compétences nécessaires
     * **Compétences manquantes** : Liste des écarts de compétences

4. **Vérifier les suggestions de formations**
   - Faites défiler vers le bas pour voir les suggestions de formations
   - Chaque suggestion devrait contenir :
     * **Titre de la formation** : Ex. "Formation React Avancé"
     * **Durée** : Ex. "3 mois"
     * **Niveau** : Ex. "Intermédiaire"
     * **Compétences visées** : Liste des compétences développées

5. **Tester la génération de synthèse**
   - Cliquez sur "Générer une synthèse"
   - Un document Markdown est généré avec :
     * Résumé du profil
     * Points forts identifiés
     * Axes d'amélioration
     * Recommandations personnalisées
   - Vérifiez que la synthèse est cohérente et bien structurée

### Résultats attendus

✅ **Succès** si :
- L'analyse se lance sans erreur
- Des recommandations de métiers sont générées (au moins 3)
- Les scores de compatibilité sont pertinents
- Les suggestions de formations sont cohérentes
- La synthèse est bien structurée et pertinente

❌ **Échec** si :
- Erreur "Invalid API key" → Vérifiez `GEMINI_API_KEY` dans `ENV_SETUP.md`
- Erreur "Quota exceeded" → Attendez quelques minutes ou vérifiez votre quota Google Cloud
- Pas de recommandations générées
- Synthèse vide ou incohérente

## 📅 Test 5 : Planification de Séances

### Objectif
Vérifier qu'un consultant peut planifier des séances avec un bénéficiaire.

### Étapes

1. **Accéder au dashboard consultant**
   - Connectez-vous en tant que consultant
   - Accédez à `/consultant/dashboard`
   - Vérifiez que la liste de vos bilans s'affiche

2. **Accéder à un bilan**
   - Cliquez sur un bilan dans la liste
   - Vous êtes redirigé vers la page de détail du bilan
   - Cliquez sur l'onglet "Séances"

3. **Planifier une nouvelle séance**
   - Cliquez sur "Planifier une séance"
   - Remplissez le formulaire :
     * **Date** : Sélectionnez une date future
     * **Heure de début** : Ex. 14:00
     * **Durée** : Ex. 1h30
     * **Type** : Sélectionnez "Entretien préliminaire"
     * **Lieu** : Ex. "Visioconférence"
     * **Notes** : Ex. "Premier entretien pour définir les objectifs"
   - Cliquez sur "Planifier"

4. **Vérifier la création**
   - Vérifiez que la séance apparaît dans le calendrier
   - Vérifiez que le statut est "Planifiée"
   - Vérifiez que les informations sont correctes

5. **Vérifier la notification email** (si RESEND_API_KEY est configurée)
   - Vérifiez les logs du serveur pour confirmer l'envoi :
     ```bash
     [Resend] Email sent successfully to [email]
     ```
   - Le bénéficiaire devrait recevoir un email de notification

6. **Modifier une séance**
   - Cliquez sur une séance existante
   - Cliquez sur "Modifier"
   - Changez l'heure ou la durée
   - Cliquez sur "Enregistrer"
   - Vérifiez que la modification est prise en compte

7. **Annuler une séance**
   - Cliquez sur une séance
   - Cliquez sur "Annuler"
   - Confirmez l'annulation
   - Vérifiez que le statut passe à "Annulée"

### Résultats attendus

✅ **Succès** si :
- La séance est créée correctement
- Les informations sont bien enregistrées
- La notification email est envoyée (si configurée)
- La modification fonctionne
- L'annulation fonctionne

❌ **Échec** si :
- Erreur lors de la création
- Notification email non envoyée (vérifiez `RESEND_API_KEY`)
- Modification ou annulation ne fonctionne pas

## 💬 Test 6 : Messagerie Temps Réel

### Objectif
Vérifier que la messagerie temps réel avec Socket.io fonctionne correctement entre consultant et bénéficiaire.

### Étapes

1. **Préparer deux navigateurs**
   - Ouvrez deux fenêtres de navigateur (ou utilisez le mode incognito)
   - Dans la première, connectez-vous en tant que **bénéficiaire**
   - Dans la seconde, connectez-vous en tant que **consultant**

2. **Accéder à la messagerie (côté bénéficiaire)**
   - Dans la fenêtre bénéficiaire, accédez à `/messages`
   - Sélectionnez une conversation avec un consultant
   - Vérifiez que l'historique des messages s'affiche

3. **Accéder à la messagerie (côté consultant)**
   - Dans la fenêtre consultant, accédez à `/messages`
   - Sélectionnez la même conversation
   - Vérifiez que l'historique des messages s'affiche

4. **Envoyer un message (bénéficiaire → consultant)**
   - Dans la fenêtre bénéficiaire, tapez un message : "Bonjour, j'ai une question sur mon bilan"
   - Cliquez sur "Envoyer"
   - Vérifiez que le message s'affiche immédiatement dans votre fenêtre

5. **Vérifier la réception temps réel (consultant)**
   - Dans la fenêtre consultant, vérifiez que le message apparaît **instantanément** sans recharger la page
   - Vérifiez que l'indicateur "En train d'écrire..." s'affiche quand le bénéficiaire tape

6. **Répondre (consultant → bénéficiaire)**
   - Dans la fenêtre consultant, tapez une réponse : "Bonjour ! Je suis disponible pour répondre à vos questions"
   - Cliquez sur "Envoyer"
   - Vérifiez que le message s'affiche immédiatement

7. **Vérifier la réception temps réel (bénéficiaire)**
   - Dans la fenêtre bénéficiaire, vérifiez que la réponse apparaît **instantanément**
   - Vérifiez que l'indicateur "En train d'écrire..." s'affiche quand le consultant tape

8. **Vérifier la notification email** (si RESEND_API_KEY est configurée)
   - Vérifiez les logs du serveur :
     ```bash
     [Resend] Email sent successfully to [email]
     ```
   - Le destinataire devrait recevoir un email de notification

9. **Vérifier l'indicateur de présence**
   - Vérifiez que l'indicateur "En ligne" s'affiche à côté du nom de l'interlocuteur
   - Fermez une des fenêtres
   - Vérifiez que l'indicateur passe à "Hors ligne" dans l'autre fenêtre

### Résultats attendus

✅ **Succès** si :
- Les messages s'affichent instantanément des deux côtés
- L'indicateur "En train d'écrire..." fonctionne
- L'indicateur de présence fonctionne
- Les notifications email sont envoyées (si configurées)
- L'historique des messages est correct

❌ **Échec** si :
- Les messages ne s'affichent pas en temps réel (nécessite un rechargement)
- Erreur de connexion Socket.io dans les logs
- Indicateurs de présence ne fonctionnent pas
- Notifications email non envoyées

## 📄 Test 7 : Génération de Documents PDF

### Objectif
Vérifier que la génération de documents de synthèse en PDF fonctionne correctement.

### Étapes

1. **Accéder à la page du bilan**
   - Connectez-vous en tant que bénéficiaire ou consultant
   - Accédez à un bilan avec des compétences et des recommandations
   - Cliquez sur l'onglet "Documents"

2. **Générer un document de synthèse**
   - Cliquez sur "Générer un document de synthèse"
   - Un indicateur de chargement s'affiche
   - Attendez quelques secondes (la génération peut prendre 5-10 secondes)

3. **Vérifier la génération**
   - Une fois terminé, un lien de téléchargement s'affiche
   - Cliquez sur "Télécharger le PDF"
   - Le fichier PDF est téléchargé

4. **Vérifier le contenu du PDF**
   - Ouvrez le fichier PDF téléchargé
   - Vérifiez que le document contient :
     * **En-tête** : Logo BilanCompetence.AI et titre
     * **Informations du bénéficiaire** : Nom, email, date
     * **Résumé du profil** : Synthèse générée par l'IA
     * **Compétences** : Liste des compétences avec niveaux
     * **Recommandations de métiers** : Liste avec scores
     * **Plan d'action** : Suggestions de formations
     * **Pied de page** : Numéro de page et date de génération

5. **Générer un plan d'action**
   - Retournez sur la page du bilan
   - Cliquez sur "Générer un plan d'action"
   - Attendez la génération
   - Téléchargez le PDF

6. **Vérifier le contenu du plan d'action**
   - Ouvrez le fichier PDF
   - Vérifiez que le document contient :
     * **Objectifs** : Objectifs professionnels du bénéficiaire
     * **Étapes** : Liste des étapes à suivre
     * **Formations recommandées** : Détails des formations
     * **Échéancier** : Planning prévisionnel

7. **Vérifier le stockage dans la base de données**
   - Retournez sur la page du bilan, onglet "Documents"
   - Vérifiez que les documents générés apparaissent dans la liste
   - Vérifiez que les liens de téléchargement fonctionnent

### Résultats attendus

✅ **Succès** si :
- Les documents PDF sont générés sans erreur
- Le contenu est bien structuré et complet
- Les documents sont stockés dans S3
- Les liens de téléchargement fonctionnent
- Les documents apparaissent dans la liste

❌ **Échec** si :
- Erreur lors de la génération
- PDF vide ou mal formaté
- Liens de téléchargement cassés
- Documents non stockés

## 🔍 Test 8 : Dashboard Administrateur

### Objectif
Vérifier que le dashboard administrateur affiche correctement les statistiques et permet la gestion des utilisateurs.

### Étapes

1. **Accéder au dashboard admin**
   - Connectez-vous en tant qu'administrateur
   - Accédez à `/admin/dashboard`
   - Vérifiez que les KPIs s'affichent en haut

2. **Vérifier les KPIs**
   - **Total Bilans** : Nombre total de bilans dans la base
   - **Consultants** : Nombre de consultants actifs
   - **Bénéficiaires** : Nombre de bénéficiaires inscrits
   - **Taux de réussite** : Pourcentage de bilans terminés

3. **Vérifier les graphiques**
   - **Bilans par statut** : Graphique en barres montrant la répartition
   - **Répartition des utilisateurs** : Graphique en donut
   - **Évolution des bilans** : Graphique en ligne sur 6 mois

4. **Accéder à la page Analytics**
   - Cliquez sur le bouton "Analytics" dans l'en-tête
   - Vous êtes redirigé vers `/analytics`
   - Vérifiez que les graphiques détaillés s'affichent

5. **Tester les filtres**
   - Changez le filtre de période (semaine, mois, année)
   - Vérifiez que les graphiques se mettent à jour

6. **Exporter les données**
   - Cliquez sur l'onglet "Exports"
   - Cliquez sur "Exporter tous les bilans"
   - Un fichier Excel est téléchargé
   - Ouvrez le fichier et vérifiez le contenu

7. **Gérer les utilisateurs**
   - Cliquez sur l'onglet "Utilisateurs"
   - Vérifiez que la liste des utilisateurs s'affiche
   - Testez la recherche par nom ou email
   - Testez le filtrage par rôle

8. **Consulter les logs d'activité**
   - Cliquez sur l'onglet "Logs"
   - Vérifiez que les logs s'affichent avec :
     * Date et heure
     * Utilisateur
     * Action effectuée
     * Détails
   - Testez les filtres par type d'action

### Résultats attendus

✅ **Succès** si :
- Les KPIs affichent des valeurs correctes
- Les graphiques sont bien rendus et interactifs
- Les filtres fonctionnent
- Les exports Excel sont générés correctement
- La gestion des utilisateurs fonctionne
- Les logs d'activité sont complets

❌ **Échec** si :
- KPIs incorrects ou vides
- Graphiques ne s'affichent pas
- Exports échouent
- Filtres ne fonctionnent pas

## ✅ Checklist Complète de Test

Utilisez cette checklist pour suivre votre progression :

### Authentification
- [ ] Page de connexion s'affiche
- [ ] Connexion OAuth fonctionne
- [ ] Redirection selon rôle correcte
- [ ] Profil utilisateur s'affiche
- [ ] Déconnexion fonctionne

### Création de Bilan
- [ ] Formulaire de création s'affiche
- [ ] Bilan créé avec succès
- [ ] Statut initial correct
- [ ] Bilan apparaît dans la liste

### Compétences
- [ ] Ajout de compétence fonctionne
- [ ] Catégories bien différenciées
- [ ] Niveaux affichés correctement
- [ ] Modification fonctionne
- [ ] Suppression fonctionne

### Analyse IA
- [ ] Analyse se lance sans erreur
- [ ] Recommandations de métiers générées
- [ ] Suggestions de formations cohérentes
- [ ] Synthèse bien structurée

### Planification de Séances
- [ ] Séance créée correctement
- [ ] Notification email envoyée
- [ ] Modification fonctionne
- [ ] Annulation fonctionne

### Messagerie
- [ ] Messages temps réel fonctionnent
- [ ] Indicateur "En train d'écrire..." fonctionne
- [ ] Indicateur de présence fonctionne
- [ ] Notifications email envoyées

### Documents PDF
- [ ] Synthèse PDF générée
- [ ] Plan d'action PDF généré
- [ ] Contenu bien structuré
- [ ] Liens de téléchargement fonctionnent

### Dashboard Admin
- [ ] KPIs affichés correctement
- [ ] Graphiques rendus
- [ ] Filtres fonctionnent
- [ ] Exports Excel générés
- [ ] Gestion utilisateurs fonctionne
- [ ] Logs d'activité complets

## 🚨 Dépannage

### Problème : "Missing API key" pour Gemini

**Solution** :
1. Vérifiez que `GEMINI_API_KEY` est configurée (voir `ENV_SETUP.md`)
2. Redémarrez le serveur
3. Vérifiez les logs : `[Gemini] API configured successfully`

### Problème : "Missing API key" pour Resend

**Solution** :
1. Configurez `RESEND_API_KEY` dans Settings → Secrets
2. Redémarrez l'application
3. Vérifiez les logs : `[Resend] Email service configured successfully`

### Problème : Messages ne s'affichent pas en temps réel

**Solution** :
1. Vérifiez que Socket.io est bien démarré dans les logs
2. Vérifiez qu'il n'y a pas d'erreur CORS
3. Ouvrez la console du navigateur pour voir les erreurs WebSocket

### Problème : PDF vide ou mal formaté

**Solution** :
1. Vérifiez que les données du bilan sont complètes
2. Vérifiez que l'analyse IA a été effectuée
3. Consultez les logs du serveur pour voir les erreurs de génération

## 📊 Rapport de Test

Après avoir effectué tous les tests, remplissez ce rapport :

| Fonctionnalité | Statut | Commentaires |
|----------------|--------|--------------|
| Authentification | ✅ / ❌ | |
| Création de bilan | ✅ / ❌ | |
| Ajout de compétences | ✅ / ❌ | |
| Analyse IA | ✅ / ❌ | |
| Planification de séances | ✅ / ❌ | |
| Messagerie temps réel | ✅ / ❌ | |
| Génération de PDF | ✅ / ❌ | |
| Dashboard admin | ✅ / ❌ | |

**Conclusion** : 

- [ ] Tous les tests sont passés ✅ → Prêt pour le déploiement
- [ ] Certains tests ont échoué ❌ → Corrections nécessaires

---

✅ **Tests complets !** Une fois tous les tests validés, votre plateforme BilanCompetence.AI est prête à être déployée en production.
