# 🔐 Guide des Security Headers - BilanCompetence.AI

Ce document décrit la configuration des headers de sécurité HTTP implémentés pour protéger l'application contre les vulnérabilités web courantes.

---

## 🎯 Objectifs de Sécurité

Les headers de sécurité HTTP permettent de :

1. **Prévenir les attaques XSS** (Cross-Site Scripting)
2. **Bloquer le clickjacking** via iframe injection
3. **Forcer HTTPS** en production
4. **Contrôler les ressources chargées** (CSP)
5. **Empêcher le MIME sniffing**
6. **Protéger contre les fuites d'informations**

---

## 📦 Implémentation avec Helmet.js

BilanCompetence.AI utilise **Helmet.js 8.x**, un middleware Express qui configure automatiquement les headers de sécurité.

### Installation

```bash
pnpm add helmet
```

### Fichier de Configuration

`server/_core/securityHeaders.ts` contient deux configurations :

- `configureSecurityHeaders()` : Configuration stricte pour la production
- `configureDevSecurityHeaders()` : Configuration permissive pour le développement

---

## 🛡️ Headers Configurés

### 1. Content-Security-Policy (CSP)

**Objectif** : Contrôler les ressources que le navigateur peut charger (scripts, styles, images, etc.)

**Configuration** :

```typescript
contentSecurityPolicy: {
  directives: {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://cdn.socket.io"],
    styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
    imgSrc: ["'self'", "data:", "blob:", "https:"],
    connectSrc: ["'self'", "wss:", "https://api.manus.im"],
    frameSrc: ["'none'"],
    objectSrc: ["'none'"],
  },
}
```

**Headers générés** :

```http
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.socket.io; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src 'self' wss: https://api.manus.im; frame-src 'none'; object-src 'none'
```

**Directives Expliquées** :

| Directive | Valeur | Raison |
|-----------|--------|--------|
| `defaultSrc` | `'self'` | Par défaut, charger uniquement depuis l'origine |
| `scriptSrc` | `'unsafe-inline'`, `'unsafe-eval'` | Nécessaire pour React et Vite HMR |
| `styleSrc` | `'unsafe-inline'` | Nécessaire pour Tailwind CSS |
| `imgSrc` | `https:` | Permet les images depuis S3 et CDN |
| `connectSrc` | `wss:` | Permet WebSocket pour Socket.io |
| `frameSrc` | `'none'` | Bloque l'embedding dans des iframes |

**⚠️ Note** : `'unsafe-inline'` et `'unsafe-eval'` réduisent la sécurité mais sont nécessaires pour React. En production, envisager d'utiliser des nonces ou des hashes.

---

### 2. Cross-Origin-Embedder-Policy (COEP)

**Objectif** : Contrôler l'embedding de ressources cross-origin

**Configuration** :

```typescript
crossOriginEmbedderPolicy: false // Désactivé pour compatibilité S3
```

**Raison** : Les images S3 sont servies depuis un domaine différent. Activer COEP nécessiterait de configurer CORS sur S3.

---

### 3. Cross-Origin-Opener-Policy (COOP)

**Objectif** : Isoler le contexte de navigation

**Configuration** :

```typescript
crossOriginOpenerPolicy: { policy: "same-origin" }
```

**Header généré** :

```http
Cross-Origin-Opener-Policy: same-origin
```

**Effet** : Empêche les fenêtres ouvertes via `window.open()` d'accéder au contexte d'origine.

---

### 4. Cross-Origin-Resource-Policy (CORP)

**Objectif** : Contrôler qui peut charger les ressources

**Configuration** :

```typescript
crossOriginResourcePolicy: { policy: "cross-origin" }
```

**Header généré** :

```http
Cross-Origin-Resource-Policy: cross-origin
```

**Raison** : Permet le chargement de ressources depuis S3 et autres CDN.

---

### 5. DNS Prefetch Control

**Objectif** : Contrôler la résolution DNS préalable

**Configuration** :

```typescript
dnsPrefetchControl: { allow: true }
```

**Header généré** :

```http
X-DNS-Prefetch-Control: on
```

**Effet** : Autorise le navigateur à résoudre les DNS à l'avance pour améliorer les performances.

---

### 6. Frameguard (X-Frame-Options)

**Objectif** : Protéger contre le clickjacking

**Configuration** :

```typescript
frameguard: { action: "deny" }
```

**Header généré** :

```http
X-Frame-Options: DENY
```

**Effet** : Empêche l'application d'être chargée dans une iframe.

---

### 7. Hide Powered-By

**Objectif** : Cacher la technologie utilisée

**Configuration** :

```typescript
hidePoweredBy: true
```

**Effet** : Supprime le header `X-Powered-By: Express` pour réduire la surface d'attaque.

---

### 8. HSTS (HTTP Strict Transport Security)

**Objectif** : Forcer HTTPS

**Configuration (Production uniquement)** :

```typescript
hsts: {
  maxAge: 31536000, // 1 an
  includeSubDomains: true,
  preload: true,
}
```

