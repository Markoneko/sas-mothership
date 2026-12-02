# Tasks

## 1. Firebase

- [x] 1.1 Ajouter le SDK `firebase`, initialisation et connexion anonyme dans `src/data/` à partir des variables `VITE_FIREBASE_*` (vérif : `npm run typecheck`, page qui se connecte en `npm run dev` avec un `.env`)
- [x] 1.2 Lecture, écriture et abonnement d'un personnage ; création d'une partie de test (vérif : tests Vitest sur le bornage du stress et la création de partie, avec un faux stockage)
- [x] 1.3 Écrire `firestore.rules` (vérif : lecture d'un chemin connu OK, liste des parties refusée, dans le simulateur de règles Firebase)

## 2. Téléphone

- [x] 2.1 Page `mobile.html` : portrait, nom, stress, états, +1/−1, « Signal perdu » si lien invalide (vérif : capture à 360 px de large)
- [x] 2.2 Synchronisation temps réel avec la base (vérif : deux onglets, changement visible en moins de 2 s)

## 3. Miro

- [x] 3.1 Comlink : créer la partie de test, lier la partie au tableau, écrire l'état dans la base (vérif : test manuel SAS-dev)
- [x] 3.2 Afficher le lien privé et le QR code du personnage (vérif : scan avec un téléphone ouvre la bonne fiche)
- [x] 3.3 Pions mis à jour depuis la base (vérif : changement sur le téléphone visible sur le pion en moins de 2 s)

## 4. Publication

- [x] 4.1 Passer la configuration Firebase au build via les secrets GitHub (vérif : `/dev/mobile.html` publié se connecte)
- [x] 4.2 Vérification complète : `npm run typecheck && npm test && npm run build`

## Workflow follow-up

- Paramétrage Firebase fait par Marko le 1 déc. 2026, tracé dans `gestion_projet/parametrage-firebase.md`.
- Test validé par Marko le 1 déc. 2026 (23 h 30) sur SAS-dev + téléphone : mise à jour depuis le téléphone visible sur Miro. Les règles (1.3) ont été vérifiées en conditions réelles plutôt qu'au simulateur.
