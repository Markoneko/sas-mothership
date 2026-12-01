# Données

Firebase (Firestore + connexion anonyme) sert uniquement aux données ; le code reste sur GitHub Pages.

- `firebase.ts` : connexion, à partir des variables `VITE_FIREBASE_*` (voir `.env.example`).
- `partie.ts` : `parties/{partieId}/personnages/{persoId}`, création d'une partie de test, abonnements temps réel, lien privé.
- Règles de sécurité : `firestore.rules` à la racine, à publier depuis la console Firebase.
- Paramétrage à la main de Firebase et des secrets : `gestion_projet/parametrage-firebase.md`.
