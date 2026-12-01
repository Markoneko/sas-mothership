# Design

## Context

Structure du repo en place (PR #1). Pas encore de déploiement de la nouvelle version : GitHub Pages sert la V0 depuis la racine de `main`. Les 12 portraits livrés font déjà 128×197 et sont déjà au style comlink : aucune conversion d'image n'est nécessaire.

## Goals / Non-Goals

**Goals:**
- Premier test réel dans Miro avec l'app SAS-dev, sans toucher à la V0.
- Poser les conventions de portraits et de pions réutilisées ensuite.

**Non-Goals:**
- Firebase, fiche, jets, téléphone : le test n'a pas de base de données.
- Passage automatique en Action ou Panique selon les jets (viendra avec les jets).

## Decisions

- **Taxonomie calée sur les classes de Mothership 1re édition** (marine, scientifique, androïde, routier) plutôt que sur des codes libres (So, Wo) : les classes serviront à la création de personnage, autant n'avoir qu'un vocabulaire. Classe en premier pour que les fichiers se trient par classe. États en mots (`normal`, `action`, `panique`) plutôt qu'en chiffres, lisibles sans légende. Correspondance avec la livraison : `So` → `ma`, `Wo` → `ro`, `Sc` → `sc`, `Ad` → `an` ; `1/2/3` → `normal/action/panique`.
- **Pas de dossier `out/`** : les sources sont déjà au bon format. Un script Node (`tools/portraits/catalogue.mjs`, sans dépendance) vérifie les noms et tailles (lecture de l'en-tête JPEG/PNG), copie les images dans `public/portraits/` et écrit `public/portraits/catalogue.json`. Il tourne avant chaque build et chaque `dev`. `public/` est généré, donc ignoré par git. Le dossier `assets/portraits/out/` est supprimé.
- **Le pion est une image Miro**, pas une app card : une app card n'affiche pas d'image. L'image porte en métadonnées d'app l'identifiant du visage et son état ; c'est ce qui permet de retrouver le pion et de le relire à la sélection.
- **Mise à jour du pion** : on modifie l'adresse de l'image et on synchronise. Si Miro refuse la modification d'adresse, on recrée l'image à la même position et taille, puis on supprime l'ancienne.
- **Adresses absolues** : Miro charge l'image depuis GitHub Pages, donc l'adresse est calculée à partir de l'adresse de la page (`new URL('portraits/…', location.href)`).
- **Déploiement** : un workflow GitHub Actions publie à chaque push sur `main` un site composé de la V0 (fichiers racine) et du build dans `dev/`. Alternative écartée : committer `dist/` dans le repo, qui mélangerait code et fichiers générés.

## Risks / Trade-offs

- [Le passage de Pages en « GitHub Actions » est un réglage manuel] → une ligne dans la PR avec le chemin exact du réglage ; tant que ce n'est pas fait, la V0 continue d'être servie comme avant.
- [Une image Miro ne déclenche pas l'ouverture du Comlink au clic, contrairement à l'app card de la V0] → pour ce test, la sélection d'un pion met à jour un Comlink déjà ouvert ; l'ouverture au clic sera traitée dans une spec suivante si besoin.
- [Métadonnées Miro limitées en taille] → on n'y met que l'identifiant du visage et l'état.

## Migration Plan

1. Fusion de la PR, puis Marko passe Settings → Pages → Source sur « GitHub Actions ».
2. Création de l'app Miro SAS-dev pointant vers `/dev/index.html`.
3. Retour arrière : repasser la source Pages sur « Deploy from a branch », la V0 est intacte.
