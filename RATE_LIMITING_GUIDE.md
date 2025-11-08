# 🚦 Guide du Rate Limiting - BilanCompetence.AI

Ce document décrit la politique de rate limiting implémentée pour protéger l'API contre les abus et garantir une utilisation équitable des ressources.

---

## 📊 Vue d'Ensemble

Le rate limiting est une technique de protection qui limite le nombre de requêtes qu'un utilisateur peut effectuer dans une période donnée. BilanCompetence.AI utilise **express-rate-limit** pour implémenter cette protection.

### Avantages du Rate Limiting

- **Protection contre les abus** : Empêche les attaques par force brute et les tentatives de déni de service (DoS)
- **Équité des ressources** : Garantit que tous les utilisateurs ont un accès équitable à l'API
- **Contrôle des coûts** : Limite les appels aux services externes payants (Google Gemini, Resend, etc.)
- **Stabilité du système** : Prévient la surcharge du serveur et de la base de données

---

## 🔧 Configuration des Limiteurs

### 1. Limiteur Général (API)

**Endpoint** : `/api/*` (toutes les routes API)

| Paramètre | Valeur |
|-----------|--------|
| **Fenêtre temporelle** | 15 minutes |
| **Limite** | 100 requêtes |
| **Clé** | Adresse IP (IPv4/IPv6) |
| **Code HTTP** | 429 Too Many Requests |

**Utilisation** :
- Appliqué automatiquement à toutes les routes sous `/api`
- Protège contre les requêtes excessives générales

**Exemple de réponse en cas de dépassement** :
```json
{
  "error": "Trop de requêtes",
  "message": "Vous avez dépassé la limite de requêtes autorisées. Veuillez réessayer plus tard.",
  "retryAfter": "900"
}
```

**Headers retournés** :
- `RateLimit-Limit: 100`
- `RateLimit-Remaining: 0`
- `RateLimit-Reset: 1699456789`
- `Retry-After: 900` (en secondes)

---

### 2. Limiteur d'Authentification

**Endpoint** : Routes d'authentification OAuth

| Paramètre | Valeur |
|-----------|--------|
| **Fenêtre temporelle** | 15 minutes |
| **Limite** | 5 tentatives |
| **Clé** | Adresse IP |
| **Mode** | Ne compte que les échecs |
| **Code HTTP** | 429 Too Many Requests |

**Utilisation** :
- Protection contre les attaques par force brute sur les comptes
- Seules les tentatives échouées sont comptabilisées

**Exemple de réponse** :
```json
{
  "error": "Trop de tentatives de connexion",
  "message": "Vous avez dépassé le nombre de tentatives de connexion autorisées. Veuillez réessayer dans 15 minutes.",
  "retryAfter": "900"
}
```

---

### 3. Limiteur d'Analyses IA (Google Gemini)

**Endpoint** : Procédures tRPC utilisant Google Gemini

| Paramètre | Valeur |
|-----------|--------|
| **Fenêtre temporelle** | 1 heure |
| **Limite** | 10 requêtes |
| **Clé** | ID utilisateur (ou IP si non authentifié) |
| **Code HTTP** | 429 Too Many Requests |

**Utilisation** :
- Limite les analyses IA coûteuses
- Protège contre l'épuisement des quotas Google Gemini
- Appliqué aux endpoints :
  - `competence.analyzeWithAI`
  - `recommendation.generateWithAI`
  - Autres procédures utilisant `invokeLLM()`

**Exemple de réponse** :
```json
{
  "error": "Limite de requêtes IA atteinte",
  "message": "Vous avez atteint la limite d'analyses IA pour cette heure. Veuillez réessayer plus tard.",
  "retryAfter": "3600"
}
```

**Recommandation** : Informer les utilisateurs de cette limite dans l'interface pour éviter la frustration.

---

### 4. Limiteur d'Uploads de Fichiers

**Endpoint** : Routes d'upload (photos de profil, documents)

| Paramètre | Valeur |
|-----------|--------|
| **Fenêtre temporelle** | 1 heure |
| **Limite** | 20 uploads |
| **Clé** | ID utilisateur (ou IP) |
| **Code HTTP** | 429 Too Many Requests |

**Utilisation** :
- Limite les uploads vers S3
- Prévient l'abus de stockage
- Appliqué aux endpoints :
  - `user.uploadPhoto`
  - Autres procédures d'upload

**Exemple de réponse** :
```json
{
  "error": "Limite d'uploads atteinte",
  "message": "Vous avez atteint la limite d'uploads pour cette heure. Veuillez réessayer plus tard.",
  "retryAfter": "3600"
}
```

---

### 5. Limiteur de Génération de Documents PDF

