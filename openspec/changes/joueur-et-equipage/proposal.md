# Proposal

## Why

La recette « Équipage et nouveau PJ » (5-6 déc. 2026) montre un modèle confus : le téléphone retient « ses » PJ dans sa propre mémoire, Miro ne voit que les équipages ajoutés au tableau, un équipage perdu bloque des PJ vivants, et le bandeau n'a pas la même forme dans Miro et sur le téléphone. Marko a validé le 7 déc. 2026 un modèle centré sur le **joueur** et la maquette https://claude.ai/artifact/4nTiQTQtuqoGKRJvhCZ1EE.

## What Changes

- **Joueur** (nouveau) : il se crée une fois (nom, initiales) et reçoit un lien personnel, son **badge**. Le badge ouvre tous ses PJ, sur n'importe quel appareil : c'est la base qui les retient, plus le téléphone.
- **PJ** : appartient à un joueur, **libre** ou **embarqué** dans un équipage. Un PJ créé sans badge garde son propre lien ; le joueur le **rattache** ensuite à ses PJ en collant ce lien.
- **Équipage** : **un par tableau Miro**, créé par le Warden depuis le Comlink. Le code de 6 lettres ne sert plus qu'à **embarquer** un PJ. Un PJ peut **quitter** son équipage et redevient libre. Fin de « plusieurs équipages par tableau » côté PJ (les groupes de PNJ resteront une étiquette côté Warden, plus tard).
- **Disparition** (et non plus « mort ») : le Warden fait disparaître l'équipage (arrêté, dissous, tous morts…). Il est archivé et ses PJ **vivants redeviennent libres** : plus rien n'est grisé. Le Warden peut le réactiver.
- **Bandeau** : même forme partout, `SAS// Nom du PJ // Équipage ▾` (`// libre` sans équipage). Le menu : mes PJ (+ nouveau PJ, rattacher un PJ), puis l'équipage (membres, code, quitter) ou « embarquer » si le PJ est libre. Renommer, faire disparaître et réactiver restent dans le Comlink (Warden).
- **BREAKING** : la base repart de zéro (Marko la vide le 7 déc.).

Hors périmètre : mode hors réseau (création réellement sans réseau), PWA (n° 54), Comlink Warden protégé (n° 48), groupes de PNJ.

## Questions pour Marko

1. **Embarquer dès la création** : je propose de garder, à la création d'un PJ, un champ facultatif « code de l'équipage » (vide = PJ libre). D'accord ?
2. **Créer sans badge** : sur `mobile.html`, je propose deux boutons, « CRÉER MON BADGE » (recommandé) et « PJ SANS BADGE » (pour un PJ ponctuel, à rattacher plus tard). D'accord, ou on oblige le badge ?
3. **Perte du badge** : le badge est un lien secret, comme celui d'un PJ. S'il est perdu, le joueur ne retrouve plus ses PJ que par leurs propres liens (ou le QR du Comlink). Acceptable pour une table d'amis ?
4. **Tableau Miro sans équipage** : n'importe qui ouvrant le Comlink voit « CRÉER L'ÉQUIPAGE DU TABLEAU » tant que le Comlink Warden (n° 48) n'existe pas. D'accord ?

## Capabilities

### New Capabilities
- `joueur` : badge joueur, mes PJ, rattacher un PJ.

### Modified Capabilities
- `equipage` : un équipage par tableau, embarquer/quitter, disparition qui libère les PJ, bandeau unique.

## Impact

- Firestore : nouvelle collection `joueurs/{id}` ; champ `joueur` sur `personnages` ; données d'app du tableau `sasEquipage` (un seul) ; `firestore.rules` à republier.
- `src/core/equipage.ts` (+ tests) ; `src/data/equipage.ts` ; `BarreEquipage` devient `Bandeau` ; `ChoixPJ` passe dans le menu du bandeau ; `mobile.html?j=…` (badge) en plus de `?pj=…`.
