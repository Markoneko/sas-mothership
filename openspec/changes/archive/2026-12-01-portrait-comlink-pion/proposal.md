# Proposal

## Why

Marko a livré 12 portraits (4 personnages × 3 états). Premier test de bout en bout : voir le visage d'un PJ dans le Comlink et comme pion sur le tableau Miro, et le faire changer d'état. C'est aussi le premier déploiement de la nouvelle version, dans `/dev/`, à côté de la V0.

## What Changes

- Les portraits livrés sont rangés dans `assets/portraits/src/` et renommés selon une taxonomie unique (classe, genre, numéro, état).
- Un script produit le catalogue des portraits et vérifie chaque fichier (nom, format 128×197).
- Le Comlink affiche un sélecteur des 4 personnages de test, le portrait dans son cadre, et trois boutons d'état : Normal, Action, Panique.
- Un bouton « Poser le pion » place le portrait du personnage sur le tableau Miro ; changer d'état dans le Comlink met à jour l'image du pion.
- Sélectionner un pion sur le tableau affiche son personnage dans le Comlink.
- La nouvelle version est publiée automatiquement sur GitHub Pages dans `/dev/` (app Miro SAS-dev) ; la V0 reste à la racine, inchangée.

Hors périmètre : fiche complète, jets, Firebase, téléphone. Les données du test vivent dans le pion Miro.

## Capabilities

### New Capabilities
- `portraits`: catalogue des portraits de PJ, convention de nommage, trois états par portrait.
- `comlink`: affichage du portrait d'un PJ dans le panneau Miro et choix de son état.
- `pions`: représentation d'un PJ sur le tableau Miro par son portrait, synchronisée avec le Comlink.

### Modified Capabilities
- (aucune)

## Impact

- Fichiers : `assets/portraits/`, `tools/portraits/`, `src/miro/`, `src/ui/`, `vite.config.ts`, `.github/workflows/`.
- Hébergement : GitHub Pages passe en déploiement par GitHub Actions (réglage à changer une fois par Marko). Le site publié contient la V0 à la racine et la nouvelle version dans `/dev/`.
- Miro : créer l'app SAS-dev, App URL `https://markoneko.github.io/sas-mothership/dev/index.html`.
