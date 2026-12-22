# Proposal

> Ce document décrit **l'appli telle qu'elle est aujourd'hui** (état au 21 déc. 2026). Les étapes intermédiaires (mot de passe joueur, PJ prétirés, lien Warden) sont abandonnées : leur trace reste dans l'historique GitHub de ce fichier.

## Why

Backlog n° 59. Le modèle était devenu flou : dans Miro, tout le monde avait les boutons du Warden, un PJ créé dans Miro n'appartenait à personne, la table de panique dépendait de l'équipage et un tableau pouvait rester bloqué sur un équipage disparu. Cadrage : `gestion_projet/cadrage-59-roles.md`.

## What Changes

Ce que fait l'appli (décisions finales de Marko) :

**Trois mots.**
- **Joueur / badge** : le joueur crée son badge avec **son pseudo seul** (unique, sans mot de passe). Taper ce pseudo (« J'AI DÉJÀ UN BADGE ») ouvre ses PJ partout, sur le téléphone comme dans Miro. L'appareil s'en souvient ; CHANGER DE BADGE l'oublie.
- **Mission** : le groupe de PJ qui jouent ensemble (remplace l'ancien « équipage »). Une mission par tableau Miro. L'équipage au sens du jeu (vaisseau) viendra plus tard (n° 61).
- **Warden** : reconnu par **un seul mot de passe Warden**, choisi une fois, retenu par l'appareil.

**Qui fait quoi.**
- **Le joueur** crée ses PJ (un PJ appartient **toujours** au joueur qui l'a créé), les embarque dans une mission en cours ou les en retire, joue sa fiche, supprime ou déclare mort son PJ. Il ne crée pas de mission.
- **Le Warden** crée, renomme, termine et réactive les missions, en gère plusieurs et choisit celle du tableau ; il voit et **modifie** toutes les fiches ; il importe les 3 fichiers (table de panique, tables du livre, catalogue) ; il voit les badges. Il ne crée pas de PJ.

**Où.**
- **Comlink joueur** (Miro) : ses PJ de la mission du tableau, leur fiche, leur pion, leur lien téléphone (replié), IN MEMORIAM.
- **Comlink Warden** (Miro) : en haut, un bloc **OUTILS WARDEN** toujours visible (mission du tableau, renommer, terminer, réactiver, changer de mission, nouvelle mission, liste des PJ de la mission à toucher pour ouvrir leur fiche, imports, badges), puis IN MEMORIAM, puis la fiche du PJ choisi.
- **Téléphone** : accueil (REPRENDRE MON BADGE, J'AI DÉJÀ UN BADGE, CRÉER MON BADGE, JE SUIS LE WARDEN) ; page du badge (MES PJ, + NOUVEAU PJ, CHANGER DE BADGE) ; fiche (← MES PJ) ; **page Warden** (`mobile.html?w=1`) : missions en cours, vue d'ensemble des PJ, fiches modifiables, terminer.

**Règles de jeu.**
- **Une seule table de panique** pour toute la table, importée par le Warden. La case EFFETS de la fiche montre le dernier effet de panique tant que le PJ panique.
- **Mort** : inchangée. Un mort reste dans sa mission (il ne peut plus la quitter, et TERMINER ne le libère pas) : IN MEMORIAM le garde.
- **TERMINER LA MISSION** : confirmation en tapant son nom ; les PJ vivants redeviennent libres.

Hors périmètre : PWA (n° 54), mode TTRPG (n° 15), panique à distance (n° 25), PNJ (n° 26-29), historique sur le tableau (n° 19), vraie protection Firebase du Warden (n° 48).

## Capabilities

### New Capabilities
- `warden` : mot de passe Warden, Comlink Warden (OUTILS WARDEN), page Warden du téléphone.

### Modified Capabilities
- `equipage` : devient la mission (une par tableau), le Comlink ne montre que ses PJ.
- `joueur` : badge = pseudo, un PJ a toujours un joueur, changer de badge.
- `comlink` : Comlink joueur et Comlink Warden.
- `panique` : une seule table de panique pour toute la table.

## Impact

- Firestore : `missions`, `joueurs`, `noms/{pseudo}`, `config/warden` (empreinte du mot de passe), `tables/panique`. Base repartie de zéro le 20 déc. (accord de Marko).
- Code : `src/core/mission.ts`, `src/data/mission.ts`, `src/miro/panel.tsx`, `src/mobile/main.tsx`, `src/ui/PageWarden.tsx`, `src/ui/Bandeau.tsx`, `src/ui/Roles.tsx`, `src/ui/roles.ts`.
- Documentation : glossaire, backlog (n° 59, 61), recette `gestion_projet/recette/mission-et-warden.md`.
