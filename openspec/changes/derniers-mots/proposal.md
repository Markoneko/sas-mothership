# Proposal

## Why

À la recette de `supprimer-pj` (15 déc. 2026), Marko demande qu'une mort raconte quelque chose : la date, les conditions et les « famous last words » du PJ, affichés sous le portrait barré. Backlog n° 58.

## What Changes

- **Fenêtre LE PJ EST MORT** : en plus de la confirmation par le nom, trois champs facultatifs :
  - **Date** : texte libre, prérempli avec la date du jour (on peut mettre la date du jeu, « 2187-03-12 »).
  - **Conditions** : texte libre, 120 caractères (« Dévoré dans la soute B du *Tempest* »).
  - **FAMOUS LAST WORDS** : texte libre, 120 caractères. Le titre reste en anglais dans les deux langues.
- **Sous le portrait barré** : la date (à la place de la date réelle si elle est remplie), les conditions, puis les derniers mots entre guillemets, en petit, style comlink.
- **Corriger après coup** : sur la fiche d'un mort, « Modifier la fiche » montre ces trois champs au-dessus de la zone rouge.
- **RAMENER À LA VIE** garde les trois textes (cachés) : si le PJ remeurt, ils reviennent préremplis.
- Les morts d'avant ce changement ont les champs vides ; on peut les remplir dans « Modifier la fiche ».

Hors périmètre : la table de mort du livre (p. 29, reste au Warden), le pion Miro.

## Options plus coûteuses (à choisir ou non)

- **A. IN MEMORIAM dans le Comlink** : une ligne repliable liste les morts de l'équipage du tableau avec date, conditions et derniers mots. **+0,25 jour.**
- **B. Stèle sur le tableau Miro** : à la mort, le pion du PJ devient une petite stèle (portrait barré + derniers mots) posée au même endroit. **+0,5 jour.**

## Questions pour Marko (réponds sous chaque question, préfixe R-MP)

1. **Date** : texte libre prérempli avec la date du jour (pour pouvoir mettre la date du jeu). D'accord, ou juste la date réelle ?
   R-MP : ok pre rempli date du keu
2. **Champs facultatifs** : on peut déclarer la mort sans rien remplir. D'accord ?
   R-MP : ok
3. **Longueur** : 120 caractères pour les conditions et les derniers mots, ça te va ?
   R-MP : ok
4. **Options A, B** : lesquelles prends-tu ?
   R-MP :A

## Capabilities

### New Capabilities
- aucune

### Modified Capabilities
- `equipage` : derniers mots d'un PJ mort.

## Impact

- `src/core/fiche.ts` : champs `mortDate`, `mortConditions`, `derniersMots` (normalisés, bornés) + tests.
- `firestore.rules` : 3 champs texte autorisés (taille bornée). **Marko republie les règles.**
- `src/ui/FicheComplete.tsx` (fenêtre de mort, texte sous le portrait, édition), `langue.ts`, `fiche.css`.
- Estimation : 0,25 jour.
