# Guide de Déploiement en Production - BilanCompetence.AI

Ce document décrit en détail comment déployer BilanCompetence.AI en production sur la plateforme Manus et configurer un domaine personnalisé.

## 📋 Vue d'ensemble

Le déploiement de BilanCompetence.AI sur Manus est simple et automatisé. La plateforme gère automatiquement :

- **Build et déploiement** : Compilation automatique du code
- **Base de données** : MySQL/TiDB hébergée et sauvegardée
- **SSL/HTTPS** : Certificats SSL automatiques
- **CDN** : Distribution globale du contenu
- **Scaling** : Mise à l'échelle automatique selon la charge

## ✅ Prérequis

Avant de déployer en production, assurez-vous que :

### 1. Tests Complets Effectués

- [ ] Tous les tests du `TESTING_GUIDE.md` sont passés
- [ ] Les fonctionnalités critiques ont été testées :
  * Authentification
  * Création de bilans
  * Analyse IA avec Gemini
  * Messagerie temps réel
  * Génération de documents PDF
- [ ] Aucune erreur critique dans les logs du serveur

### 2. Variables d'Environnement Configurées

- [ ] `GEMINI_API_KEY` configurée (✅ déjà fait)
- [ ] `RESEND_API_KEY` configurée (⚠️ à vérifier dans Settings → Secrets)
- [ ] `FRANCE_TRAVAIL_CLIENT_ID` et `FRANCE_TRAVAIL_CLIENT_SECRET` (optionnel)

Consultez `ENV_SETUP.md` pour plus de détails.

### 3. Base de Données Peuplée

- [ ] Le script de seed a été exécuté : `pnpm exec tsx seed-demo.ts`
- [ ] La base de données contient des données de démonstration
- [ ] Les migrations sont à jour

### 4. Checkpoint Créé

- [ ] Un checkpoint a été créé avec `webdev_save_checkpoint`
- [ ] Le checkpoint contient la version finale du code
- [ ] Aucune modification en cours non sauvegardée

## 🚀 Processus de Déploiement

### Étape 1 : Créer un Checkpoint Final

Avant de déployer, créez un checkpoint final pour sauvegarder l'état actuel du projet.

1. **Vérifier l'état du projet**
   ```bash
   cd /home/ubuntu/bilancompetence-ai
   pnpm exec tsc --noEmit  # Vérifier les erreurs TypeScript
   ```

2. **Créer le checkpoint**
   - Dans l'interface Manus, le checkpoint est créé automatiquement
   - Ou utilisez la commande : `webdev_save_checkpoint`

3. **Vérifier le checkpoint**
   - Accédez à l'interface de gestion
   - Vérifiez que le checkpoint apparaît dans la liste
   - Notez le numéro de version (ex: `f4e13e60`)

### Étape 2 : Publier l'Application

1. **Accéder à l'interface de gestion**
   - Connectez-vous à votre projet BilanCompetence.AI
   - L'interface de gestion s'ouvre sur le côté droit

2. **Cliquer sur "Publish"**
   - Le bouton "Publish" se trouve dans l'en-tête (en haut à droite)
   - Il est activé uniquement si un checkpoint existe

3. **Confirmer la publication**
   - Une fenêtre de confirmation s'affiche
   - Vérifiez les informations affichées
   - Cliquez sur "Confirmer"

4. **Attendre le déploiement**
   - Le déploiement prend généralement 2-5 minutes
   - Une barre de progression s'affiche
   - Vous recevrez une notification une fois le déploiement terminé

### Étape 3 : Vérifier le Déploiement

1. **Accéder à l'URL de production**
   - Par défaut, votre application est accessible à : `https://[votre-prefix].manus.space`
   - Ouvrez cette URL dans votre navigateur

2. **Tester les fonctionnalités critiques**
   - Connexion/déconnexion
   - Création d'un bilan
   - Analyse IA
   - Messagerie
   - Génération de PDF

3. **Vérifier les logs de production**
   - Accédez à l'onglet "Dashboard" dans l'interface de gestion
   - Consultez les logs en temps réel
   - Vérifiez qu'il n'y a pas d'erreurs critiques

4. **Vérifier les métriques**
   - Temps de chargement des pages
   - Temps de réponse des APIs
   - Utilisation de la base de données

## 🌐 Configuration du Domaine Personnalisé

