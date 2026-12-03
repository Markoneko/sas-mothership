# Proposal

## Why

Aujourd'hui, tout tourne autour d'une « partie de test » qui crée d'un coup un PJ par visage du catalogue : on ne peut ni nommer son PJ, ni choisir son portrait, ni jouer à plusieurs groupes, et les nouveaux visages du catalogue n'apparaissent pas. Marko a défini la notion d'**équipage** comme point d'entrée du jeu (cadrage du 3 déc. 2026) : c'est le socle des propositions suivantes (fenêtre de jet, équipement, vue Warden).

Backlog couvert : n° 11 (choisir son portrait), 12 (portrait retiré une fois choisi), 27 (créer ses PJ), 28 (rejoindre en cours de partie), 41 (nom du PJ, avec le changement voulu par Marko : la barre du haut affiche l'équipage), 43 (équipage).

## What Changes

- **Nouveau PJ** (téléphone et Comlink) : nom du PJ, initiale du joueur, portrait choisi dans le catalogue à jour, mot de sécurité, puis choix : créer un équipage, en rejoindre un, ou rester sans équipage. Un joueur peut avoir plusieurs PJ dans le même équipage.
- **Portrait réservé** : quand un visage est pris par un PJ même en cours de création, il n'est plus proposé aux autres joueurs.
- **Barre du haut** : `SAS//` + nom de l'équipage. Un clic ouvre : nouvel équipage, rejoindre un équipage, renommer l'équipage ; en dessous, les membres (nom du PJ + initiale du joueur). Le menu se referme une fois l'action faite.
- **Rejoindre** : avec le code de l'équipage (6 lettres, affiché dans le menu) ; dans Miro, les équipages du tableau sont aussi proposés en liste.
- **Plusieurs équipages par tableau Miro** : le Comlink liste les PJ par équipage.
- **Fin d'un équipage** : le Warden déclare l'équipage mort ; il est archivé, en lecture seule, et ses PJ sont gardés.
- **Table de panique** : rattachée à l'équipage (déjà le cas pour la partie).
- La « partie de test » disparaît.

Hors périmètre : création guidée des stats (n° 6), Comlink Warden protégé (n° 48), Hall of Fame (n° 13), mort d'un PJ, scénarios et campagnes au-delà de l'équipage.

## Questions pour Marko

1. **Rejoindre par code** : chaque équipage a un code de 6 lettres (ex. `NOSTRO`), affiché dans le menu, à donner aux autres joueurs. Dans Miro, une liste des équipages du tableau s'ajoute. D'accord ?
R : ok essayons.
3. **Qui déclare la mort de l'équipage**, tant que le Comlink Warden protégé (n° 48) n'existe pas ? Je propose un bouton dans le menu, avec une confirmation où l'on tape le nom de l'équipage, pour éviter les erreurs.
R : ok on le supprimera ensuite.
5. **Anciens PJ de test** : pour faire simple, la nouvelle version repart de zéro et les PJ de la partie de test ne sont pas repris. Leurs liens téléphone afficheront « Signal perdu ». Ok, je OK, je suis le seul à tester de toute façon.

## Capabilities

### New Capabilities
- `equipage` : création, adhésion, renommage, membres, archivage d'un équipage ; création d'un PJ et choix de son portrait.

### Modified Capabilities
- `donnees-partie` : le PJ ne dépend plus d'une partie de test ; il a un lien privé propre et appartient (ou non) à un équipage.

## Impact

- Firestore : nouvelle organisation (`equipages/{id}`, `personnages/{id}` avec un champ `equipage`, `codes/{CODE}`) ; `firestore.rules` à republier ; données de test abandonnées.
- `src/core/` : `equipage.ts` (code, visages libres, membres) avec tests.
- `src/data/`, `src/mobile/`, `src/miro/` : écrans Nouveau PJ, barre d'équipage, Comlink par équipage ; lien téléphone `mobile.html?pj=…`.