**Endpoint** : Génération de documents de synthèse et plans d'action

| Paramètre | Valeur |
|-----------|--------|
| **Fenêtre temporelle** | 1 heure |
| **Limite** | 15 générations |
| **Clé** | ID utilisateur (ou IP) |
| **Code HTTP** | 429 Too Many Requests |

**Utilisation** :
- Limite les générations de PDF (opération coûteuse)
- Appliqué aux endpoints :
  - `document.generateSynthesis`
  - `document.generateActionPlan`

**Exemple de réponse** :
```json
{
  "error": "Limite de génération de documents atteinte",
  "message": "Vous avez atteint la limite de génération de documents pour cette heure. Veuillez réessayer plus tard.",
  "retryAfter": "3600"
}
```

---

### 6. Limiteur d'Exports Excel

**Endpoint** : Exports de données en format Excel

| Paramètre | Valeur |
|-----------|--------|
| **Fenêtre temporelle** | 1 heure |
| **Limite** | 10 exports |
| **Clé** | ID utilisateur (ou IP) |
| **Code HTTP** | 429 Too Many Requests |

**Utilisation** :
- Limite les exports de données (opération lourde)
- Appliqué aux endpoints :
  - `admin.exportBilans`
  - `admin.exportUsers`
  - `admin.exportStats`
  - `admin.exportLogs`
  - `admin.exportQualiopi`

**Exemple de réponse** :
```json
{
  "error": "Limite d'exports atteinte",
  "message": "Vous avez atteint la limite d'exports pour cette heure. Veuillez réessayer plus tard.",
  "retryAfter": "3600"
}
```

---

## 🔑 Stratégie de Clés (Key Generation)

### Utilisateurs Authentifiés
Pour les utilisateurs connectés, la clé est basée sur **l'ID utilisateur** :
- Plus précis que l'IP
- Évite les problèmes de NAT (plusieurs utilisateurs derrière la même IP)
- Permet un suivi individuel des quotas

### Utilisateurs Non Authentifiés
Pour les utilisateurs non connectés, la clé est basée sur **l'adresse IP** :
- Supporte IPv4 et IPv6 (via `ipKeyGenerator`)
- Normalise les adresses IPv6 pour éviter les contournements
- Fallback sur `'unknown'` si l'IP n'est pas disponible

---

## 📈 Headers de Rate Limiting

Chaque réponse API inclut des headers informatifs :

### Headers Standard (RFC 6585)

| Header | Description | Exemple |
|--------|-------------|---------|
| `RateLimit-Limit` | Nombre maximum de requêtes autorisées | `100` |
| `RateLimit-Remaining` | Nombre de requêtes restantes | `42` |
| `RateLimit-Reset` | Timestamp Unix de réinitialisation | `1699456789` |
| `Retry-After` | Temps d'attente en secondes (si dépassé) | `900` |

### Exemple de Headers
```http
HTTP/1.1 200 OK
RateLimit-Limit: 100
RateLimit-Remaining: 42
RateLimit-Reset: 1699456789
Content-Type: application/json
```

### En Cas de Dépassement
```http
HTTP/1.1 429 Too Many Requests
RateLimit-Limit: 100
RateLimit-Remaining: 0
RateLimit-Reset: 1699456789
Retry-After: 900
Content-Type: application/json

{
  "error": "Trop de requêtes",
  "message": "Vous avez dépassé la limite de requêtes autorisées. Veuillez réessayer plus tard.",
  "retryAfter": "900"
}
```

---

## 🛠️ Implémentation Technique

### Fichier : `server/_core/rateLimiter.ts`

```typescript
import rateLimit, { ipKeyGenerator } from 'express-rate-limit';

export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    return ipKeyGenerator(ip);
  },
  handler: (req, res) => {
    res.status(429).json({
      error: 'Trop de requêtes',
      message: 'Vous avez dépassé la limite de requêtes autorisées.',
      retryAfter: res.getHeader('Retry-After')
    });
  }
});
```

### Application dans Express

```typescript
// server/_core/index.ts
import { generalLimiter } from './rateLimiter';

app.use('/api', generalLimiter);
```

---

## 🧪 Tests du Rate Limiting

### Test Manuel avec cURL

```bash
# Tester le limiteur général (100 requêtes / 15 min)
for i in {1..105}; do
  curl -i http://localhost:3000/api/trpc/auth.me
  echo "Requête $i"
done

# Vérifier les headers
curl -i http://localhost:3000/api/trpc/auth.me | grep RateLimit
```

### Test Automatisé avec Vitest

