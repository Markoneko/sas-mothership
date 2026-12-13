# Design

## Context

`NouveauPJ` crée aujourd'hui un PJ (nom, portrait réservé, mot de sécurité). `fiche-console` apporte `Touche`, `TubeNixie` et `competences.ts`.

## Goals / Non-Goals

**Goals:** suivre le livre pas à pas, sans relance, avec le plaisir des tubes ; le même parcours sur le téléphone et dans le Comlink.

**Non-Goals:** brouillon persistant, création automatique.

## Decisions

- **Un brouillon en mémoire** (état React) pendant les 9 étapes ; rien n'est écrit dans la base avant CRÉER LE PJ, sauf la réservation du portrait (mécanisme actuel).
- **Pas de relance** : une ligne lancée garde sa valeur ; RETOUR ne la relance pas. La saisie de ses propres dés remplace un tirage non encore fait.
- **Classe** : `appliquerClasse(base, classe, statChoisie)` dans `src/core/creation.ts`, testée pour les 4 classes.
- **Budgets** : chaque classe a une ou plusieurs combinaisons autorisées `[Formées, Experts, Maîtres]` ; une compétence est possible si un prérequis est acquis et si le compte tient dans une combinaison. Le bouton suivant n'est actif que quand le budget est rempli.
- **Tables** : `tables/livre` = `{ lots: { marine: [10], … }, trinkets: [100], patchs: [100] }`, importé en JSON depuis le Comlink comme la table de panique ; lecture par tout utilisateur connecté, écriture par le Comlink. Le fichier source reste hors du dépôt public.
- **Dossier de recrutement** : texte écrit par nous (résumé), donc dans le code.

## Risks / Trade-offs

- [Prérequis lus sur une image] → liste complète dans `gestion_projet/arbre-competences.md`, validée par Marko avant le code.
- [Tables absentes] → saisie libre de l'équipement, la création n'est jamais bloquée.
