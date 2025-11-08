import rateLimit, { ipKeyGenerator } from 'express-rate-limit';
import type { Request, Response } from 'express';

/**
 * Configuration du rate limiting pour protéger l'API contre les abus
 * 
 * Limites par défaut :
 * - API générale : 100 requêtes par 15 minutes
 * - Authentification : 5 tentatives par 15 minutes
 * - Génération IA : 10 requêtes par heure
 * - Upload de fichiers : 20 uploads par heure
 */

/**
 * Rate limiter général pour toutes les routes API
 * 100 requêtes par 15 minutes par IP
 */
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limite de 100 requêtes par fenêtre
  message: {
    error: 'Trop de requêtes depuis cette IP, veuillez réessayer dans 15 minutes.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true, // Retourne les headers `RateLimit-*`
  legacyHeaders: false, // Désactive les headers `X-RateLimit-*`
  // Fonction pour générer la clé (supporte IPv4 et IPv6)
  keyGenerator: (req: Request) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    return ipKeyGenerator(ip);
  },
  // Handler personnalisé pour les erreurs
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      error: 'Trop de requêtes',
      message: 'Vous avez dépassé la limite de requêtes autorisées. Veuillez réessayer plus tard.',
      retryAfter: res.getHeader('Retry-After')
    });
  }
});

/**
 * Rate limiter strict pour les routes d'authentification
 * 5 tentatives par 15 minutes par IP
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limite de 5 tentatives
  message: {
    error: 'Trop de tentatives de connexion, veuillez réessayer dans 15 minutes.',
    retryAfter: '15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true, // Ne compte que les échecs
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      error: 'Trop de tentatives de connexion',
      message: 'Vous avez dépassé le nombre de tentatives de connexion autorisées. Veuillez réessayer dans 15 minutes.',
      retryAfter: res.getHeader('Retry-After')
    });
  }
});

/**
 * Rate limiter pour les requêtes IA (Google Gemini)
 * 10 requêtes par heure par utilisateur
 */
export const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 heure
  max: 10, // Limite de 10 requêtes IA
  message: {
    error: 'Limite de requêtes IA atteinte, veuillez réessayer dans 1 heure.',
    retryAfter: '1 heure'
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Utiliser l'ID utilisateur si disponible, sinon l'IP
  keyGenerator: (req: Request) => {
    const user = (req as any).user;
    if (user?.id) return user.id.toString();
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    return ipKeyGenerator(ip);
  },
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      error: 'Limite de requêtes IA atteinte',
      message: 'Vous avez atteint la limite d\'analyses IA pour cette heure. Veuillez réessayer plus tard.',
      retryAfter: res.getHeader('Retry-After')
    });
  }
});

/**
 * Rate limiter pour les uploads de fichiers
 * 20 uploads par heure par utilisateur
 */
export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 heure
  max: 20, // Limite de 20 uploads
  message: {
    error: 'Limite d\'uploads atteinte, veuillez réessayer dans 1 heure.',
    retryAfter: '1 heure'
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    const user = (req as any).user;
    return user?.id?.toString() || req.ip || 'unknown';
  },
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      error: 'Limite d\'uploads atteinte',
      message: 'Vous avez atteint la limite d\'uploads pour cette heure. Veuillez réessayer plus tard.',
      retryAfter: res.getHeader('Retry-After')
    });
  }
});

/**
 * Rate limiter pour la génération de documents PDF
 * 15 générations par heure par utilisateur
 */
export const pdfLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 heure
  max: 15, // Limite de 15 générations
  message: {
    error: 'Limite de génération de documents atteinte, veuillez réessayer dans 1 heure.',
    retryAfter: '1 heure'
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    const user = (req as any).user;
    return user?.id?.toString() || req.ip || 'unknown';
  },
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      error: 'Limite de génération de documents atteinte',
      message: 'Vous avez atteint la limite de génération de documents pour cette heure. Veuillez réessayer plus tard.',
      retryAfter: res.getHeader('Retry-After')
    });
  }
});

/**
 * Rate limiter pour les exports Excel
 * 10 exports par heure par utilisateur
 */
export const exportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 heure
  max: 10, // Limite de 10 exports
  message: {
    error: 'Limite d\'exports atteinte, veuillez réessayer dans 1 heure.',
    retryAfter: '1 heure'
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    const user = (req as any).user;
    return user?.id?.toString() || req.ip || 'unknown';
  },
  handler: (req: Request, res: Response) => {
    res.status(429).json({
      error: 'Limite d\'exports atteinte',
      message: 'Vous avez atteint la limite d\'exports pour cette heure. Veuillez réessayer plus tard.',
      retryAfter: res.getHeader('Retry-After')
    });
  }
});

/**
 * Configuration des headers de rate limiting
 * 
 * Headers retournés :
 * - RateLimit-Limit : Nombre maximum de requêtes autorisées
 * - RateLimit-Remaining : Nombre de requêtes restantes
 * - RateLimit-Reset : Timestamp de réinitialisation du compteur
 * - Retry-After : Temps d'attente avant de pouvoir réessayer (en cas de dépassement)
 */
