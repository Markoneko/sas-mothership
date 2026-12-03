# Paramétrage Firebase (fait le 1 déc. 2026)

Trace des réglages faits à la main dans la console Firebase et sur GitHub. À refaire seulement si on recrée le projet Firebase. **Aucune valeur secrète ici** : elles sont dans les secrets GitHub.

## 1. Console Firebase (projet `sas-mothership`)

1. **Firestore Database** (pas Realtime Database, ni SQL Connect) : créer la base, mode production, région Europe.
2. **Règles** : onglet « Règles » de Firestore, coller le contenu de `firestore.rules` (racine du repo), puis « Publier ». À refaire à chaque modification de ce fichier.
3. **Authentication** (menu « Créer » ou « Build ») : « Commencer », onglet « Mode de connexion », activer **Anonyme**.
4. **Domaines autorisés** (Authentication → Paramètres) : ajouter `markoneko.github.io`.
5. **Application web** (Paramètres du projet → Vos applications → `</>`) : enregistrer l'app. Ignorer la page « Ajouter le SDK » et le `npm install firebase` (déjà dans le code). Seul le bloc `firebaseConfig` sert.

## 2. GitHub (Settings → Secrets and variables → Actions)

Quatre secrets, copiés du bloc `firebaseConfig`. Nom dans la case « Name », valeur seule (sans `=` ni guillemets) dans la case « Secret » :

| Secret GitHub | Champ de `firebaseConfig` |
|---|---|
| `VITE_FIREBASE_API_KEY` | `apiKey` |
| `VITE_FIREBASE_AUTH_DOMAIN` | `authDomain` |
| `VITE_FIREBASE_PROJECT_ID` | `projectId` |
| `VITE_FIREBASE_APP_ID` | `appId` |

Le workflow « Publication GitHub Pages » les injecte au build. Après un changement de secret, relancer ce workflow (Actions → Publication GitHub Pages → Run workflow).

En local, les mêmes valeurs vont dans un fichier `.env` (modèle : `.env.example`), jamais commité.

## 3. Vérifier

Miro SAS-dev → « + PJ » → créer un PJ et son équipage → poser un pion → scanner le QR code → changer l'état sur le téléphone : le pion change en 1 à 2 s.

- « Base de données non configurée » : un secret manque ou le workflow n'a pas été relancé.
- « SIGNAL PERDU » : lien invalide, ou règles non publiées.