**Header généré** :

```http
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
```

**Effet** :
- Force le navigateur à utiliser HTTPS pendant 1 an
- S'applique à tous les sous-domaines
- Éligible pour la liste de préchargement HSTS des navigateurs

**⚠️ Important** : Activer uniquement en production avec un certificat SSL valide.

---

### 9. IE No Open

**Objectif** : Empêcher IE d'exécuter des téléchargements dans le contexte du site

**Configuration** :

```typescript
ieNoOpen: true
```

**Header généré** :

```http
X-Download-Options: noopen
```

**Effet** : Force IE à télécharger les fichiers au lieu de les ouvrir directement.

---

### 10. No Sniff (X-Content-Type-Options)

**Objectif** : Empêcher le MIME sniffing

**Configuration** :

```typescript
noSniff: true
```

**Header généré** :

```http
X-Content-Type-Options: nosniff
```

**Effet** : Force le navigateur à respecter le `Content-Type` déclaré, empêchant l'exécution de scripts déguisés.

---

### 11. Origin Agent Cluster

**Objectif** : Isoler les origines dans des clusters séparés

**Configuration** :

```typescript
originAgentCluster: true
```

**Header généré** :

```http
Origin-Agent-Cluster: ?1
```

**Effet** : Améliore l'isolation entre les origines pour prévenir les attaques Spectre.

---

### 12. Referrer Policy

**Objectif** : Contrôler les informations de référent envoyées

**Configuration** :

```typescript
referrerPolicy: { policy: "strict-origin-when-cross-origin" }
```

**Header généré** :

```http
Referrer-Policy: strict-origin-when-cross-origin
```

**Effet** :
- Envoie l'origine complète pour les requêtes same-origin
- Envoie uniquement l'origine (sans path) pour les requêtes cross-origin HTTPS
- N'envoie rien pour les requêtes HTTPS → HTTP

---

### 13. X-XSS-Protection

**Objectif** : Activer la protection XSS des navigateurs (déprécié mais toujours utile)

**Configuration** :

```typescript
xXssProtection: true
```

**Header généré** :

```http
X-XSS-Protection: 0
```

**Note** : Helmet 8.x définit cette valeur à `0` car la protection XSS des navigateurs est obsolète et peut introduire des vulnérabilités. CSP est la solution moderne.

---

## 🎨 Headers Personnalisés Supplémentaires

### Permissions Policy

**Objectif** : Contrôler l'accès aux APIs du navigateur

**Configuration** :

```typescript
res.setHeader(
  'Permissions-Policy',
  [
    'camera=()',
    'microphone=()',
    'geolocation=()',
    'payment=()',
    'usb=()',
  ].join(', ')
);
```

**Header généré** :

```http
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
```

**Effet** : Désactive l'accès à la caméra, micro, géolocalisation, API de paiement, et USB.

---

### Cache-Control pour les API

**Objectif** : Empêcher la mise en cache des réponses API sensibles

**Configuration** :

```typescript
if (req.path.startsWith('/api')) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
}
```

**Headers générés** :

```http
Cache-Control: no-store, no-cache, must-revalidate, private
Pragma: no-cache
Expires: 0
```

**Effet** : Force le navigateur à toujours demander les données fraîches au serveur pour les routes `/api/*`.

---

## 🧪 Tests des Security Headers

### Test Manuel avec cURL

```bash
# Tester les headers de sécurité
curl -I https://bilancompetence.ai

# Vérifier un header spécifique
curl -I https://bilancompetence.ai | grep -i "strict-transport-security"
```

### Test avec securityheaders.com

1. Visiter https://securityheaders.com
2. Entrer l'URL de BilanCompetence.AI
3. Analyser le score et les recommandations

**Score cible** : A ou A+

---

### Test avec Mozilla Observatory

1. Visiter https://observatory.mozilla.org
2. Scanner l'URL de BilanCompetence.AI
3. Vérifier les résultats

**Score cible** : 90+ / 100

---

### Test Automatisé avec Vitest

```typescript
// tests/securityHeaders.test.ts
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../server/_core/index';

describe('Security Headers', () => {
  it('should set X-Frame-Options to DENY', async () => {
    const res = await request(app).get('/');
    expect(res.headers['x-frame-options']).toBe('DENY');
  });

  it('should set X-Content-Type-Options to nosniff', async () => {
    const res = await request(app).get('/');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('should set Referrer-Policy', async () => {
    const res = await request(app).get('/');
    expect(res.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  });

  it('should set Content-Security-Policy', async () => {
    const res = await request(app).get('/');
    expect(res.headers['content-security-policy']).toContain("default-src 'self'");
  });

  it('should set Permissions-Policy', async () => {
    const res = await request(app).get('/');
    expect(res.headers['permissions-policy']).toContain('camera=()');
  });

  it('should not cache API responses', async () => {
    const res = await request(app).get('/api/trpc/auth.me');
    expect(res.headers['cache-control']).toContain('no-store');
  });
});
```

---

## 🔧 Configuration Avancée

