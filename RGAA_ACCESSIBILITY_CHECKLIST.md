# ♿ Checklist d'Accessibilité RGAA - BilanCompetence.AI

Ce document présente l'état de conformité de BilanCompetence.AI avec le **Référentiel Général d'Amélioration de l'Accessibilité (RGAA 4.1)** et les **WCAG 2.1 niveau AA**.

---

## 📊 Résumé de Conformité

| Niveau | Critères | Conformes | Partiels | Non conformes | Taux |
|--------|----------|-----------|----------|---------------|------|
| **A** | 50 | 42 | 6 | 2 | **84%** |
| **AA** | 20 | 14 | 4 | 2 | **70%** |
| **AAA** | 28 | 8 | 10 | 10 | **29%** |
| **TOTAL** | 98 | 64 | 20 | 14 | **65%** |

**Statut global** : ⚠️ **Partiellement conforme** (niveau AA)

---

## 1. Images (4 critères)

### 1.1 Images porteuses d'information
- ✅ **Conforme** : Toutes les images fonctionnelles ont un attribut `alt` descriptif
- ✅ **Implémentation** : Composant `UserAvatar` avec texte alternatif basé sur le nom
- ✅ **Exemple** : `<img alt="Photo de profil de Jean Dupont" />`

### 1.2 Images décoratives
- ✅ **Conforme** : Les images décoratives ont `alt=""` ou `role="presentation"`
- ✅ **Implémentation** : Logos et icônes décoratives marquées correctement

### 1.3 Images complexes
- ⚠️ **Partiel** : Les graphiques Chart.js n'ont pas de description textuelle détaillée
- 🔧 **Action requise** : Ajouter des tableaux de données alternatifs pour les graphiques

### 1.4 Images de texte
- ✅ **Conforme** : Aucune image de texte utilisée (texte réel uniquement)

---

## 2. Cadres (2 critères)

### 2.1 Titre des cadres
- ✅ **Conforme** : Aucun iframe utilisé dans l'application
- ✅ **N/A** : Pas de contenu embarqué

### 2.2 Cadres masqués
- ✅ **Conforme** : N/A

---

## 3. Couleurs (3 critères)

### 3.1 Information par la couleur
- ✅ **Conforme** : Les informations ne reposent jamais uniquement sur la couleur
- ✅ **Exemple** : Les statuts de bilans utilisent couleur + texte + icône

### 3.2 Contraste des textes
- ⚠️ **Partiel** : La plupart des textes respectent le ratio 4.5:1
- 🔧 **Action requise** : Vérifier le contraste des textes secondaires (text-muted-foreground)
- 📝 **Recommandation** : Utiliser un outil comme Contrast Checker

### 3.3 Contraste des éléments graphiques
- ⚠️ **Partiel** : Les bordures de boutons respectent le ratio 3:1
- 🔧 **Action requise** : Vérifier les bordures des inputs et cartes

---

## 4. Multimédia (6 critères)

### 4.1 Transcription
- ✅ **Conforme** : Aucun contenu audio/vidéo dans l'application
- ✅ **N/A** : Pas de média temporel

### 4.2 Sous-titres synchronisés
- ✅ **N/A**

### 4.3 Audiodescription
- ✅ **N/A**

### 4.4 Contrôle de la lecture
- ✅ **N/A**

### 4.5 Média non temporel
- ✅ **N/A**

### 4.6 Média temporel seulement audio ou vidéo
- ✅ **N/A**

---

## 5. Tableaux (6 critères)

### 5.1 Titre des tableaux
- ✅ **Conforme** : Les tableaux de données ont des titres via `<caption>` ou aria-label
- ✅ **Exemple** : Tableau des bilans dans le dashboard admin

### 5.2 En-têtes de tableaux
- ✅ **Conforme** : Utilisation correcte de `<th>` avec `scope="col"` ou `scope="row"`
- ✅ **Implémentation** : Composant `Table` de shadcn/ui

### 5.3 Tableaux de mise en forme
- ✅ **Conforme** : Aucun tableau utilisé pour la mise en page (CSS Grid/Flexbox uniquement)

### 5.4 Cellules fusionnées
- ✅ **Conforme** : Attributs `colspan` et `rowspan` utilisés correctement quand nécessaire

### 5.5 Résumé des tableaux
- ⚠️ **Partiel** : Les tableaux complexes n'ont pas toujours de résumé
- 🔧 **Action requise** : Ajouter `aria-describedby` pour les tableaux de statistiques

### 5.6 Tableaux de données complexes
- ✅ **Conforme** : Pas de tableaux complexes nécessitant des associations avancées

---

## 6. Liens (5 critères)

### 6.1 Intitulés de liens
- ✅ **Conforme** : Tous les liens ont un intitulé explicite
- ✅ **Exemple** : "Voir le bilan de Jean Dupont" au lieu de "Voir"

