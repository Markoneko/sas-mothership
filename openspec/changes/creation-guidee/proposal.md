# Proposal

## Why

Aujourd'hui, un nouveau PJ n'a qu'un nom, un portrait et un mot de sécurité ; tout le reste se saisit à la main. Le livre décrit une création en 9 étapes (p. 4-6). Avec Marko (7-12 déc. 2026), on l'a dessinée écran par écran : maquette https://claude.ai/artifact/369BTAfbDUP4YNSUmzBWZg (écrans « Création 0 » à « Création 9 »). Cadrage : `gestion_projet/cadrage.md`.

Elle suit `fiche-console` (mêmes touches, mêmes tubes nixie) et se termine sur la fiche.

## What Changes

- **Étape 0, dossier de recrutement** : panneau vert façon ligne de commande comlink qui résume les 4 classes (ajustements de stats, compétences, trauma). Un picto cerveau, en haut à droite de chaque étape, le rouvre à tout moment.
- **Étapes 1-2, stats et sauvegardes** (n° 6) : le joueur touche les tubes de chaque ligne pour la lancer (2d10+25 pour une stat, 2d10+10 pour une sauvegarde). **Pas de relance.** Il peut aussi saisir les valeurs de ses propres dés.
- **Étapes 3-6, classe** : 4 touches ; stats et sauvegardes recalculées avec l'écart affiché ; choix de la stat pour Androïde (–10) et Scientifique (+5) ; PV max 1d10+10 lancés par le joueur ; blessures max ; stress 2 / min 2 ; trauma.
- **Étape 7, compétences** : l'arbre du livre en touches, classe figée. Compétences de classe acquises d'office, budget de la classe appliqué (Marine et Androïde : 1 Expert ou 2 Formées ; Teamster : 1 Formée et 1 Expert ; Scientifique : 1 Maître avec son Expert et sa Formée prérequis, plus 1 Formée). Un prérequis suffit ; les prérequis de la compétence touchée clignotent en vert. Retirer une compétence retire celles qui en dépendaient.
- **Étape 8, équipement** (n° 37) : lot de départ (1d10 selon la classe), trinket (1d100), patch (1d100) et crédits (2d10 × 10), ligne par ligne. Les textes viennent des **tables du livre**, importées une seule fois par le Warden pour toute la table ; sans tables, le joueur écrit son équipement.
- **Étape 9, identité** : portrait sur la moitié (« changer de portrait », réservé dès le choix, comme aujourd'hui), titre, nom, prénom, mot de sécurité, récapitulatif, puis CRÉER LE PJ. Le PJ naît libre ; High Score à 0.
- Cette création remplace le formulaire actuel « Nouveau PJ », sur le téléphone et dans le Comlink.

Hors périmètre : création automatique (n° 7), sons (n° 55), catalogue d'équipement utilisable en jeu (C équipement).

## Options plus coûteuses (à choisir ou non)

- **Tables maison en dur dans le dépôt** (écartée pour l'instant) : si Marko réécrit les tables avec ses mots, elles pourront aller dans le code.
- **Reprendre une création interrompue** (brouillon gardé si on ferme la page) : +0,5 jour (écartée : on repart de zéro).

## Décisions de Marko (12 déc. 2026)

1. **Tables** : on garde l'import Firebase par le Warden ; on verra à l'usage.
2. **Prérequis** : Psychologie ← Linguistique, Zoologie ; Pathologie ← Zoologie, Botanique ; Médecine de terrain ← Zoologie ; Survie ← Botanique, Entraînement militaire ; Corps à corps ← Entraînement militaire, Débrouille, Athlétisme. Liste complète validée par Marko le 12 déc. (`gestion_projet/arbre-competences.md`).
3. **Création interrompue** : on repart de zéro (le portrait se libère tout de suite).
4. **Go** le 13 déc. 2026, après l'archivage de `fiche-console`.
5. **Dés des tables** : lus comme dans le livre, lot de 0 à 9, trinket et patch de 00 à 99 ; les sommes de d10 (stats, PV, crédits) comptent le 0 comme 10.

## Capabilities

### New Capabilities
- `creation` : création guidée d'un PJ en 9 étapes, d'après le livre.

### Modified Capabilities
- aucune (le formulaire « Nouveau PJ » de `equipage` sera retouché à l'archivage, quand `joueur-et-equipage` sera archivé)

## Impact

- `src/core/creation.ts` : tirages, modificateurs de classe, budgets de compétences (+ tests) ; s'appuie sur `competences.ts` de `fiche-console`.
- Firestore : document `tables/livre` (lots par classe, trinkets, patchs), importé depuis le Comlink ; `firestore.rules` à republier.
- `src/ui/Creation*.tsx` (une vue par étape), réutilise `Touche` et `TubeNixie`.
- Estimation : environ 1,5 jour.
