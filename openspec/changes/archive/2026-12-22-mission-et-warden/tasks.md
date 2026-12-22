# Tasks

## 1. Règles (src/core)

- [x] 1.1 Rôle du Comlink, clé du pseudo, mission introuvable (vérif : tests Vitest)

## 2. Données

- [x] 2.1 `config/warden`, `joueurs` + `noms`, `missions`, `tables/panique` (vérif : émulateur Firestore)
- [x] 2.2 `firestore.rules` à jour (vérif : émulateur)

## 3. Écrans

- [x] 3.1 Accueil du Comlink et du téléphone : badge par pseudo, JE SUIS LE WARDEN
- [x] 3.2 Comlink joueur : ses PJ de la mission
- [x] 3.3 Comlink Warden : OUTILS WARDEN en haut (mission, plusieurs missions, imports, badges), IN MEMORIAM, fiches modifiables
- [x] 3.4 Téléphone : MES PJ, + NOUVEAU PJ, CHANGER DE BADGE, ← MES PJ, page Warden
- [x] 3.5 « Équipage » devient « Mission » partout (écran, code, base)
- [x] 3.6 Un mort reste dans sa mission ; case EFFETS avec le dernier effet de panique

## 4. Documentation

- [x] 4.1 Proposition, specs, glossaire, backlog
- [x] 4.2 Recette `gestion_projet/recette/mission-et-warden.md`

## 5. Vérification

- [x] 5.1 `npm run typecheck && npm test && npm run build`
- [x] 5.2 Recette par Marko (OK le 22 déc.)