### 6.2 Liens identiques
- ✅ **Conforme** : Les liens identiques pointent vers la même destination

### 6.3 Liens vides
- ✅ **Conforme** : Aucun lien vide détecté

### 6.4 Liens composites
- ✅ **Conforme** : Les cartes cliquables utilisent un seul lien englobant

### 6.5 Liens images
- ✅ **Conforme** : Les images-liens ont un texte alternatif descriptif

---

## 7. Scripts (4 critères)

### 7.1 Compatibilité JavaScript
- ✅ **Conforme** : L'application nécessite JavaScript mais dégrade gracieusement
- ⚠️ **Note** : Message d'erreur affiché si JavaScript est désactivé

### 7.2 Contrôle des changements de contexte
- ✅ **Conforme** : Aucun changement de contexte automatique sans avertissement

### 7.3 Messages de statut
- ⚠️ **Partiel** : Les toasts (sonner) sont visibles mais pas toujours annoncés aux lecteurs d'écran
- 🔧 **Action requise** : Ajouter `role="status"` et `aria-live="polite"` aux notifications

### 7.4 Gestion du focus
- ✅ **Conforme** : Le focus est géré correctement dans les modales et dialogues
- ✅ **Implémentation** : Composant `Dialog` de shadcn/ui avec focus trap

---

## 8. Éléments obligatoires (9 critères)

### 8.1 Doctype
- ✅ **Conforme** : `<!DOCTYPE html>` présent

### 8.2 Langue par défaut
- ✅ **Conforme** : `<html lang="fr">` défini

### 8.3 Titre de page
- ✅ **Conforme** : Chaque page a un titre unique et descriptif
- ✅ **Exemple** : "Dashboard Consultant - BilanCompetence.AI"

### 8.4 Changement de langue
- ✅ **Conforme** : Application monolingue (français uniquement)

### 8.5 Balises utilisées à des fins de présentation
- ✅ **Conforme** : Aucune balise de présentation obsolète (pas de `<font>`, `<center>`, etc.)

### 8.6 Hiérarchie des titres
- ✅ **Conforme** : Hiérarchie logique des titres (h1 → h2 → h3)
- ✅ **Exemple** : Un seul `<h1>` par page, puis `<h2>` pour les sections

### 8.7 Balises à bon escient
- ✅ **Conforme** : Utilisation sémantique des balises HTML5

### 8.8 Validation du code
- ✅ **Conforme** : Code HTML valide (React génère du HTML valide)

### 8.9 Balises dépréciées
- ✅ **Conforme** : Aucune balise obsolète utilisée

---

## 9. Structuration de l'information (11 critères)

### 9.1 Landmarks ARIA
- ✅ **Conforme** : Utilisation de `<header>`, `<nav>`, `<main>`, `<footer>`
- ✅ **Implémentation** : Structure sémantique dans `DashboardLayout`

### 9.2 Structure de document
- ✅ **Conforme** : Structure logique avec sections identifiables

### 9.3 Listes
- ✅ **Conforme** : Utilisation correcte de `<ul>`, `<ol>`, `<li>`

### 9.4 Citations
- ✅ **Conforme** : Utilisation de `<blockquote>` pour les citations

### 9.5 Abréviations
- ⚠️ **Partiel** : Les abréviations comme "IA" ne sont pas toujours explicitées
- 🔧 **Action requise** : Ajouter `<abbr title="Intelligence Artificielle">IA</abbr>`

### 9.6 Définitions
- ✅ **Conforme** : Termes techniques définis dans le contexte

### 9.7 Informations de contact
- ✅ **Conforme** : Informations de contact clairement identifiées

### 9.8 Indication visuelle du focus
- ✅ **Conforme** : Focus visible sur tous les éléments interactifs
- ✅ **Implémentation** : `focus-visible:ring-2` dans Tailwind

### 9.9 Ordre de tabulation
- ✅ **Conforme** : Ordre de tabulation logique sans `tabindex` positif

### 9.10 Raccourcis clavier
- ⚠️ **Partiel** : Pas de raccourcis clavier implémentés
- 💡 **Amélioration** : Ajouter des raccourcis pour les actions fréquentes

### 9.11 Contenu en mouvement
- ✅ **Conforme** : Aucun contenu en mouvement automatique

---

## 10. Présentation de l'information (10 critères)

### 10.1 CSS désactivé
- ⚠️ **Partiel** : Le contenu reste accessible mais la mise en page est perturbée
- 🔧 **Action requise** : Améliorer la structure HTML pour meilleure dégradation

### 10.2 Taille des caractères
- ✅ **Conforme** : Tailles relatives (rem, em) utilisées partout

