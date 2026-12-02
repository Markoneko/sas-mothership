# Proposal

## Why

Dernier point bloquant avant la gestion de projet au propre : prouver qu'un joueur peut suivre son personnage sur son téléphone, et que ce qu'il y change se voit sur le tableau Miro. C'est ce qui justifie Firebase dans l'architecture ; on le vérifie sur un cas minimal avant de construire la vraie fiche.

## What Changes

- Les personnages d'une partie sont stockés dans Firebase (Firestore), avec connexion anonyme. Plus de données dans les métadonnées du pion.
- Dans le Comlink, le MJ crée une partie de test et un personnage par visage ; chaque personnage a un lien privé à ouvrir sur le téléphone (lien copiable et QR code).
- La page téléphone affiche le portrait du personnage, son nom, son stress, et les boutons Normal / Action / Panique.
- Un changement d'état ou de stress, sur le téléphone ou dans le Comlink, se voit sur l'autre écran en moins de 2 secondes, et le pion du tableau change d'image.

Hors périmètre : fiche complète, jets, mode Hors réseau, comptes joueurs. Ils viendront dans des propositions suivantes.

## Capabilities

### New Capabilities
- `donnees-partie`: stockage partagé des personnages d'une partie, accès par lien privé, synchronisation en temps réel.
- `fiche-telephone`: fiche d'un personnage consultable et modifiable sur téléphone, synchronisée avec Miro.

### Modified Capabilities
- (aucune ; les capacités `comlink` et `pions` du changement `portrait-comlink-pion` sont étendues dans `design.md` sans modifier leurs exigences)

## Impact

- Dépendance nouvelle : SDK web `firebase`.
- Firebase : projet `sas-mothership` (créé par Marko), à compléter par l'activation de Firestore et de la connexion anonyme, et la configuration web dans les secrets GitHub.
- Fichiers : `src/data/`, `src/mobile/`, `src/miro/`, workflow de publication.
