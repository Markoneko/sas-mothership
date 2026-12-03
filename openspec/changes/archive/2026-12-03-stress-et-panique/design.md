# Design

## Context

Après la proposition A, un échec critique affiche « Jet de panique obligatoire » sans rien faire. `src/core/rules.ts` contient déjà `isPanic` (d20 ≤ stress). Le stress se change par +1 / −1 (`EtatStress.tsx`) et l'état du portrait par trois boutons. Le dépôt GitHub est public.

## Goals / Non-Goals

**Goals:**
- Jet de panique fidèle au livre (p. 21), proposé d'office après un échec critique.
- Portrait panique piloté par les règles, plus par un bouton.

**Non-Goals:**
- Effets de panique sur les autres PJ, durées chronométrées (« 2d10 minutes » reste un texte), panique déclenchée par le Warden.

## Decisions

- **La table de panique vit dans Firebase, pas dans le code.** Le texte du livre ne doit pas être publié dans un dépôt public. Le document `parties/{id}` reçoit un champ `tablePanique` : 20 entrées `{ texte, stress?, stressMin?, condition? }`. Le code ne contient que la structure et une table de démonstration neutre pour les tests. Import depuis un fichier JSON dans le Comlink.
- **Effets chiffrés en champs, pas en texte analysé** : `stress` (variation, ou dés comme `-1d5`), `stressMin` (+1, +2), `condition` (texte ajouté à la liste). Le reste s'affiche tel quel.
- **Résultat 18 « Problèmes en cascade »** (tirer deux fois) : `relancer: 2` dans l'entrée ; le code tire deux autres effets.
- **Stress minimum** : champ `stressMin` (2 par défaut) ; `stressBorne` et `applyStress` prennent ce minimum.
- **L'état « panique » ne s'obtient que par `lancerPanique`.** Les boutons d'état gardent Normal et Action ; « Reprendre ses esprits » remet Normal.
- **Repos** : `lancerRepos` choisit la pire sauvegarde, réutilise `evalRoll` (critiques compris) et inscrit le jet dans l'historique.

## Risks / Trade-offs

- [Pas de table importée] → le jet de panique fonctionne, mais affiche « Table de panique vide : demande au Warden de l'importer » au lieu de l'effet.
- [Effets mal saisis dans le JSON] → l'import vérifie 20 entrées et des champs numériques, et refuse sinon.
