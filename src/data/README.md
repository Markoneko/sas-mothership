# Données

Firebase (Firestore + connexion anonyme) sert uniquement aux données ; le code reste sur GitHub Pages.

- `firebase.ts` : connexion, à partir des variables `VITE_FIREBASE_*` (voir `.env.example`).
- `equipage.ts` : `equipages`, `codes`, `personnages` (avec le champ `equipage`), `visages` (portraits réservés) ; abonnements temps réel.
- Règles de sécurité : `firestore.rules` à la racine, à publier depuis la console Firebase.
- Paramétrage à la main de Firebase et des secrets : `gestion_projet/parametrage-firebase.md`.
