# Guide de Configuration des Variables d'Environnement

Ce document liste toutes les variables d'environnement nécessaires pour faire fonctionner BilanCompetence.AI et explique comment les configurer.

## 📋 Vue d'ensemble

BilanCompetence.AI utilise deux types de variables d'environnement :

1. **Variables système** : Configurées automatiquement par la plateforme Manus
2. **Variables API externes** : Doivent être configurées manuellement par l'administrateur

## 🔧 Variables Système (Pré-configurées)

Ces variables sont automatiquement injectées par la plateforme Manus et ne nécessitent aucune configuration manuelle.

### Base de données

| Variable | Description | Valeur |
|----------|-------------|--------|
| `DATABASE_URL` | URL de connexion MySQL/TiDB | Configurée automatiquement |

### Authentification

| Variable | Description | Valeur |
|----------|-------------|--------|
| `JWT_SECRET` | Secret pour signer les tokens de session | Configurée automatiquement |
| `OAUTH_SERVER_URL` | URL du serveur OAuth Manus (backend) | `https://api.manus.im` |
| `VITE_OAUTH_PORTAL_URL` | URL du portail de connexion Manus (frontend) | Configurée automatiquement |
| `VITE_APP_ID` | ID de l'application Manus OAuth | Configurée automatiquement |

### Propriétaire

| Variable | Description | Valeur |
|----------|-------------|--------|
| `OWNER_OPEN_ID` | OpenID du propriétaire du projet | Configurée automatiquement |
| `OWNER_NAME` | Nom du propriétaire du projet | Configurée automatiquement |

### Application

| Variable | Description | Valeur |
|----------|-------------|--------|
| `VITE_APP_TITLE` | Titre de l'application affiché dans l'interface | `BilanCompetence.AI` |
| `VITE_APP_LOGO` | URL du logo de l'application | Configurée automatiquement |

### APIs Internes Manus

| Variable | Description | Valeur |
|----------|-------------|--------|
| `BUILT_IN_FORGE_API_URL` | URL des APIs internes Manus (LLM, storage, notifications) | Configurée automatiquement |
| `BUILT_IN_FORGE_API_KEY` | Clé API pour les APIs internes (côté serveur) | Configurée automatiquement |
| `VITE_FRONTEND_FORGE_API_KEY` | Clé API pour les APIs internes (côté frontend) | Configurée automatiquement |
| `VITE_FRONTEND_FORGE_API_URL` | URL des APIs internes pour le frontend | Configurée automatiquement |

### Analytics

| Variable | Description | Valeur |
|----------|-------------|--------|
| `VITE_ANALYTICS_ENDPOINT` | Endpoint pour l'analytics | Configurée automatiquement |
| `VITE_ANALYTICS_WEBSITE_ID` | ID du site pour l'analytics | Configurée automatiquement |

## 🔑 Variables API Externes (À Configurer Manuellement)

Ces variables doivent être configurées manuellement dans l'interface de gestion de Manus.

### 1. Google Gemini API (REQUIS)

**Statut** : ✅ Déjà configurée

L'API Google Gemini est utilisée pour toutes les fonctionnalités d'intelligence artificielle :
- Analyse automatique des compétences
- Recommandations de métiers personnalisées
- Suggestions de formations adaptées
- Identification des écarts de compétences
- Génération de documents de synthèse

| Variable | Valeur | Statut |
|----------|--------|--------|
| `GEMINI_API_KEY` | `AIzaSyB315p0xmgLbksBzqJr_OMNsyruCTgepEA` | ✅ Configurée |

**Comment l'utiliser** :
- Cette clé est déjà configurée dans votre projet
- Aucune action requise de votre part
- L'API est utilisée automatiquement lors des analyses IA

**Limites** :
- Quota quotidien : Varie selon votre compte Google Cloud
- Taux de requêtes : 60 requêtes par minute
- Taille maximale des prompts : 30 000 tokens

### 2. Resend API (REQUIS pour les notifications email)

**Statut** : ⚠️ À configurer manuellement

L'API Resend est utilisée pour envoyer des notifications par email aux bénéficiaires :
- Notification de nouveau message reçu
- Notification de séance planifiée
- Notification de document généré

| Variable | Valeur | Statut |
|----------|--------|--------|
| `RESEND_API_KEY` | `re_j299ogpf_EEAKZAoLJArch69r5tXmjVPs` | ⚠️ À configurer |

**Comment la configurer** :