### Option 1 : Modifier le Préfixe manus.space

Si vous souhaitez simplement changer le préfixe de votre URL (ex: `bilancompetence.manus.space` au lieu de `random-prefix.manus.space`) :

1. **Accéder aux paramètres**
   - Cliquez sur l'icône "Paramètres" (Settings) dans l'interface de gestion
   - Naviguez vers l'onglet "Domains"

2. **Modifier le préfixe**
   - Dans la section "Manus Domain", cliquez sur "Edit"
   - Entrez votre préfixe souhaité : `bilancompetence`
   - Cliquez sur "Save"

3. **Vérifier la disponibilité**
   - Si le préfixe est déjà pris, essayez une variante
   - Exemples : `bilancompetence-ai`, `bilancompetences`, `bilan-competence`

4. **Accéder à la nouvelle URL**
   - Votre application est maintenant accessible à : `https://bilancompetence.manus.space`

### Option 2 : Utiliser un Domaine Personnalisé

Si vous possédez un domaine (ex: `bilancompetence.fr`), vous pouvez le connecter à votre application :

1. **Accéder aux paramètres de domaine**
   - Cliquez sur "Paramètres" → "Domains"
   - Cliquez sur "Add Custom Domain"

2. **Entrer votre domaine**
   - Entrez votre domaine complet : `bilancompetence.fr`
   - Ou un sous-domaine : `app.bilancompetence.fr`
   - Cliquez sur "Add"

3. **Configurer les DNS**
   - Manus affiche les enregistrements DNS à ajouter
   - Connectez-vous à votre registrar de domaine (OVH, Gandi, Cloudflare, etc.)
   - Ajoutez les enregistrements DNS indiqués :

   **Pour un domaine racine** (`bilancompetence.fr`) :
   ```
   Type: A
   Name: @
   Value: [IP fournie par Manus]
   TTL: 3600
   ```

   **Pour un sous-domaine** (`app.bilancompetence.fr`) :
   ```
   Type: CNAME
   Name: app
   Value: [valeur fournie par Manus]
   TTL: 3600
   ```

4. **Attendre la propagation DNS**
   - La propagation DNS peut prendre de 5 minutes à 48 heures
   - En général, c'est effectif en 15-30 minutes
   - Vous pouvez vérifier la propagation avec : https://dnschecker.org

5. **Vérifier le certificat SSL**
   - Une fois les DNS propagés, Manus génère automatiquement un certificat SSL
   - Cela prend généralement 5-10 minutes
   - Votre site sera accessible en HTTPS

6. **Tester le domaine personnalisé**
   - Accédez à `https://bilancompetence.fr` (ou votre domaine)
   - Vérifiez que le certificat SSL est valide (cadenas vert dans le navigateur)
   - Testez les fonctionnalités principales

## 🔒 Sécurité et Bonnes Pratiques

### 1. Gestion des Secrets

**⚠️ Important** : Ne jamais commiter de secrets dans le code source.

- Tous les secrets doivent être configurés dans Settings → Secrets
- Les variables d'environnement sont injectées automatiquement au runtime
- Ne pas exposer les clés API côté client (utiliser uniquement côté serveur)

### 2. Protection des Routes Sensibles

Les routes suivantes sont protégées par authentification :

- `/beneficiaire/*` : Accessible uniquement aux bénéficiaires
- `/consultant/*` : Accessible uniquement aux consultants
- `/admin/*` : Accessible uniquement aux administrateurs
- `/analytics` : Accessible uniquement aux administrateurs

### 3. Validation des Entrées

Toutes les entrées utilisateur sont validées :

- Côté client : Validation des formulaires avec React Hook Form
- Côté serveur : Validation avec Zod dans les procédures tRPC
- Protection contre les injections SQL (Drizzle ORM)
- Protection contre les XSS (React échappe automatiquement)

### 4. Limitation du Taux de Requêtes

Pour éviter les abus, implémentez une limitation du taux de requêtes :

- Google Gemini : 60 requêtes/minute (limite API)
- Resend : 10 emails/seconde (limite API)
- France Travail : Vérifiez les quotas de votre plan

### 5. Sauvegarde de la Base de Données

Manus effectue des sauvegardes automatiques de votre base de données :

- Sauvegardes quotidiennes conservées pendant 7 jours
- Sauvegardes hebdomadaires conservées pendant 30 jours
- Possibilité de restauration via l'interface de gestion

