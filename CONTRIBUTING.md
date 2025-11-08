# Guide de Contribution

Merci de votre intérêt pour contribuer à BilanCompetence.AI ! Ce document fournit les lignes directrices pour contribuer au projet.

---

## Table des Matières

- [Code de Conduite](#code-de-conduite)
- [Comment Contribuer](#comment-contribuer)
- [Processus de Développement](#processus-de-développement)
- [Standards de Code](#standards-de-code)
- [Processus de Pull Request](#processus-de-pull-request)
- [Signalement de Bugs](#signalement-de-bugs)
- [Suggestions de Fonctionnalités](#suggestions-de-fonctionnalités)

---

## Code de Conduite

En participant à ce projet, vous acceptez de respecter notre code de conduite. Nous nous engageons à fournir un environnement accueillant et inclusif pour tous.

### Nos Engagements

- Utiliser un langage accueillant et inclusif
- Respecter les points de vue et expériences différents
- Accepter gracieusement les critiques constructives
- Se concentrer sur ce qui est le mieux pour la communauté
- Faire preuve d'empathie envers les autres membres de la communauté

---

## Comment Contribuer

Il existe plusieurs façons de contribuer à BilanCompetence.AI :

### 1. Signaler des Bugs

Si vous trouvez un bug, veuillez créer une issue GitHub avec les informations suivantes :

- Description claire et concise du problème
- Étapes pour reproduire le bug
- Comportement attendu vs comportement observé
- Captures d'écran si applicable
- Environnement (navigateur, OS, version)

### 2. Proposer des Améliorations

Pour suggérer une nouvelle fonctionnalité :

- Créez une issue GitHub avec le tag `enhancement`
- Décrivez clairement la fonctionnalité proposée
- Expliquez pourquoi cette fonctionnalité serait utile
- Proposez une implémentation si possible

### 3. Améliorer la Documentation

La documentation peut toujours être améliorée :

- Corriger les fautes de frappe
- Clarifier les explications
- Ajouter des exemples
- Traduire la documentation

### 4. Contribuer au Code

Voir la section [Processus de Développement](#processus-de-développement) ci-dessous.

---

## Processus de Développement

### Prérequis

Avant de commencer, assurez-vous d'avoir installé :

- Node.js 22.13.0 ou supérieur
- pnpm (gestionnaire de paquets)
- MySQL 8.0 ou supérieur
- Git

### Configuration de l'Environnement de Développement

1. **Forker le dépôt**

   Cliquez sur le bouton "Fork" en haut à droite de la page GitHub.

2. **Cloner votre fork**

   ```bash
   git clone https://github.com/VOTRE_USERNAME/bilancompetence-ai.git
   cd bilancompetence-ai
   ```

3. **Ajouter le dépôt upstream**

   ```bash
   git remote add upstream https://github.com/lekesiz/bilan-08112025.git
   ```

4. **Installer les dépendances**

   ```bash
   pnpm install
   ```

5. **Configurer les variables d'environnement**

   Consultez `ENV_SETUP.md` pour la configuration complète.

6. **Initialiser la base de données**

   ```bash
   pnpm db:push
   pnpm exec tsx seed-demo.ts
   ```

7. **Lancer le serveur de développement**

   ```bash
   pnpm dev
   ```

### Workflow Git

1. **Créer une branche pour votre fonctionnalité**

   ```bash
   git checkout -b feature/ma-nouvelle-fonctionnalite
   ```

   Conventions de nommage des branches :
   - `feature/` : Nouvelles fonctionnalités
   - `fix/` : Corrections de bugs
   - `docs/` : Documentation
   - `refactor/` : Refactoring de code
   - `test/` : Ajout ou modification de tests

2. **Faire vos modifications**

   - Suivez les [Standards de Code](#standards-de-code)
   - Écrivez des messages de commit clairs
   - Testez vos modifications

3. **Commiter vos changements**

   ```bash
   git add .
   git commit -m "feat: ajouter la fonctionnalité X"
   ```

   Format des messages de commit (Conventional Commits) :
   - `feat:` : Nouvelle fonctionnalité
   - `fix:` : Correction de bug
   - `docs:` : Documentation
   - `style:` : Formatage (pas de changement de code)
   - `refactor:` : Refactoring
   - `test:` : Ajout de tests
   - `chore:` : Tâches de maintenance

4. **Pousser vers votre fork**

   ```bash
   git push origin feature/ma-nouvelle-fonctionnalite
   ```

5. **Créer une Pull Request**

   Voir [Processus de Pull Request](#processus-de-pull-request).

---

## Standards de Code

### TypeScript

- Utiliser TypeScript pour tout le code
- Pas de `any` sauf cas exceptionnels justifiés
- Définir des types explicites pour les fonctions publiques
- Utiliser Zod pour la validation des entrées

### React

- Utiliser des composants fonctionnels avec hooks
- Suivre les règles des hooks React
- Pas de `useEffect` pour la logique métier (préférer tRPC)
- Nommer les composants en PascalCase

### tRPC

- Organiser les procédures par domaine fonctionnel
- Utiliser `protectedProcedure` pour les routes authentifiées
- Valider toutes les entrées avec Zod
- Documenter les procédures complexes

### Style et Formatage

- Utiliser Tailwind CSS pour le styling
- Suivre les conventions de nommage Tailwind
- Pas de CSS inline sauf cas exceptionnels
- Utiliser les composants shadcn/ui quand possible

### Base de Données

- Définir les schémas dans `drizzle/schema.ts`
- Utiliser des migrations pour les changements de schéma
- Documenter les relations entre tables
- Utiliser des types TypeScript générés par Drizzle

### Tests

- Écrire des tests pour les nouvelles fonctionnalités
- Maintenir une couverture de code > 70%
- Tester les cas limites et les erreurs
- Utiliser Vitest pour les tests unitaires

### Documentation

- Documenter les fonctions publiques avec JSDoc
- Mettre à jour le README si nécessaire
- Ajouter des exemples d'utilisation
- Documenter les décisions architecturales importantes

---

## Processus de Pull Request

### Avant de Soumettre

1. **Vérifier que le code compile**

   ```bash
   pnpm build
   ```

2. **Vérifier les erreurs TypeScript**

   ```bash
   pnpm exec tsc --noEmit
   ```

3. **Tester localement**

   ```bash
   pnpm test
   ```

4. **Mettre à jour la documentation**

   Si votre PR ajoute ou modifie des fonctionnalités, mettez à jour la documentation correspondante.

### Soumettre la Pull Request

1. Allez sur votre fork sur GitHub
2. Cliquez sur "New Pull Request"
3. Sélectionnez votre branche
4. Remplissez le template de PR avec :
   - Description claire des changements
   - Motivation et contexte
   - Type de changement (bug fix, feature, etc.)
   - Checklist des vérifications effectuées
   - Captures d'écran si applicable

### Template de Pull Request

```markdown
## Description

Décrivez clairement les changements apportés.

## Type de Changement

- [ ] Bug fix (changement non-breaking qui corrige un problème)
- [ ] Nouvelle fonctionnalité (changement non-breaking qui ajoute une fonctionnalité)
- [ ] Breaking change (correction ou fonctionnalité qui casserait la compatibilité)
- [ ] Documentation

## Comment Tester

Décrivez les étapes pour tester vos changements.

## Checklist

- [ ] Mon code suit les standards du projet
- [ ] J'ai effectué une auto-revue de mon code
- [ ] J'ai commenté mon code, particulièrement les parties complexes
- [ ] J'ai mis à jour la documentation
- [ ] Mes changements ne génèrent pas de nouveaux warnings
- [ ] J'ai ajouté des tests qui prouvent que ma correction fonctionne
- [ ] Les tests unitaires passent localement
- [ ] Le build passe sans erreur
```

### Revue de Code

- Toutes les PRs doivent être revues par au moins un mainteneur
- Répondez aux commentaires de revue de manière constructive
- Effectuez les modifications demandées
- Une fois approuvée, votre PR sera mergée par un mainteneur

---

## Signalement de Bugs

### Avant de Signaler

1. Vérifiez que le bug n'a pas déjà été signalé
2. Assurez-vous que vous utilisez la dernière version
3. Vérifiez que le problème est reproductible

### Template d'Issue pour Bug

```markdown
## Description du Bug

Décrivez clairement et concisément le bug.

## Étapes pour Reproduire

1. Aller sur '...'
2. Cliquer sur '...'
3. Scroller jusqu'à '...'
4. Voir l'erreur

## Comportement Attendu

Décrivez ce qui devrait se passer.

## Comportement Observé

Décrivez ce qui se passe réellement.

## Captures d'Écran

Si applicable, ajoutez des captures d'écran.

## Environnement

- OS: [ex: Windows 11]
- Navigateur: [ex: Chrome 120]
- Version: [ex: 1.0.0]

## Informations Supplémentaires

Ajoutez tout autre contexte utile.
```

---

## Suggestions de Fonctionnalités

### Avant de Suggérer

1. Vérifiez que la fonctionnalité n'existe pas déjà
2. Vérifiez qu'elle n'a pas déjà été suggérée
3. Réfléchissez à la pertinence pour le projet

### Template d'Issue pour Fonctionnalité

```markdown
## Résumé de la Fonctionnalité

Décrivez brièvement la fonctionnalité proposée.

## Motivation

Expliquez pourquoi cette fonctionnalité serait utile.

## Description Détaillée

Décrivez en détail comment la fonctionnalité devrait fonctionner.

## Alternatives Considérées

Décrivez les alternatives que vous avez envisagées.

## Implémentation Proposée

Si vous avez des idées sur l'implémentation, partagez-les.
```

---

## Ressources Utiles

### Documentation

- [README.md](README.md) - Vue d'ensemble du projet
- [USER_GUIDE.md](USER_GUIDE.md) - Guide utilisateur complet
- [ARCHITECTURE_DIAGRAMS.md](ARCHITECTURE_DIAGRAMS.md) - Diagrammes d'architecture
- [ENV_SETUP.md](ENV_SETUP.md) - Configuration des variables d'environnement

### Technologies

- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [tRPC Documentation](https://trpc.io/docs)
- [Drizzle ORM Documentation](https://orm.drizzle.team/docs/overview)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Socket.io Documentation](https://socket.io/docs/v4/)

---

## Questions ?

Si vous avez des questions qui ne sont pas couvertes par ce guide :

1. Consultez la documentation existante
2. Recherchez dans les issues GitHub
3. Créez une nouvelle issue avec le tag `question`

---

**Merci de contribuer à BilanCompetence.AI ! 🎉**