1. Connectez-vous à votre projet BilanCompetence.AI
2. Cliquez sur l'icône **"Paramètres"** (Settings) dans le panneau de gestion (en haut à droite)
3. Naviguez vers l'onglet **"Secrets"**
4. Cliquez sur **"Ajouter une variable"**
5. Remplissez les champs :
   - **Nom** : `RESEND_API_KEY`
   - **Valeur** : `re_j299ogpf_EEAKZAoLJArch69r5tXmjVPs`
6. Cliquez sur **"Ajouter"**
7. L'application redémarrera automatiquement

**Vérification** :

Après configuration, vérifiez dans les logs du serveur :
```bash
# Vous devriez voir cette ligne
[Resend] Email service configured successfully
```

Si vous voyez cette erreur, la clé n'est pas encore prise en compte :
```bash
Error: Missing API key. Pass it to the constructor `new Resend("re_123")`
```

**Test d'envoi d'email** :

1. Connectez-vous en tant que consultant
2. Planifiez une séance avec un bénéficiaire
3. Vérifiez que le bénéficiaire reçoit un email de notification
4. Si aucun email n'est reçu, vérifiez les logs d'erreur dans le dashboard admin

**Dépannage** :

- **Erreur "Missing API key"** : La variable RESEND_API_KEY n'est pas configurée ou mal orthographiée
- **Erreur "Invalid API key"** : La clé API est incorrecte, vérifiez la valeur
- **Emails non reçus** : Vérifiez le dossier spam, ou vérifiez que l'email du bénéficiaire est valide
- **Quota dépassé** : Vous avez atteint la limite de 100 emails/jour (plan gratuit)

**Limites et Tarification** :

| Plan | Prix | Emails/mois | Taux d'envoi |
|------|------|-------------|-------------|
| Gratuit | 0€ | 3000 | 10/seconde |
| Pro | 20€ | 50 000 | 50/seconde |
| Enterprise | Sur devis | Illimité | 100/seconde |

**Note** : Le plan gratuit est largement suffisant pour démarrer (environ 100 emails/jour).

### 3. France Travail API (OPTIONNEL)

**Statut** : ⚠️ À configurer (optionnel mais recommandé)

L'API France Travail enrichit les recommandations avec des données du marché du travail :
- Offres d'emploi en temps réel
- Référentiel ROME 4.0 des métiers
- Compétences requises par métier
- Tendances du marché

| Variable | Valeur | Statut |
|----------|--------|--------|
| `FRANCE_TRAVAIL_CLIENT_ID` | À obtenir sur francetravail.io | ⚠️ À configurer |
| `FRANCE_TRAVAIL_CLIENT_SECRET` | À obtenir sur francetravail.io | ⚠️ À configurer |
| `FRANCE_TRAVAIL_SCOPE` | `api_offresdemploiv2 api_romev1 nomenclatureRome` | Optionnel (valeur par défaut) |

**Comment obtenir les credentials** :

Suivez le guide détaillé dans le fichier `FRANCE_TRAVAIL_SETUP.md` qui explique :
1. Comment créer un compte développeur France Travail
2. Comment créer une application et obtenir les credentials
3. Comment configurer les variables dans Manus
4. Comment vérifier que l'intégration fonctionne

**Vérification** :

Après configuration, vérifiez dans les logs du serveur :
```bash
# Avec credentials configurées
[France Travail API] Credentials configurées avec succès

# Sans credentials (mode dégradé)
[France Travail API] Credentials non configurées. Veuillez ajouter FRANCE_TRAVAIL_CLIENT_ID et FRANCE_TRAVAIL_CLIENT_SECRET dans vos variables d'environnement.
```

**Note** : L'application fonctionne sans ces credentials, mais les recommandations ne seront pas enrichies avec les données du marché du travail.

## ✅ Checklist de Configuration

Utilisez cette checklist pour vérifier que toutes les variables nécessaires sont configurées :

### Variables Système (Automatiques)
- [x] `DATABASE_URL` - Configurée automatiquement
- [x] `JWT_SECRET` - Configurée automatiquement
- [x] `OAUTH_SERVER_URL` - Configurée automatiquement
- [x] `VITE_OAUTH_PORTAL_URL` - Configurée automatiquement
- [x] `VITE_APP_ID` - Configurée automatiquement
- [x] `OWNER_OPEN_ID` - Configurée automatiquement
- [x] `OWNER_NAME` - Configurée automatiquement
- [x] `VITE_APP_TITLE` - Configurée automatiquement
- [x] `VITE_APP_LOGO` - Configurée automatiquement
- [x] `BUILT_IN_FORGE_API_URL` - Configurée automatiquement
- [x] `BUILT_IN_FORGE_API_KEY` - Configurée automatiquement
- [x] `VITE_FRONTEND_FORGE_API_KEY` - Configurée automatiquement
- [x] `VITE_FRONTEND_FORGE_API_URL` - Configurée automatiquement
- [x] `VITE_ANALYTICS_ENDPOINT` - Configurée automatiquement
- [x] `VITE_ANALYTICS_WEBSITE_ID` - Configurée automatiquement

