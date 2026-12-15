# Proposal

## Why

Le bouton FR / EN traduit la fiche, le matériel et l'arbre, mais pas la création, l'écran du joueur (badge, Mes PJ) ni le Comlink du Warden. À la recette du catalogue (14 déc. 2026), Marko a demandé la création en FR / EN. Backlog n° 56.

## What Changes

- **Création guidée en anglais** : dossier de recrutement (classes, réponses au trauma), dés, classe, compétences, équipement, identité. Les textes du livre importés (lots, trinkets, patchs) ont déjà leur version anglaise dans Firebase.
- **Écran du joueur en anglais** : nouveau PJ et choix du portrait, badge, « Mes PJ » (« My PCs »), messages (« PJ supprimé » → « PC deleted »…).
- **Comlink du Warden en anglais** : imports (panique, livre, catalogue), équipage, messages.
- **Bandeau** : le bouton FR / EN est déjà partout ; il pilote désormais tous ces écrans.
- **Une seule source** : tous les textes passent par le dictionnaire `src/ui/langue.ts`. Un test vérifie que chaque clé a sa version FR et EN.
- Restent tels quels : ce que le joueur ou le Warden a saisi (noms, notes, nom d'équipage), et la table de panique importée (en français seulement aujourd'hui).

## Options plus coûteuses (à choisir ou non)

- **A. Table de panique en anglais** : ajouter une clé `en` au fichier `table-panique.json` (comme pour les tables du livre), le Warden réimporte. **+0,25 jour.**
- **B. Langue par défaut selon l'appareil** : premier lancement en anglais si le téléphone est en anglais (le choix reste ensuite gardé). **+1 h.**
- **C. Libellés Miro** : textes de l'app dans Miro (nom des pions, info-bulles) en anglais. **+0,25 jour.**

## Questions pour Marko (réponds sous chaque question, préfixe R-MP)

1. **Noms des classes en anglais** : Marine, Android, Scientist, Teamster ; « PJ » devient « PC ». D'accord ?
   R-MP : ok
2. **Comlink du Warden** : le traduire aussi, ou seulement la création et l'écran du joueur ?
   R-MP : oui tout. j'aurais des joueurs anglais 
3. **Options A, B, C** : lesquelles prends-tu ?
   R-MP : les trois

## Capabilities

### New Capabilities
- aucune

### Modified Capabilities
- `fiche-personnage` : la langue de l'interface s'étend à la création, à l'écran du joueur et au Comlink.

## Impact

- `src/ui/langue.ts` (environ 130 textes à ajouter), `Creation.tsx`, `NouveauPJ.tsx`, `Bandeau.tsx`, `src/mobile/main.tsx`, `src/miro/panel.tsx`.
- `src/core/fiche.ts` : réponses au trauma en FR / EN (résumés écrits par nous, pas le texte du livre).
- Test : chaque clé du dictionnaire a sa traduction.
- Pas de changement de `firestore.rules`.
- Estimation : 0,5 à 0,75 jour.
