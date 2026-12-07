# Design

## Context

`FicheComplete` porte aujourd'hui l'état [+]/[–]/bonus et lance aussitôt le jet au toucher d'une stat (`lancerJet` dans `src/core/rules.ts`). L'historique (10 jets) est dans `personnages/{id}.jets` et s'affiche sur les deux écrans.

## Goals / Non-Goals

**Goals:** un geste unique (toucher → fenêtre → LANCER), un hasard visible et agréable, les mêmes écrans sur le téléphone et dans le Comlink.

**Non-Goals:** dés en 3D, compétences sur la fiche, jets du Warden.

## Decisions

- **Le hasard d'abord, le spectacle ensuite** : LANCER appelle `lancerJet` / `lancerPanique` / `lancerRepos` / `lancerDes`, enregistre aussitôt, puis la fenêtre joue l'animation vers ce résultat. Fermer la fenêtre en cours de route ne change rien.
- **Animation** : CSS + `requestAnimationFrame`, chiffres qui défilent de plus en plus lentement (≈1,5 s), police et couleurs comlink. `prefers-reduced-motion` : résultat direct.
- **Jet générique** : `lireFormule('2d10+1')` → `{ nombre, faces, bonus }` (1 à 10 dés, faces 2 à 100) ; `lancerDes` ajoute à l'historique un `Jet` de type `des` (dés, total, formule). Pas de stress.
- **Autre écran** : `usePJ` voit arriver un nouveau premier jet (heure plus récente que le dernier vu) ; s'il vient d'ailleurs, la fenêtre s'ouvre en lecture seule et rejoue l'animation (selon la réponse à la question 2).
- **Messages** : `src/core/messages.ts`, listes par situation (réussite, échec, critique, panique évitée, panique, repos, dés) ; tirage au hasard dans la liste. Textes écrits par nous, pas tirés du livre (dépôt public).

## Risks / Trade-offs

- [Animation trop longue en pleine action] → toucher pour passer, durée courte.
- [Double animation si les deux écrans sont ouverts par le même joueur] → acceptable, c'est l'effet voulu côté Comlink.
