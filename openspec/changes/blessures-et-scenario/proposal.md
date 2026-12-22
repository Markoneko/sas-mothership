# Proposal

> Maquette validée par Marko le 22 déc. 2026 (version test 5) : https://claude.ai/artifact/JXXC8q2xo7TjQF2ZyiLyzt. Elle fait foi pour l'apparence. Pour répondre, le plus simple est d'écrire dans le fil : Claude recopie ici.

## Why

La fiche marche, mais elle est trop lisse, certains textes sont trop petits, et trois choses manquent pour mener une séance : noter vite les dégâts et tirer les blessures d'un PJ, avoir les PNJ et menaces du scénario sous la main, et donner du matériel aux PJ. Backlog n° 26, 27, 29, 62, 63 et 64.

## What Changes

**Étape 1 : la fiche du PJ** (téléphone et Comlink)

- **Habillage cathodique** : fond noir gardé, textes plus gros, plus gras et plus contrastés, dans toute l'appli.
- **Pupitre fixe en bas de l'écran**, touche de dés à gauche ; PV, blessures et stress en jauges.
- **Suspense** : le stress, la panique et l'historique ne changent à l'écran qu'à la fin du tirage. Le stress qui monte clignote en rouge.
- **Dégâts et soins** : bouton PV ±, avec +1, +5, +10, AA, ENCAISSER et ANNULER. L'armure est comptée selon le livre.
- **Blessures** : à 0 PV, on choisit ce qui a touché, les tubes tirent la blessure, et ses séquelles restent sur la fiche avec celles de la panique. [–] s'enfonce tout seul quand une séquelle touche le jet.
- **Saignement** : perte de PV à chaque round, jusqu'à STOPPÉ.
- **Jet de mort** : lancé en secret par le Warden.
- **Un seul fichier « panique et blessures »** à importer, à la place de la table de panique seule (idée de Marko).

**Étape 2 : le scénario du Warden** (page Warden du téléphone et Comlink Warden)

- **CHARGER UN SCÉNARIO** : le Warden importe dans une mission un fichier qui contient ses chapitres, ses PNJ et menaces, et son matériel.
- Trois onglets pour la mission : **PJ**, **PNJ** et **MATÉRIEL**.
- **PNJ et menaces** : caractéristiques simplifiées, PV faciles à retirer, armure, blessures, jets de Combat et d'Instinct, dégâts, signe particulier tiré au hasard, fiche vierge.
- **Matériel** : le Warden touche un objet puis le PJ qui le reçoit. Un bandeau REÇU prévient le joueur.
- **En vert, pour le Warden seul** : effets, cachettes, vrai nom. Le joueur reçoit un nom neutre ; le Warden donne plus tard le nom, puis le texte vert s'il le veut.

**Hors périmètre** : jets du Warden partagés avec les joueurs (n° 28), effets de panique limités dans le temps (n° 49), images de PNJ sur le tableau (n° 52), fin de session (n° 45), vraie serrure Firebase du Warden (n° 48).

## Choix pris par Claude, à corriger si besoin

1. **Qui note les dégâts ?** Le joueur sur sa fiche, et le Warden sur toutes les fiches.
2. **Jets des PNJ** : ils restent secrets, visibles seulement chez le Warden.
3. **[+] sur une blessure** : deux d10, on garde la pire (confirmé par Marko le 22 déc.). [–] : on garde la plus douce.
4. **Recharger un scénario** dans une mission qui en a déjà un demande une confirmation, car les PV et les dons notés sont remplacés. Les fiches des PJ ne bougent pas.
5. **Langue** : l'interface et les blessures sont en français et en anglais. Le contenu du scénario reste dans la langue du fichier.

## Option

- **A. Chapitres 2 à 4 d'Another Bug Hunt** : Claude complète le fichier de mission avec leurs PNJ, menaces et matériel. Aucun code en plus, il suffit de recharger le fichier. Recommandé, après l'étape 2.

## Capabilities

### New Capabilities
- `blessures` : dégâts, armure, blessures tirées, saignement, soins et jet de mort d'un PJ.
- `scenario` : chapitres, PNJ et menaces, matériel d'une mission, réservés au Warden.

### Modified Capabilities
- `fiche-personnage` : nouvelle mise en page, jauges, lisibilité.
- `jets` : le résultat et ses suites se révèlent à la fin du tirage.
- `panique` : le fichier importé contient aussi les blessures.
- `warden` : imports et onglets de la mission.

## Impact

- **Firebase** : `firestore.rules` à republier une fois (nouveaux champs de fiche, `tables/panique` élargie, nouvelle collection `scenarios`).
- **Fichiers privés à importer**, déjà prêts, hors du dépôt : `panique-et-blessures.json` et `mission-another-bug-hunt.json` (chapitre 1).
- **Code** : `src/core` (blessures, scénario), `src/data`, `src/ui`, `src/mobile/main.tsx`, `src/miro/panel.tsx`. Une police libre ajoutée au projet.
- **Données existantes** : aucune fiche à refaire. L'ancien fichier de panique reste accepté.
- **Documentation** : glossaire, backlog, recette `gestion_projet/recette/blessures-et-scenario.md`.