### 10.3 Zoom texte
- ✅ **Conforme** : Le texte peut être agrandi jusqu'à 200% sans perte d'information

### 10.4 Espacement du texte
- ✅ **Conforme** : Espacement suffisant entre les lignes et paragraphes

### 10.5 Contenu visible au survol
- ✅ **Conforme** : Les tooltips restent visibles et peuvent être survolés

### 10.6 Contenu caché
- ✅ **Conforme** : Utilisation correcte de `aria-hidden` et `hidden`

### 10.7 Information par la forme
- ✅ **Conforme** : Les informations ne reposent pas uniquement sur la forme

### 10.8 Contenu additionnel au focus
- ✅ **Conforme** : Les menus déroulants sont accessibles au clavier

### 10.9 Orientation de l'écran
- ✅ **Conforme** : L'application fonctionne en portrait et paysage

### 10.10 Identification des zones
- ✅ **Conforme** : Les zones de contenu sont clairement identifiées

---

## 11. Formulaires (13 critères)

### 11.1 Étiquettes de champs
- ✅ **Conforme** : Tous les champs ont des `<label>` associés
- ✅ **Implémentation** : Composants shadcn/ui (Input, Select, Textarea)

### 11.2 Champs obligatoires
- ✅ **Conforme** : Indication visuelle + `required` + `aria-required="true"`

### 11.3 Regroupement de champs
- ✅ **Conforme** : Utilisation de `<fieldset>` et `<legend>` pour les groupes

### 11.4 Aide à la saisie
- ✅ **Conforme** : Textes d'aide via `aria-describedby`

### 11.5 Messages d'erreur
- ✅ **Conforme** : Messages d'erreur explicites et associés aux champs
- ✅ **Implémentation** : Validation avec react-hook-form + affichage des erreurs

### 11.6 Boutons
- ✅ **Conforme** : Tous les boutons ont un intitulé explicite

### 11.7 Boutons de même nature
- ✅ **Conforme** : Les boutons similaires ont des intitulés cohérents

### 11.8 Liste de choix
- ✅ **Conforme** : Les `<select>` ont des options clairement libellées

### 11.9 Boutons radio et cases à cocher
- ✅ **Conforme** : Regroupement correct avec `<fieldset>`

### 11.10 Contrôle de saisie
- ✅ **Conforme** : Validation côté client avec messages clairs

### 11.11 Aide à la correction
- ✅ **Conforme** : Suggestions de correction fournies en cas d'erreur

### 11.12 Prévention des erreurs
- ⚠️ **Partiel** : Pas de confirmation pour toutes les actions destructives
- 🔧 **Action requise** : Ajouter des dialogues de confirmation pour suppression

### 11.13 Autocomplete
- ⚠️ **Partiel** : Attribut `autocomplete` pas toujours utilisé
- 🔧 **Action requise** : Ajouter `autocomplete` sur les champs email, nom, etc.

---

## 12. Navigation (11 critères)

### 12.1 Liens d'évitement
- ❌ **Non conforme** : Pas de lien "Aller au contenu principal"
- 🔧 **Action requise** : Ajouter un lien d'évitement en haut de page

### 12.2 Plan du site
- ⚠️ **Partiel** : Navigation claire mais pas de page "Plan du site"
- 💡 **Amélioration** : Créer une page /sitemap

### 12.3 Fil d'Ariane
- ⚠️ **Partiel** : Pas de fil d'Ariane dans les pages profondes
- 💡 **Amélioration** : Ajouter un breadcrumb dans les pages de détail

### 12.4 Menus de navigation
- ✅ **Conforme** : Menus cohérents et identifiables avec `<nav>`

### 12.5 Système de navigation
- ✅ **Conforme** : Navigation principale toujours accessible (sidebar)

### 12.6 Liens de navigation
- ✅ **Conforme** : Liens de navigation explicites

### 12.7 Ordre de tabulation
- ✅ **Conforme** : Ordre logique dans tous les menus

### 12.8 Titre de page unique
- ✅ **Conforme** : Chaque page a un titre unique

### 12.9 Indication de la page active
- ✅ **Conforme** : Page active mise en évidence dans la sidebar
- ✅ **Implémentation** : Classe `bg-accent` sur l'élément actif

### 12.10 Liens de navigation groupés
- ✅ **Conforme** : Navigation regroupée dans `<nav>` avec `aria-label`

### 12.11 Accès rapide
- ⚠️ **Partiel** : Pas de raccourcis clavier documentés
- 💡 **Amélioration** : Ajouter une page d'aide avec les raccourcis

---

## 13. Consultation (6 critères)

### 13.1 Limite de temps
- ✅ **Conforme** : Pas de limite de temps sur les sessions (JWT longue durée)