### CSP avec Nonces (Recommandé pour Production)

Pour éliminer `'unsafe-inline'`, utiliser des nonces :

```typescript
// Générer un nonce unique par requête
app.use((req, res, next) => {
  res.locals.cspNonce = crypto.randomBytes(16).toString('base64');
  next();
});

// Configurer CSP avec nonce
contentSecurityPolicy: {
  directives: {
    scriptSrc: ["'self'", (req, res) => `'nonce-${res.locals.cspNonce}'`],
  },
}

// Dans le HTML
<script nonce="<%= cspNonce %>">...</script>
```

---

### CSP Reporting

Pour monitorer les violations CSP :

```typescript
contentSecurityPolicy: {
  directives: {
    // ... autres directives
    reportUri: '/api/csp-report',
  },
}

// Endpoint pour recevoir les rapports
app.post('/api/csp-report', express.json({ type: 'application/csp-report' }), (req, res) => {
  console.warn('[CSP Violation]', req.body);
  res.status(204).end();
});
```

---

### HSTS Preload

Pour ajouter le domaine à la liste de préchargement HSTS :

1. Activer HSTS avec `preload: true`
2. Soumettre le domaine sur https://hstspreload.org
3. Attendre l'inclusion dans les navigateurs (plusieurs mois)

**⚠️ Attention** : Le préchargement est difficile à annuler. S'assurer que HTTPS est stable avant de soumettre.

---

## 📊 Monitoring et Alertes

### Vérification Périodique

Créer un script de vérification automatique :

```bash
#!/bin/bash
# check-security-headers.sh

URL="https://bilancompetence.ai"
REQUIRED_HEADERS=(
  "strict-transport-security"
  "x-frame-options"
  "x-content-type-options"
  "referrer-policy"
  "permissions-policy"
)

for header in "${REQUIRED_HEADERS[@]}"; do
  if curl -sI "$URL" | grep -iq "$header"; then
    echo "✅ $header présent"
  else
    echo "❌ $header manquant"
    exit 1
  fi
done

echo "✅ Tous les headers de sécurité sont présents"
```

---

### Intégration CI/CD

Ajouter la vérification dans le pipeline :

```yaml
# .github/workflows/security-check.yml
name: Security Headers Check

on:
  push:
    branches: [main]
  schedule:
    - cron: '0 0 * * 0' # Hebdomadaire

jobs:
  check-headers:
    runs-on: ubuntu-latest
    steps:
      - name: Check Security Headers
        run: |
          bash check-security-headers.sh
```

---

## 🚨 Troubleshooting

### Problème : CSP bloque les scripts inline

**Symptôme** : Erreurs dans la console du navigateur

```
Refused to execute inline script because it violates the following Content Security Policy directive: "script-src 'self'"
```

**Solution** :
1. Utiliser des nonces (recommandé)
2. Ajouter `'unsafe-inline'` temporairement (moins sécurisé)
3. Externaliser les scripts inline dans des fichiers `.js`

---

### Problème : Images S3 bloquées par CORS

**Symptôme** : Images ne se chargent pas

**Solution** :
1. Configurer CORS sur le bucket S3
2. Ajouter `crossOriginResourcePolicy: { policy: "cross-origin" }`

---

### Problème : WebSocket bloqué par CSP

**Symptôme** : Socket.io ne se connecte pas

**Solution** :
Ajouter `wss:` à `connectSrc` :

```typescript
connectSrc: ["'self'", "wss:"]
```

---

## 📚 Ressources et Références

- **Helmet.js Documentation** : https://helmetjs.github.io/
- **MDN Security Headers** : https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers#security
- **OWASP Secure Headers Project** : https://owasp.org/www-project-secure-headers/
- **CSP Evaluator** : https://csp-evaluator.withgoogle.com/
- **Security Headers Scanner** : https://securityheaders.com/
- **Mozilla Observatory** : https://observatory.mozilla.org/

---

## ✅ Checklist de Déploiement

- [x] Installer Helmet.js
- [x] Configurer les security headers
- [x] Tester en développement
- [ ] Activer HSTS en production (après validation SSL)
- [ ] Tester avec securityheaders.com
- [ ] Tester avec Mozilla Observatory
- [ ] Configurer CSP Reporting
- [ ] Ajouter la vérification dans le CI/CD
- [ ] Documenter les headers personnalisés
- [ ] Former l'équipe aux bonnes pratiques

---

## 🎯 Score de Sécurité Attendu

| Outil | Score Actuel | Score Cible |
|-------|--------------|-------------|
| **securityheaders.com** | B | A+ |
| **Mozilla Observatory** | 75/100 | 90+/100 |
| **SSL Labs** | A | A+ |

**Améliorations pour atteindre A+** :
1. Activer HSTS avec preload
2. Éliminer `'unsafe-inline'` de CSP avec nonces
3. Activer Subresource Integrity (SRI) pour les CDN

---

**Document créé le** : 8 novembre 2025  
**Version du projet** : 3f795201  
**Prochaine révision** : Après déploiement en production et scan de sécurité
