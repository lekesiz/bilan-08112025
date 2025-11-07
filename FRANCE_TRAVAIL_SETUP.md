# Guide d'activation de l'API France Travail

Ce guide vous accompagne pas à pas pour activer l'intégration de l'API France Travail dans votre plateforme BilanCompetence.AI.

## 📋 Prérequis

- Un compte développeur France Travail
- Accès à l'interface de gestion de votre projet BilanCompetence.AI
- 15 minutes pour la configuration

## 🚀 Étape 1 : Créer un compte développeur France Travail

### 1.1 Inscription

1. Rendez-vous sur **https://francetravail.io/**
2. Cliquez sur **"Créer un compte"** ou **"S'inscrire"**
3. Remplissez le formulaire d'inscription avec :
   - Nom et prénom
   - Email professionnel
   - Nom de votre organisation
   - Numéro SIRET (si applicable)
   - Mot de passe sécurisé

4. Validez votre email en cliquant sur le lien reçu

### 1.2 Connexion à l'espace développeur

1. Connectez-vous sur **https://francetravail.io/**
2. Accédez à votre **"Espace développeur"** ou **"Dashboard"**

## 🔑 Étape 2 : Créer une application

### 2.1 Créer une nouvelle application

1. Dans votre espace développeur, cliquez sur **"Créer une application"** ou **"Nouvelle application"**
2. Remplissez les informations :
   - **Nom de l'application** : `BilanCompetence.AI`
   - **Description** : `Plateforme de digitalisation des bilans de compétences avec IA`
   - **Type d'application** : `Web Application` ou `Backend Service`
   - **URL de l'application** : Votre URL de production (ex: `https://votre-domaine.com`)

3. Cliquez sur **"Créer"** ou **"Valider"**

### 2.2 Sélectionner les API nécessaires

Dans la configuration de votre application, sélectionnez les API suivantes :

- ✅ **API Offres d'emploi v2** (`api_offresdemploiv2`)
  - Permet de rechercher des offres d'emploi
  - Accès aux détails des offres
  - Filtrage par critères multiples

- ✅ **API ROME v1** (`api_romev1`)
  - Accès au référentiel ROME 4.0
  - Recherche de métiers
  - Compétences et savoir-faire par métier

- ✅ **Nomenclature ROME** (`nomenclatureRome`)
  - Codes et libellés ROME
  - Arborescence des métiers

### 2.3 Configurer l'authentification OAuth 2.0

1. Sélectionnez le type d'authentification : **OAuth 2.0 Client Credentials**
2. Notez les informations suivantes qui s'affichent :
   - **Client ID** : `votre_client_id_ici`
   - **Client Secret** : `votre_client_secret_ici`

⚠️ **IMPORTANT** : Le Client Secret ne sera affiché qu'une seule fois. Copiez-le immédiatement dans un endroit sûr.

### 2.4 Valider et activer l'application

1. Vérifiez que toutes les informations sont correctes
2. Acceptez les conditions d'utilisation de l'API
3. Cliquez sur **"Activer"** ou **"Publier"**
4. Votre application est maintenant créée et activée

## ⚙️ Étape 3 : Configurer BilanCompetence.AI

### 3.1 Accéder à l'interface de gestion

1. Connectez-vous à votre projet BilanCompetence.AI
2. Cliquez sur l'icône **"Paramètres"** ou **"Settings"** dans le panneau de gestion (en haut à droite)
3. Naviguez vers l'onglet **"Secrets"** ou **"Variables d'environnement"**

### 3.2 Ajouter les credentials France Travail

Ajoutez les trois variables d'environnement suivantes :

#### Variable 1 : Client ID

- **Nom** : `FRANCE_TRAVAIL_CLIENT_ID`
- **Valeur** : Collez votre Client ID obtenu à l'étape 2.3
- Cliquez sur **"Ajouter"**

#### Variable 2 : Client Secret

- **Nom** : `FRANCE_TRAVAIL_CLIENT_SECRET`
- **Valeur** : Collez votre Client Secret obtenu à l'étape 2.3
- Cliquez sur **"Ajouter"**

#### Variable 3 : Scope (optionnel)

- **Nom** : `FRANCE_TRAVAIL_SCOPE`
- **Valeur** : `api_offresdemploiv2 api_romev1 nomenclatureRome`
- Cliquez sur **"Ajouter"**

> 💡 **Note** : Si vous ne configurez pas `FRANCE_TRAVAIL_SCOPE`, la valeur par défaut sera utilisée automatiquement.

### 3.3 Redémarrer l'application

1. Fermez le panneau de configuration
2. L'application devrait redémarrer automatiquement pour prendre en compte les nouvelles variables
3. Si ce n'est pas le cas, cliquez sur **"Redémarrer"** dans le panneau de gestion