### 6. Monitoring et Alertes

Configurez des alertes pour être notifié des problèmes :

- Erreurs serveur (5xx)
- Temps de réponse élevé (>2s)
- Utilisation élevée de la base de données
- Quota API dépassé

## 📊 Monitoring Post-Déploiement

### 1. Métriques à Surveiller

Après le déploiement, surveillez ces métriques dans le dashboard :

| Métrique | Valeur Normale | Action si Dépassé |
|----------|----------------|-------------------|
| Temps de réponse moyen | < 500ms | Optimiser les requêtes DB |
| Taux d'erreur | < 1% | Consulter les logs |
| Utilisation CPU | < 70% | Optimiser le code |
| Utilisation mémoire | < 80% | Vérifier les fuites mémoire |
| Connexions DB | < 80% du max | Optimiser les connexions |

### 2. Analytics Utilisateur

Utilisez le dashboard Analytics (`/analytics`) pour suivre :

- **Nombre d'utilisateurs actifs** : Quotidien, hebdomadaire, mensuel
- **Taux de conversion** : Pourcentage de bilans terminés
- **Durée moyenne des bilans** : Temps moyen pour compléter un bilan
- **Fonctionnalités les plus utilisées** : Analyse IA, messagerie, etc.

### 3. Logs d'Activité

Consultez régulièrement les logs d'activité pour :

- Détecter les comportements suspects
- Identifier les problèmes récurrents
- Analyser les patterns d'utilisation

## 🔄 Processus de Rollback

Si un problème critique survient après le déploiement, vous pouvez revenir à une version précédente :

### Méthode 1 : Via l'Interface de Gestion

1. **Accéder à la liste des checkpoints**
   - Ouvrez l'interface de gestion
   - Les checkpoints sont affichés dans l'historique

2. **Sélectionner un checkpoint précédent**
   - Cliquez sur le checkpoint stable (avant le problème)
   - Cliquez sur le bouton "Rollback"

3. **Confirmer le rollback**
   - Une fenêtre de confirmation s'affiche
   - Cliquez sur "Confirmer"

4. **Attendre le redéploiement**
   - Le rollback prend généralement 2-3 minutes
   - L'application revient à l'état du checkpoint sélectionné

### Méthode 2 : Via l'Outil webdev_rollback_checkpoint

```bash
# Utiliser l'outil de rollback
webdev_rollback_checkpoint --version [version_id]
```

### Après le Rollback

1. **Vérifier que le problème est résolu**
   - Testez les fonctionnalités qui posaient problème
   - Consultez les logs

2. **Identifier la cause du problème**
   - Comparez le code entre les deux versions
   - Consultez les logs d'erreur

3. **Corriger le problème**
   - Appliquez les corrections nécessaires
   - Testez en environnement de développement
   - Créez un nouveau checkpoint
   - Redéployez

## 📋 Checklist de Pré-Déploiement

Utilisez cette checklist avant chaque déploiement :

### Tests
- [ ] Tous les tests du `TESTING_GUIDE.md` sont passés
- [ ] Aucune erreur TypeScript (`pnpm exec tsc --noEmit`)
- [ ] Aucune erreur dans les logs de développement
- [ ] Les fonctionnalités critiques ont été testées manuellement

### Configuration
- [ ] Toutes les variables d'environnement sont configurées
- [ ] Les secrets sont ajoutés dans Settings → Secrets
- [ ] Le fichier `ENV_SETUP.md` est à jour

### Base de Données
- [ ] Les migrations sont à jour
- [ ] La base de données contient des données de test
- [ ] Aucune migration en attente

### Code
- [ ] Le code est propre et commenté
- [ ] Pas de `console.log()` inutiles
- [ ] Pas de code commenté ou mort
- [ ] Les dépendances sont à jour

### Documentation
- [ ] Le `README.md` est à jour
- [ ] Le `USER_GUIDE.md` est complet
- [ ] Le `TESTING_GUIDE.md` est à jour
- [ ] Le `DEPLOYMENT_GUIDE.md` est à jour

### Checkpoint
- [ ] Un checkpoint final a été créé
- [ ] Le checkpoint contient la version stable
- [ ] Le numéro de version est noté

## 🎯 Checklist Post-Déploiement

Après le déploiement, vérifiez :