```typescript
// tests/rateLimiter.test.ts
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../server/_core/index';

describe('Rate Limiting', () => {
  it('should allow 100 requests within 15 minutes', async () => {
    for (let i = 0; i < 100; i++) {
      const res = await request(app).get('/api/trpc/auth.me');
      expect(res.status).toBe(200);
    }
  });

  it('should block 101st request with 429', async () => {
    const res = await request(app).get('/api/trpc/auth.me');
    expect(res.status).toBe(429);
    expect(res.body.error).toBe('Trop de requêtes');
  });

  it('should include rate limit headers', async () => {
    const res = await request(app).get('/api/trpc/auth.me');
    expect(res.headers['ratelimit-limit']).toBeDefined();
    expect(res.headers['ratelimit-remaining']).toBeDefined();
    expect(res.headers['ratelimit-reset']).toBeDefined();
  });
});
```

---

## 📊 Monitoring et Analytics

### Logs de Rate Limiting

Les dépassements de limite sont automatiquement loggés :

```typescript
// Ajouter un logger personnalisé
export const generalLimiter = rateLimit({
  // ... config
  handler: (req, res) => {
    console.warn(`[Rate Limit] IP ${req.ip} a dépassé la limite`);
    // Optionnel : enregistrer dans activity_logs
    res.status(429).json({ error: 'Trop de requêtes' });
  }
});
```

### Métriques Recommandées

- **Nombre de 429 par heure** : Indicateur d'abus potentiel
- **IPs bloquées fréquemment** : Identifier les bots ou attaquants
- **Endpoints les plus limités** : Optimiser les quotas

---

## ⚙️ Configuration Avancée

### Ajuster les Limites en Production

Les limites peuvent être ajustées via des variables d'environnement :

```typescript
// server/_core/rateLimiter.ts
export const generalLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
  max: parseInt(process.env.RATE_LIMIT_MAX || '100'),
  // ...
});
```

```bash
# .env
RATE_LIMIT_WINDOW_MS=900000  # 15 minutes
RATE_LIMIT_MAX=100           # 100 requêtes
```

### Whitelist d'IPs

Pour exclure certaines IPs (monitoring, tests) :

```typescript
export const generalLimiter = rateLimit({
  // ...
  skip: (req) => {
    const whitelist = ['127.0.0.1', '::1', '10.0.0.1'];
    return whitelist.includes(req.ip || '');
  }
});
```

### Limiteurs Personnalisés par Rôle

```typescript
export const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500, // Limite plus élevée pour les admins
  keyGenerator: (req) => {
    const user = (req as any).user;
    if (user?.role === 'admin') return `admin-${user.id}`;
    return ipKeyGenerator(req.ip || 'unknown');
  }
});
```

---

## 🚨 Gestion des Erreurs Côté Client

### Détecter les Erreurs 429

```typescript
// client/src/lib/trpc.ts
import { toast } from 'sonner';

export const trpc = createTRPCReact<AppRouter>({
  // ...
  onError: (error) => {
    if (error.data?.httpStatus === 429) {
      const retryAfter = error.data?.retryAfter || 'quelques minutes';
      toast.error(`Trop de requêtes. Réessayez dans ${retryAfter}.`);
    }
  }
});
```

### Afficher un Message Informatif

```tsx
// client/src/components/RateLimitWarning.tsx
export function RateLimitWarning({ retryAfter }: { retryAfter: number }) {
  const minutes = Math.ceil(retryAfter / 60);
  
  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
      <p className="text-yellow-800">
        Vous avez atteint la limite de requêtes autorisées.
        Veuillez réessayer dans {minutes} minute{minutes > 1 ? 's' : ''}.
      </p>
    </div>
  );
}
```

---

## 📚 Références

- **express-rate-limit** : https://github.com/express-rate-limit/express-rate-limit
- **RFC 6585** (429 Too Many Requests) : https://tools.ietf.org/html/rfc6585
- **OWASP Rate Limiting** : https://cheatsheetseries.owasp.org/cheatsheets/Denial_of_Service_Cheat_Sheet.html

---

## 🎯 Résumé des Limites

| Limiteur | Fenêtre | Limite | Clé | Endpoints |
|----------|---------|--------|-----|-----------|
| **Général** | 15 min | 100 | IP | `/api/*` |
| **Auth** | 15 min | 5 | IP | OAuth routes |
| **IA** | 1 heure | 10 | User ID | Gemini API |
| **Upload** | 1 heure | 20 | User ID | S3 uploads |
| **PDF** | 1 heure | 15 | User ID | Document generation |
| **Export** | 1 heure | 10 | User ID | Excel exports |

---

**Document créé le** : 8 novembre 2025  
**Version du projet** : 3f795201  
**Prochaine révision** : Après analyse des métriques de production