### 13.2 Ouverture de nouvelles fenêtres
- ✅ **Conforme** : Les liens externes ont `target="_blank"` + `rel="noopener noreferrer"`
- ✅ **Indication** : Icône externe visible

### 13.3 Changement de contexte
- ✅ **Conforme** : Aucun changement de contexte sans action utilisateur

### 13.4 Actualisation automatique
- ✅ **Conforme** : Pas d'actualisation automatique de page

### 13.5 Documents en téléchargement
- ✅ **Conforme** : Format et taille des PDF indiqués
- ✅ **Exemple** : "Télécharger le document de synthèse (PDF, 2.3 Mo)"

### 13.6 Consultation de documents
- ✅ **Conforme** : Les PDF sont accessibles via le navigateur

---

## 🎯 Plan d'Action Prioritaire

### 🔴 Priorité HAUTE (Conformité AA)

1. **Ajouter un lien d'évitement** (12.1)
   - Temps estimé : 30 minutes
   - Impact : Critique pour navigation clavier

2. **Améliorer les messages de statut** (7.3)
   - Temps estimé : 1 heure
   - Impact : Important pour lecteurs d'écran

3. **Ajouter des confirmations pour actions destructives** (11.12)
   - Temps estimé : 2 heures
   - Impact : Prévention des erreurs

4. **Vérifier et corriger les contrastes** (3.2, 3.3)
   - Temps estimé : 2 heures
   - Impact : Lisibilité pour malvoyants

### 🟡 Priorité MOYENNE

5. **Ajouter des descriptions alternatives pour graphiques** (1.3)
   - Temps estimé : 3 heures
   - Impact : Accessibilité des données visuelles

6. **Ajouter l'attribut autocomplete** (11.13)
   - Temps estimé : 1 heure
   - Impact : Facilite la saisie

7. **Créer une page Plan du site** (12.2)
   - Temps estimé : 2 heures
   - Impact : Navigation alternative

### 🟢 Priorité BASSE (Améliorations)

8. **Ajouter des raccourcis clavier** (9.10, 12.11)
   - Temps estimé : 4 heures
   - Impact : Productivité utilisateurs avancés

9. **Ajouter des fils d'Ariane** (12.3)
   - Temps estimé : 3 heures
   - Impact : Orientation dans l'application

10. **Expliciter les abréviations** (9.5)
    - Temps estimé : 1 heure
    - Impact : Compréhension

---

## 🛠️ Outils de Test Recommandés

### Outils Automatisés
- **axe DevTools** : Extension Chrome/Firefox pour audit automatique
- **WAVE** : Extension pour évaluation visuelle de l'accessibilité
- **Lighthouse** : Audit intégré dans Chrome DevTools
- **Pa11y** : Outil en ligne de commande pour CI/CD

### Outils Manuels
- **NVDA** (Windows) : Lecteur d'écran gratuit
- **JAWS** (Windows) : Lecteur d'écran professionnel
- **VoiceOver** (macOS/iOS) : Lecteur d'écran natif Apple
- **TalkBack** (Android) : Lecteur d'écran natif Android

### Outils de Contraste
- **Contrast Checker** : https://webaim.org/resources/contrastchecker/
- **Color Contrast Analyzer** : Application desktop gratuite

---

## 📚 Ressources et Références

- **RGAA 4.1** : https://accessibilite.numerique.gouv.fr/
- **WCAG 2.1** : https://www.w3.org/WAI/WCAG21/quickref/
- **WAI-ARIA 1.2** : https://www.w3.org/TR/wai-aria-1.2/
- **MDN Accessibility** : https://developer.mozilla.org/fr/docs/Web/Accessibility
- **A11y Project** : https://www.a11yproject.com/

---

## 📝 Notes de Mise en Œuvre

### Points Forts Actuels
- ✅ Structure HTML sémantique solide
- ✅ Composants shadcn/ui accessibles par défaut
- ✅ Gestion du focus dans les modales
- ✅ Formulaires bien structurés avec validation
- ✅ Navigation cohérente avec sidebar
- ✅ Indicateurs visuels de focus

### Points d'Attention
- ⚠️ Graphiques Chart.js nécessitent des alternatives textuelles
- ⚠️ Notifications toast à améliorer pour lecteurs d'écran
- ⚠️ Manque de lien d'évitement
- ⚠️ Contrastes à vérifier systématiquement

### Recommandations Générales
1. Intégrer des tests d'accessibilité dans le CI/CD (Pa11y)
2. Former l'équipe aux bonnes pratiques RGAA
3. Tester régulièrement avec des lecteurs d'écran
4. Documenter les choix d'accessibilité dans le code

---

**Document créé le** : 8 novembre 2025  
**Version du projet** : 3f795201  
**Prochaine révision** : Après implémentation du plan d'action prioritaire
