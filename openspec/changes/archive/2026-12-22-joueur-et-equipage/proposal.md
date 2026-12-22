# Proposal

## Why

La recette « Équipage et nouveau PJ » (5-6 déc. 2026) montre un modèle confus : le téléphone retient « ses » PJ dans sa propre mémoire, Miro ne voit que les équipages ajoutés au tableau, un équipage perdu bloque des PJ vivants, et le bandeau n'a pas la même forme dans Miro et sur le téléphone. Marko a validé le 7 déc. 2026 un modèle centré sur le **joueur** et la maquette https://claude.ai/artifact/4nTiQTQtuqoGKRJvhCZ1EE.

## What Changes

- **Joueur** (nouveau) : il se crée une fois (nom, initiales) et reçoit un lien personnel, son **badge**. Le badge ouvre tous ses PJ, sur n'importe quel appareil : c'est la base qui les retient, plus le téléphone.
- **PJ** : appartient à un joueur, **libre** ou **embarqué** dans un équipage. Un PJ créé sans badge garde son propre lien ; le joueur le **rattache** ensuite à ses PJ en collant ce lien.
- **Équipage** : **un par tableau Miro**, créé par le Warden depuis le Comlink. **Plus de code** : on **embarque** en choisissant l'équipage dans la liste des équipages actifs. Un PJ peut **quitter** son équipage et redevient libre. Fin de « plusieurs équipages par tableau » côté PJ (les groupes de PNJ resteront une étiquette côté Warden, plus tard).
- **Disparition** (et non plus « mort ») : le Warden fait disparaître l'équipage (arrêté, dissous, tous morts…). Il est archivé et ses PJ **vivants redeviennent libres** : plus rien n'est grisé. Le Warden peut le réactiver.
- **Bandeau** : même forme partout, `SAS// Nom du PJ // Équipage ▾` (`// libre` sans équipage). Le menu : mes PJ (+ nouveau PJ, rattacher un PJ), puis l'équipage (membres, quitter) ou « embarquer » si le PJ est libre. Renommer, faire disparaître et réactiver restent dans le Comlink (Warden).
- **Badges pour le Warden** : le Comlink liste les joueurs de l'équipage avec le lien et le QR code de leur badge, pour le redonner à un joueur qui l'a perdu.
- **BREAKING** : la base repart de zéro (Marko la vide le 7 déc.).

Hors périmètre : mode hors réseau (création réellement sans réseau), PWA (n° 54), Comlink Warden protégé (n° 48), groupes de PNJ.

## Décisions de Marko (7 déc. 2026)

1. **Plus de code d'équipage** : seul le Warden crée un équipage ; un PJ embarque en choisissant dans la liste des équipages actifs, à la création ou plus tard. Risque accepté (table d'amis) : quelqu'un qui trouve l'adresse du site verrait les noms des équipages actifs et pourrait y embarquer un PJ ; le Warden le verrait aussitôt dans le Comlink.
2. **Deux boutons sur `mobile.html`** : « CRÉER MON BADGE » et « PJ SANS BADGE », rattachable plus tard.
3. **Badge perdu** : le Warden retrouve facilement les badges des joueurs de son équipage dans le Comlink.
4. **Tant que le Comlink Warden (n° 48) n'existe pas**, quiconque ouvre le Comlink peut créer l'équipage du tableau.

## Capabilities

### New Capabilities
- `joueur` : badge joueur, mes PJ, rattacher un PJ.

### Modified Capabilities
- `equipage` : un équipage par tableau, embarquer/quitter, disparition qui libère les PJ, bandeau unique.

## Impact

- Firestore : nouvelle collection `joueurs/{id}` ; champ `joueur` sur `personnages` ; données d'app du tableau `sasEquipage` (un seul) ; `firestore.rules` à republier.
- `src/core/equipage.ts` (+ tests) ; `src/data/equipage.ts` ; `BarreEquipage` devient `Bandeau` ; `ChoixPJ` passe dans le menu du bandeau ; `mobile.html?j=…` (badge) en plus de `?pj=…`.