### Fonctionnalités
- [ ] La page d'accueil se charge correctement
- [ ] L'authentification fonctionne
- [ ] La création de bilan fonctionne
- [ ] L'analyse IA fonctionne
- [ ] La messagerie fonctionne
- [ ] La génération de PDF fonctionne

### Performance
- [ ] Temps de chargement < 2s
- [ ] Temps de réponse API < 500ms
- [ ] Pas d'erreurs dans la console du navigateur

### Sécurité
- [ ] HTTPS activé (cadenas vert)
- [ ] Certificat SSL valide
- [ ] Pas de secrets exposés dans le code client

### Monitoring
- [ ] Les logs sont accessibles
- [ ] Les métriques sont collectées
- [ ] Les alertes sont configurées

## 🚨 Dépannage Post-Déploiement

### Problème : "500 Internal Server Error"

**Causes possibles** :
- Variable d'environnement manquante
- Erreur dans le code serveur
- Base de données inaccessible

**Solution** :
1. Consultez les logs du serveur dans le dashboard
2. Vérifiez que toutes les variables d'environnement sont configurées
3. Testez la connexion à la base de données
4. Si le problème persiste, effectuez un rollback

### Problème : "Database connection failed"

**Causes possibles** :
- Base de données en maintenance
- Connexions DB épuisées
- Credentials incorrects

**Solution** :
1. Vérifiez l'état de la base de données dans le dashboard
2. Vérifiez que `DATABASE_URL` est correctement configurée
3. Redémarrez l'application
4. Contactez le support Manus si le problème persiste

### Problème : "API key invalid" pour Gemini

**Causes possibles** :
- Clé API expirée
- Quota dépassé
- Clé révoquée

**Solution** :
1. Vérifiez que `GEMINI_API_KEY` est correctement configurée
2. Vérifiez le quota sur Google Cloud Console
3. Générez une nouvelle clé si nécessaire
4. Mettez à jour la clé dans Settings → Secrets

### Problème : Emails non envoyés

**Causes possibles** :
- `RESEND_API_KEY` non configurée
- Quota Resend dépassé
- Email destinataire invalide

**Solution** :
1. Vérifiez que `RESEND_API_KEY` est configurée dans Settings → Secrets
2. Vérifiez le quota sur le dashboard Resend
3. Vérifiez les logs pour voir les erreurs d'envoi
4. Testez avec un email valide

### Problème : Certificat SSL non valide

**Causes possibles** :
- DNS non propagés
- Configuration DNS incorrecte
- Génération du certificat en cours

**Solution** :
1. Vérifiez la propagation DNS avec https://dnschecker.org
2. Vérifiez que les enregistrements DNS sont corrects
3. Attendez 10-15 minutes pour la génération du certificat
4. Contactez le support Manus si le problème persiste après 24h

## 📞 Support et Ressources

### Documentation Officielle

- **Manus Documentation** : https://docs.manus.im
- **Google Gemini API** : https://ai.google.dev/gemini-api/docs
- **Resend Documentation** : https://resend.com/docs
- **France Travail API** : https://francetravail.io/documentation

### Support Manus

- **Email** : support@manus.im
- **Chat** : Disponible dans l'interface de gestion
- **Forum** : https://community.manus.im

### Guides du Projet

- **README.md** : Vue d'ensemble du projet
- **ENV_SETUP.md** : Configuration des variables d'environnement
- **TESTING_GUIDE.md** : Guide de test complet
- **USER_GUIDE.md** : Guide utilisateur pour les trois rôles
- **FRANCE_TRAVAIL_SETUP.md** : Activation de l'API France Travail

## 🎉 Félicitations !

Votre application BilanCompetence.AI est maintenant déployée en production et accessible à vos utilisateurs !

### Prochaines Étapes

1. **Communiquer l'URL** : Partagez l'URL de production avec vos utilisateurs
2. **Former les utilisateurs** : Utilisez le `USER_GUIDE.md` pour former vos utilisateurs
3. **Surveiller les métriques** : Consultez régulièrement le dashboard Analytics
4. **Collecter les retours** : Écoutez les retours utilisateurs et améliorez continuellement
5. **Planifier les mises à jour** : Créez un calendrier de mises à jour régulières

---

✅ **Déploiement réussi !** Votre plateforme BilanCompetence.AI est prête à transformer l'accompagnement professionnel avec l'intelligence artificielle.