### Variables API Externes (Manuelles)
- [x] `GEMINI_API_KEY` - ✅ Déjà configurée
- [ ] `RESEND_API_KEY` - ⚠️ À configurer manuellement
- [ ] `FRANCE_TRAVAIL_CLIENT_ID` - ⚠️ Optionnel
- [ ] `FRANCE_TRAVAIL_CLIENT_SECRET` - ⚠️ Optionnel
- [ ] `FRANCE_TRAVAIL_SCOPE` - ⚠️ Optionnel (valeur par défaut existe)

## 🔍 Vérification de la Configuration

### Méthode 1 : Via les logs du serveur

Après avoir configuré les variables, vérifiez les logs du serveur pour confirmer que tout est bien chargé :

```bash
# Messages de succès attendus
[OAuth] Initialized with baseURL: https://api.manus.im
[Gemini] API configured successfully
[Resend] Email service configured successfully
[France Travail API] Credentials configurées avec succès
Server running on http://localhost:3000/
```

### Méthode 2 : Via l'interface de gestion

1. Connectez-vous à votre projet
2. Allez dans **Settings → Secrets**
3. Vérifiez que toutes les variables requises sont listées
4. Les valeurs sont masquées pour des raisons de sécurité (c'est normal)

### Méthode 3 : Via les fonctionnalités

Testez chaque fonctionnalité pour vérifier que les APIs fonctionnent :

| Fonctionnalité | API Utilisée | Comment Tester |
|----------------|--------------|----------------|
| Analyse des compétences | Gemini | Créer un bilan et cliquer sur "Analyser avec IA" |
| Recommandations de métiers | Gemini + France Travail | Voir les recommandations dans un bilan |
| Notifications email | Resend | Envoyer un message ou planifier une séance |
| Génération de documents | Gemini | Générer un document de synthèse |

## 🚨 Dépannage

### Problème : "Missing API key" pour Resend

**Symptôme** :
```bash
Error: Missing API key. Pass it to the constructor `new Resend("re_123")`
```

**Solution** :
1. Vérifiez que `RESEND_API_KEY` est bien ajoutée dans Settings → Secrets
2. Vérifiez qu'il n'y a pas d'espaces avant/après la valeur
3. Redémarrez l'application (elle devrait redémarrer automatiquement)
4. Attendez 1-2 minutes que le redémarrage soit complet

### Problème : "API France Travail non configurée"

**Symptôme** :
```bash
[France Travail API] Credentials non configurées...
```

**Solution** :
- C'est normal si vous n'avez pas encore configuré les credentials
- L'application fonctionne en mode dégradé sans France Travail
- Suivez le guide `FRANCE_TRAVAIL_SETUP.md` pour activer l'intégration

### Problème : Erreur d'authentification Gemini

**Symptôme** :
```bash
Error: Invalid API key for Gemini
```

**Solution** :
1. Vérifiez que `GEMINI_API_KEY` est bien configurée
2. Vérifiez que la clé n'a pas expiré sur Google Cloud Console
3. Vérifiez que l'API Gemini est activée dans votre projet Google Cloud

## 📚 Ressources Supplémentaires

- **Guide d'activation France Travail** : `FRANCE_TRAVAIL_SETUP.md`
- **Documentation Gemini** : https://ai.google.dev/gemini-api/docs
- **Documentation Resend** : https://resend.com/docs
- **Documentation France Travail** : https://francetravail.io/

## 📞 Support

Si vous rencontrez des difficultés avec la configuration :

1. **Vérifiez les logs** : Les messages d'erreur sont généralement explicites
2. **Consultez la documentation** : Chaque API a sa propre documentation
3. **Testez les credentials** : Utilisez les outils de test fournis par chaque service
4. **Contactez le support** : En dernier recours, contactez le support de l'API concernée

---

✅ **Configuration complète !** Une fois toutes les variables configurées, votre plateforme BilanCompetence.AI est prête à être utilisée en production.
