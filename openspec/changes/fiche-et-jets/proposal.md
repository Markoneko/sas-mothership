# Proposal

## Why

Pour jouer une vraie séance, il faut la fiche complète d'un PJ et les jets d100 qui vont avec. Aujourd'hui, la nouvelle version n'affiche que le nom, le portrait, l'état et le stress ; la fiche et les jets n'existent que dans la V0. C'est le socle des propositions suivantes (stress et panique, équipement).

Backlog couvert : n° 2 (jets d100), n° 5 (fiche complète, sans l'équipement), n° 1 (règles de jet vérifiées avec le livre).

## What Changes

- La fiche d'un PJ contient : nom, classe, 4 stats, 3 sauvegardes, PV (actuels / max), blessures (actuelles / max), stress. Elle se remplit à la main, sur le téléphone ou dans le Comlink, et reste synchronisée entre les deux.
- Depuis la fiche, un appui sur une stat ou une sauvegarde lance un jet d100, avec en option avantage [+], désavantage [–] et un bonus de compétence (+10, +15, +20).
- Les règles de jet suivent le Player's Survival Guide (p. 18-19), y compris celles absentes de la V0 : 90-99 toujours un échec, 00 toujours une réussite critique, 99 toujours un échec critique, avantage et désavantage qui s'annulent.
- Chaque bouton et chaque résultat de jet affichent le nom de la stat ou sauvegarde.
- Un jet raté ajoute 1 stress (stat comme sauvegarde, comme dans le livre). Au-delà de 20, le stress ne monte plus : chaque point en trop est retiré à une stat ou sauvegarde choisie par le joueur (celle du jet est proposée). Un échec critique affiche « Jet de panique obligatoire » ; le jet lui-même viendra avec la proposition B.
- Le dernier jet du PJ est visible sur le téléphone et dans le Comlink.

Hors périmètre : jet de panique et table (proposition B), équipement, armure et crédits (proposition C), compétences enregistrées sur la fiche (n° 4), création guidée (n° 6), historique et ZONE DE JEU (n° 18, 19).

## Questions pour Marko

1. **+1 stress sur une stat ratée** : le livre le dit, la V0 ne le faisait pas par défaut. Je propose de suivre le livre.
   R-MP : Oui je propose même que l'on se fiche de la V0. C'était super pour voir le potentiel, mais on a rien à garder, on repart au propre comme on le fait avec le sas-dev
3. **Dernier jet seulement** : je propose de n'afficher que le dernier jet (l'historique est le n° 18). Ça te suffit pour une séance ?
   R-MP : Je crois qu'il est préférable de mettre en petit l'heure et de garder un petit historique des jets tout de même. J'avais proposé il me semble même de pouvoir en archiver, mais passons pour l'instant.
5. **Champs en plus** : la fiche du livre a aussi « High Score » et la réponse au trauma de la classe. Je les laisse pour plus tard, sauf avis contraire.
R-MP : Non on les mets, cela ne coute rien, et c'est important de connaitre les spécificités de la classe pour jouer.

## Capabilities

### New Capabilities
- `fiche-personnage` : contenu de la fiche d'un PJ, sa saisie et sa synchronisation entre téléphone et Comlink.
- `jets` : jets d100 depuis la fiche et leurs règles.

### Modified Capabilities
- (aucune : la fiche minimale de `fiche-telephone` est étendue sans changer ses exigences)

## Impact

- `src/core/` : `rules.ts` (règles du livre), `fiche.ts` (fiche complète), avec tests.
- `src/mobile/` et `src/miro/panel.tsx` : affichage et saisie de la fiche, boutons de jet.
- Firestore : nouveaux champs dans le document du personnage ; les fiches de test existantes reçoivent des valeurs par défaut.
