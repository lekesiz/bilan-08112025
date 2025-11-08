import helmet from 'helmet';
import type { Express } from 'express';

/**
 * Configuration des headers de sécurité avec Helmet.js
 * 
 * Helmet aide à sécuriser les applications Express en définissant divers headers HTTP.
 * Cette configuration est adaptée pour BilanCompetence.AI.
 */

export function configureSecurityHeaders(app: Express) {
  // Configuration Helmet avec options personnalisées
  app.use(
    helmet({
      // Content Security Policy - Contrôle les ressources que le navigateur peut charger
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: [
            "'self'",
            "'unsafe-inline'", // Nécessaire pour React et les scripts inline
            "'unsafe-eval'",   // Nécessaire pour le dev mode (Vite HMR)
            "https://cdn.socket.io", // Socket.io CDN
          ],
          styleSrc: [
            "'self'",
            "'unsafe-inline'", // Nécessaire pour Tailwind et les styles inline
            "https://fonts.googleapis.com",
          ],
          fontSrc: [
            "'self'",
            "https://fonts.gstatic.com",
            "data:",
          ],
          imgSrc: [
            "'self'",
            "data:",
            "blob:",
            "https:", // Permet les images depuis S3 et autres CDN
          ],
          connectSrc: [
            "'self'",
            "wss:", // WebSocket pour Socket.io
            "https://api.manus.im", // API Manus OAuth
            process.env.VITE_FRONTEND_FORGE_API_URL || "",
          ].filter(Boolean),
          frameSrc: ["'none'"], // Empêche l'embedding dans des iframes
          objectSrc: ["'none'"], // Empêche les plugins (Flash, etc.)
          upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null,
        },
      },

      // Cross-Origin-Embedder-Policy
      crossOriginEmbedderPolicy: false, // Désactivé pour compatibilité avec les images S3

      // Cross-Origin-Opener-Policy
      crossOriginOpenerPolicy: { policy: "same-origin" },

      // Cross-Origin-Resource-Policy
      crossOriginResourcePolicy: { policy: "cross-origin" }, // Permet le chargement de ressources cross-origin (S3)

      // DNS Prefetch Control - Contrôle la résolution DNS préalable
      dnsPrefetchControl: { allow: true },

      // Frameguard - Protection contre le clickjacking
      frameguard: { action: "deny" },

      // Hide Powered-By - Cache le header X-Powered-By
      hidePoweredBy: true,

      // HSTS - Force HTTPS (uniquement en production)
      hsts: process.env.NODE_ENV === 'production' ? {
        maxAge: 31536000, // 1 an
        includeSubDomains: true,
        preload: true,
      } : false,

      // IE No Open - Empêche IE d'exécuter des téléchargements dans le contexte du site
      ieNoOpen: true,

      // No Sniff - Empêche le MIME sniffing
      noSniff: true,

      // Origin Agent Cluster - Isole les origines dans des clusters séparés
      originAgentCluster: true,

      // Permitted Cross-Domain Policies - Contrôle les politiques cross-domain
      permittedCrossDomainPolicies: { permittedPolicies: "none" },

      // Referrer Policy - Contrôle les informations de référent envoyées
      referrerPolicy: { policy: "strict-origin-when-cross-origin" },

      // X-XSS-Protection - Protection XSS (déprécié mais toujours utile pour anciens navigateurs)
      xXssProtection: true,
    })
  );

  // Headers personnalisés supplémentaires
  app.use((req, res, next) => {
    // Permissions Policy (anciennement Feature Policy)
    res.setHeader(
      'Permissions-Policy',
      [
        'camera=()',           // Pas d'accès caméra
        'microphone=()',       // Pas d'accès micro
        'geolocation=()',      // Pas d'accès géolocalisation
        'payment=()',          // Pas d'API de paiement
        'usb=()',              // Pas d'accès USB
        'magnetometer=()',     // Pas d'accès magnétomètre
        'accelerometer=()',    // Pas d'accès accéléromètre
        'gyroscope=()',        // Pas d'accès gyroscope
      ].join(', ')
    );

    // Cache-Control pour les ressources sensibles
    if (req.path.startsWith('/api')) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }

    next();
  });

  console.log('[Security] Headers de sécurité configurés avec Helmet.js');
}

/**
 * Configuration CSP spécifique pour le développement
 * Plus permissive pour permettre le HMR de Vite
 */
export function configureDevSecurityHeaders(app: Express) {
  app.use(
    helmet({
      contentSecurityPolicy: false, // Désactivé en dev pour Vite HMR
      crossOriginEmbedderPolicy: false,
      hsts: false, // Pas de HTTPS forcé en dev
    })
  );

  console.log('[Security] Headers de sécurité (mode développement) configurés');
}
