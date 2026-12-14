# Design

## Context

Le pupitre (`Console.tsx`) révèle déjà un jet tiré et enregistré avant l'animation ; les dégâts (`lancerDegats`, type `degats`) montrent un total dans les tubes. Le jet libre suit ce même chemin.

## Decisions

- **Formule** : `lireFormule('2d10+1')` → `{ nombre, faces, bonus }` ou `null` si invalide ; `lancerDes(fiche, formule)` ajoute un `Jet` de type `des` (dés, total dans `valeur`, formule dans `nom`). `paniqueAFaire` et le stress ignorent ce type, comme les dégâts.
- **Pupitre** : la touche DÉS est une source de plus du mode console ; les raccourcis sont des touches, la formule libre un petit champ. ENTRÉE grisée tant que la formule est invalide.
- **Messages** : `src/core/messages.ts`, listes `{ fr, en }` par situation ; `messagePour(jet, hasard)` choisit une phrase (testable avec un hasard fixé). Le portrait l'affiche 3 s après la fin du grésillement.
- **Mouvement réduit** : message affiché sans fondu.

## Risks / Trade-offs

- [Message qui cache le portrait] → bandeau en bas du portrait, semi-transparent, 3 s.
