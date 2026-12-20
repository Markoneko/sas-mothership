# Proposal

## Why

Backlog n° 59. Les recettes du 15 déc. (interface-anglaise R5 et remarques, derniers-mots R7) montrent un modèle devenu flou : dans Miro tout le monde a les boutons du Warden, un PJ créé dans Miro n'appartient à personne et bloque la création sur le téléphone, une table de panique rangée dans l'équipage laisse les PJ libres sans table, et un tableau peut rester bloqué sur un équipage qui n'existe plus. Cadrage : `gestion_projet/cadrage-59-roles.md`, réponses de Marko le 20 déc. 2026.

## What Changes

- **Mission** (nouveau mot, idée de Marko, Q4) : le groupe de PJ qui jouent ensemble, sur un tableau Miro ou autour d'une table. C'est ce que l'appli appelait « équipage » : on ne fait que le renommer à l'écran. Une mission par tableau Miro. L'**équipage** au sens du jeu (vaisseau, postes, contrat) devient une idée pour plus tard (backlog n° 61).
- **Warden reconnu par un mot de passe Warden** (Q7, décidé le 20 déc. avec le schéma https://claude.ai/artifact/BeDwVLrPvJbzCyMCipZX1Y, à la place du lien Warden) : un seul mot de passe, choisi une fois par Marko après la remise à zéro de la base, et non modifiable depuis l'appli. « JE SUIS LE WARDEN » + mot de passe, une fois par appareil : le navigateur s'en souvient et le Comlink devient le **Comlink Warden**. Sans lui, c'est un **Comlink joueur**. Personne ne crée de mission sans le mot de passe.
- **Comlink joueur** (Q2) : le joueur **se connecte (nom + mot de passe)** ou **crée son badge dans le Comlink** (décisions du 20 déc.) ; il voit **ses** PJ de la mission, leur fiche, leur pion, leur lien téléphone, IN MEMORIAM. Plus d'imports, de badges des autres, de gestion de la mission, ni de suppression des PJ des autres.
- **Comlink Warden** : tous les PJ de la mission, créer / renommer / terminer / réactiver la mission, les 3 imports (table de panique, tables du livre, catalogue), les badges des joueurs.
- **Un PJ a toujours un joueur** (Q1, Q3 b) : plus de « PJ sans badge » sur le téléphone. (Les PJ prétirés du 20 déc. ont été retirés le 21 déc. : voir plus bas.) La fiche d'un PJ propose toujours « + NOUVEAU PJ ».
- **Comlink = PJ de la mission du tableau** (Q4) : la liste à part des « PJ du tableau » disparaît. Un PJ créé dans le Comlink embarque tout seul dans la mission.
- **Une seule table de panique** pour toute la table (Q6), importée une fois par le Warden comme les tables du livre. Les PJ libres l'ont aussi.
- **Tableau débloqué** : un tableau dont la mission n'existe plus propose de nouveau « CRÉER LA MISSION ».
- **BREAKING** : la base repart de zéro (Q9, accord écrit de Marko le 20 déc.). Marko vide la base dans la console Firebase, republie `firestore.rules`, puis réimporte les 3 fichiers.

Hors périmètre (Q10) : PWA (n° 54), page Warden hors Miro et mode TTRPG (n° 15), vue d'ensemble (n° 24), panique à distance (n° 25), PNJ et monstres (n° 26-29), historique sur le tableau (n° 19), vraie protection Firebase du Warden (n° 48, option c du cadrage).

## Options plus coûteuses (à choisir ou non)

- **W. Warden sur le téléphone** : le mot de passe Warden ouvre aussi une page Warden sur le téléphone ou la tablette : créer la mission, voir ses PJ (PV, stress, panique, en lecture), les badges. Utile pour ta séance en présentiel. **+0,5 jour** (c'est un début du n° 24).
- **N. Renommer aussi dans le code** : `equipage` devient `mission` partout dans le code et la base (la base repart de zéro, c'est le bon moment). Rien ne change à l'écran. **+0,25 jour.** Sans cette option, le glossaire note « Mission, `equipage` dans le code ».

## Questions pour Marko (réponds sous chaque question, préfixe R-MP)

1. **Mission** : je trouve l'idée bonne, à une nuance près : je propose de **remplacer** « équipage » par « mission » (même chose, meilleur nom) plutôt que d'avoir les deux tout de suite. L'équipage-vaisseau viendra plus tard s'il te manque. D'accord ? oui raisons cette simple transmutation pour l,instant. l,idée de,équipage ne sera que pour ajouter la possession de,un vaisseau. ce n'est,est pas pour tout de suite. 
   R-MP :
2. **Terminer une mission** : aujourd'hui l'équipage « disparaît ». Pour une mission, je propose « TERMINER LA MISSION » (ses PJ vivants redeviennent libres, IN MEMORIAM reste). D'accord sur le mot ?
   R-MP : oui. 
3. ~~Tableau sans mission~~ : réglé par le mot de passe Warden (20 déc.), seul le Warden crée une mission.
4. **Options W et N** : lesquelles prends-tu ?
   R-MP : les deux. Merci. on avance. 

## Décisions de Marko (20 déc. 2026)

1. « Mission » remplace « équipage » ; l'équipage reviendra plus tard pour posséder un vaisseau (n° 61).
2. « TERMINER LA MISSION » : oui.
3. Réglé par le mot de passe Warden.
4. Options W et N prises. « go » le 20 déc. à 10 h 50.

## Décisions de Marko (20 déc. 2026, 17 h 30, pendant la recette)

Plus simple : **chaque joueur se crée un badge avec un mot de passe**.
1. Connexion du joueur par **nom de joueur (unique) + mot de passe**, la même dans Miro et sur le téléphone ; l'appareil s'en souvient. Plus besoin de coller le lien du badge (il reste valable en secours, le Warden le retrouve).
2. Le joueur crée ses PJ et les embarque dans une mission ; il **ne crée ni mission ni PJ prétiré**.
3. Le **Warden seul** crée les missions et les PJ prétirés, voit qui participe et **ouvre et modifie** les fiches (Comlink et page Warden du téléphone).
4. Mort : inchangée. Badges existants : supprimés (base de test).

## Décision de Marko (20 déc. 2026, 17 h 45)

Encore plus simple : **le badge, c'est le pseudo, sans mot de passe**. Le joueur crée son badge avec son seul pseudo (unique, ses initiales en sont tirées) et le retrouve partout en tapant ce pseudo (« J'AI DÉJÀ UN BADGE »). Le mot de passe Warden reste.

## Décision de Marko (21 déc. 2026, 0 h 45, après la recette)

Trop de bugs et d'allers-retours : on simplifie encore. **Plus de PJ prétirés** : un PJ appartient toujours au joueur qui l'a créé (plus de « + PJ PRÉTIRÉ », plus de récupération par un lien, plus de « RATTACHER UN PJ »). Corrections de recette dans la même PR (« go » de Marko, 21 déc. 0 h 49) :
- Comlink Warden : un bloc **OUTILS WARDEN** toujours visible en haut, sans choisir de PJ (mission du tableau, renommer, terminer, réactiver, relier ou créer, imports, badges). Ces gestes sortent du menu du bandeau (R22, R23).
- **IN MEMORIAM** en haut du Comlink, ouvert, et visible même mission terminée : les morts restent dans la mission quand elle se termine (R25).
- Lien et QR code de la fiche **repliés** (« Ouvrir sur téléphone »).
- Téléphone : **CHANGER DE BADGE** sur la page du badge, **← MES PJ** sur chaque fiche (R31).
- Panique (R24) : pas un bug (on panique si le d20 ≤ stress, et seules les lignes 5-10, 12 et 17 de la table donnent une condition), mais la case « Effets » montre désormais le dernier effet de panique tant que le PJ panique.

## Capabilities

### New Capabilities
- `warden` : mot de passe Warden, Comlink Warden, gestes réservés au Warden.

### Modified Capabilities
- `equipage` : devient la mission (une par tableau), le Comlink ne montre que ses PJ, tableau débloqué.
- `joueur` : un PJ a toujours un joueur, plus de PJ sans badge.
- `comlink` : Comlink joueur (badge retenu) et Comlink Warden.
- `panique` : une seule table de panique pour toute la table.

## Impact

- Firestore : document `config/warden` (empreinte du mot de passe, créé une fois, jamais modifié) ; table de panique dans `tables/panique` ; plus de liste `sasPJs` dans le tableau. `firestore.rules` à republier, base à vider.
- `src/core/equipage.ts` (+ tests) : rôle du Comlink, vérification du mot de passe, PJ prétiré récupérable, mission introuvable.
- `src/data/equipage.ts`, `src/data/tables.ts` : mot de passe Warden, table de panique globale, rattachement auto.
- `src/miro/panel.tsx` (séparation joueur / Warden), `src/miro/pions.ts`, `src/mobile/main.tsx`, `src/ui/Bandeau.tsx`, `src/ui/usePJ.ts`, `src/ui/langue.ts` (textes Mission FR / EN).
- `gestion_projet/glossaire.md`, `fonctionnalites.md` (n° 59, 53 en partie, nouveau n° 61), recette `gestion_projet/recette/mission-et-warden.md` qui reprend les lignes encore utiles de joueur-et-equipage (R11-R18) ; joueur-et-equipage archivé avec ce change.
- Estimation : environ 2 jours sans option.
