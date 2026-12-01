# Design

## Context

Après `portrait-comlink-pion`, l'état d'un personnage vit dans les métadonnées de son pion Miro, donc nulle part hors du tableau. Le projet Firebase `sas-mothership` existe mais n'est pas configuré.

## Goals / Non-Goals

**Goals:**
- Valider la chaîne téléphone → Firebase → Miro sur un cas minimal (état + stress).
- Poser le modèle de données et l'accès par lien qui serviront à la vraie fiche.

**Non-Goals:**
- Sécurité forte : la partie est privée, le lien suffit pour ce test (voir Risques).
- Mode Hors réseau, fiche complète, jets.

## Decisions

- **Firestore, un document par personnage** : `parties/{partieId}/personnages/{persoId}`, avec `nom`, `visage`, `etat`, `stress`, `maj` (horodatage). Alternative écartée : Realtime Database, moins pratique pour les requêtes par partie.
- **Identifiants aléatoires longs** (20 caractères générés par Firestore) : le lien privé est `…/dev/mobile.html?p=<partieId>&pj=<persoId>`. Pas de compte joueur.
- **Connexion anonyme Firebase** obligatoire pour lire ou écrire ; règles Firestore : lecture et écriture d'un personnage autorisées à tout utilisateur connecté qui connaît son chemin, liste des parties interdite.
- **Le pion suit la base** : la page sans interface (`index.html`), active tant que le tableau est ouvert avec l'app, écoute les personnages de la partie liée au tableau et met à jour l'image des pions. La partie liée au tableau est enregistrée dans les données d'app du tableau. Le Comlink écrit dans la base au lieu des métadonnées ; les métadonnées du pion ne gardent que `partieId` et `persoId`.
- **QR code généré dans la page** avec une petite bibliothèque (`qrcode`, sans service externe).
- **Configuration web Firebase** (clés publiques par nature) dans des variables `VITE_FIREBASE_*`, fournies par les secrets GitHub au build et par un `.env` local non versionné.

## Risks / Trade-offs

- [Quiconque obtient un lien peut modifier ce personnage] → acceptable pour une table d'amis ; les comptes joueurs pourront venir plus tard.
- [La page sans interface Miro n'est peut-être pas active en permanence] → si le pion ne suit pas quand le Comlink est fermé, on limitera la synchro du pion au Comlink ouvert et on le notera dans le test.
- [Quota gratuit Firestore] → 50 000 lectures par jour, très au-delà d'une soirée de jeu.

## Migration Plan

1. Marko active Firestore (mode production, région europe-west) et la connexion anonyme dans la console Firebase, puis copie la configuration web.
2. La configuration est ajoutée aux secrets GitHub ; les règles Firestore sont versionnées dans le repo et publiées par Marko (`firestore.rules`).
3. Retour arrière : la V0 et l'app SAS ne dépendent pas de Firebase.
