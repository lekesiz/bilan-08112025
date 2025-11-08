// Configuration globale pour les tests
import { beforeAll, afterAll } from 'vitest';

beforeAll(() => {
  // Configuration avant tous les tests
  process.env.NODE_ENV = 'test';
});

afterAll(() => {
  // Nettoyage après tous les tests
});