## ✅ Étape 4 : Vérifier l'activation

### 4.1 Test de connexion

1. Connectez-vous à votre plateforme BilanCompetence.AI
2. Accédez à un bilan de compétences
3. Cliquez sur **"Analyser avec IA"** ou **"Recommandations"**
4. L'intégration France Travail devrait maintenant être active

### 4.2 Vérification dans les logs

Si vous avez accès aux logs du serveur :

```bash
# Recherchez cette ligne dans les logs
[France Travail API] Credentials configurées avec succès
```

Si vous voyez cette ligne, l'API est correctement configurée :
```bash
[France Travail API] Credentials non configurées...
```

Cela signifie que les variables d'environnement ne sont pas encore prises en compte.

### 4.3 Test des fonctionnalités

Testez les fonctionnalités suivantes pour vérifier que tout fonctionne :

- ✅ **Recherche d'offres d'emploi** : Les recommandations de métiers affichent des offres réelles
- ✅ **Référentiel ROME** : Les détails des métiers incluent les compétences ROME
- ✅ **Enrichissement des données** : Les statistiques du marché du travail sont affichées

## 🔧 Dépannage

### Problème : "API France Travail non configurée"

**Solution** :
1. Vérifiez que les variables d'environnement sont bien ajoutées
2. Vérifiez qu'il n'y a pas d'espaces avant/après les valeurs
3. Redémarrez l'application
4. Attendez 1-2 minutes que le redémarrage soit complet

### Problème : "Erreur d'authentification France Travail"

**Solution** :
1. Vérifiez que le Client ID et Client Secret sont corrects
2. Vérifiez que votre application France Travail est bien activée
3. Vérifiez que les API sélectionnées sont bien `api_offresdemploiv2`, `api_romev1`, et `nomenclatureRome`
4. Contactez le support France Travail si le problème persiste

### Problème : "Quota API dépassé"

**Solution** :
1. Consultez votre tableau de bord France Travail pour voir votre quota
2. Attendez le renouvellement du quota (généralement quotidien ou mensuel)
3. Contactez France Travail pour augmenter votre quota si nécessaire

### Problème : "Aucune offre trouvée"

**Causes possibles** :
- Les critères de recherche sont trop restrictifs
- Il n'y a réellement aucune offre correspondante dans la zone géographique
- Le code ROME utilisé est incorrect

**Solution** :
1. Élargissez les critères de recherche (distance, type de contrat, etc.)
2. Vérifiez le code ROME utilisé
3. Testez avec un code ROME populaire (ex: M1805 pour "Études et développement informatique")

## 📚 Ressources supplémentaires

### Documentation officielle

- **Portail développeur** : https://francetravail.io/
- **Documentation API Offres d'emploi** : https://francetravail.io/data/api/offres-emploi
- **Documentation API ROME** : https://francetravail.io/data/api/rome
- **Support technique** : support@francetravail.io

### Exemples de codes ROME populaires

| Code ROME | Libellé |
|-----------|---------|
| M1805 | Études et développement informatique |
| M1806 | Conseil et maîtrise d'ouvrage en systèmes d'information |
| D1406 | Management en force de vente |
| M1402 | Conseil en organisation et management d'entreprise |
| K2111 | Formation professionnelle |
| K1801 | Conseil en emploi et insertion professionnelle |

### Limites et quotas

- **Requêtes par jour** : Varie selon votre abonnement (généralement 1000-10000)
- **Résultats par requête** : Maximum 150 offres par requête
- **Taux de rafraîchissement** : Les offres sont mises à jour quotidiennement

## 🎯 Utilisation dans BilanCompetence.AI

Une fois l'API activée, les fonctionnalités suivantes seront enrichies :

### 1. Recommandations de métiers

Les recommandations de métiers générées par l'IA incluront :
- Nombre d'offres d'emploi disponibles en temps réel
- Exemples d'offres concrètes dans la région
- Compétences requises selon le référentiel ROME
- Tendances du marché du travail

### 2. Analyse des écarts de compétences

L'analyse des écarts comparera :
- Les compétences du bénéficiaire
- Les compétences requises selon ROME
- Les compétences demandées dans les offres réelles

### 3. Plan d'action personnalisé

Le plan d'action inclura :
- Formations recommandées basées sur les écarts identifiés
- Offres d'emploi correspondant au profil
- Métiers accessibles avec les compétences actuelles

## 📞 Support

Si vous rencontrez des difficultés :

1. **Documentation technique** : Consultez le fichier `server/franceTravailApi.ts` pour voir le code d'intégration
2. **Support France Travail** : support@francetravail.io
3. **Support BilanCompetence.AI** : Contactez votre administrateur système

---

✅ **Félicitations !** Votre intégration France Travail est maintenant active et opérationnelle.
