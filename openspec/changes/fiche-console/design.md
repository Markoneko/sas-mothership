# Design

## Context

`FicheComplete` (téléphone et Comlink) porte l'état [+]/[–]/bonus et lance un jet au toucher. La maquette valide une fiche à une page et un mode console.

## Goals / Non-Goals

**Goals:** une page lisible d'un coup d'œil, un geste de jet unique et sans ambiguïté, le même composant sur le téléphone et dans le Comlink.

**Non-Goals:** sons, catalogue d'équipement, dégâts.

## Decisions

- **Mode console = un petit état local** `{ source, avantage, desavantage, competence }` dans `FicheComplete`. `source` vaut une sauvegarde, une stat, une arme ou `panique`. Le reste de la fiche reçoit `inert` + opacité réduite quand `source` est défini (ce qui grise et bloque à la fois).
- **Touches** : un seul composant `Touche` (relief / enfoncé / éteint), styles dans `comlink.css`.
- **Le hasard d'abord** : ENTRÉE appelle `lancerJet` / `lancerPanique` (déjà dans `src/core`), enregistre, puis `Pupitre` anime les tubes vers le résultat. Fermer la page pendant l'animation ne change rien.
- **TubeNixie** : 10 chiffres en texte superposés (police Nixie One), un seul allumé ; la grille est un motif SVG. `prefers-reduced-motion` : pas de grésillement.
- **Compétences** : `src/core/competences.ts` décrit les 42 compétences du livre (id, nom, niveau 1/2/3, prérequis), relevées sur l'arbre p. 5 ; la liste complète des liens est dans `gestion_projet/arbre-competences.md`, validée par Marko le 12 déc. La fiche garde une liste d'ids. Bonus = 10/15/20 selon le niveau.
- **Armes** : `{ nom, degats, competence, munitions, max }` dans la fiche ; une arme comme source = Combat + bonus de sa compétence si le PJ l'a.
- **Langue** : `src/ui/langue.ts`, un dictionnaire FR / EN et un petit hook `useLangue()` (choix dans `localStorage`, partagé par tous les composants via un événement). Les noms de compétences ont leur nom anglais dans `competences.ts` (noms du livre). Pas de bibliothèque d'i18n : la solution la plus simple.
- **Trauma** replié par défaut ; ouvert tant que le mode console est sur `panique`.

## Risks / Trade-offs

- [Police web supplémentaire] → légère (une graisse), mise en cache.
- [Fiche plus longue sur petit téléphone] → l'en-tête tient dans le premier écran ; le pupitre reste sous le pouce.
