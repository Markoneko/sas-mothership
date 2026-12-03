# Proposal

## Why

La partie de test crée un personnage par visage du catalogue, mais seulement au moment de sa création. Quand le Warden ajoute un pack de portraits (9 visages le 3 déc. 2026 au lieu de 4), les nouveaux visages n'apparaissent pas dans la partie déjà liée au tableau. Marko veut pouvoir ajouter des visages en cours de scénario, sans recréer de partie.

Backlog couvert : n° 50 (ajout d'un pack de portraits), en partie n° 31 (nouveau joueur en cours de partie) pour la partie de test.

## What Changes

- **À l'ouverture du Comlink**, une fois la partie et le catalogue chargés, l'appli compare les visages du catalogue avec ceux des personnages de la partie.
- **Chaque visage manquant** reçoit un personnage de test (même fiche que la création de partie : état normal, stress 2), sans toucher aux personnages existants.
- Le Comlink affiche un message bref : « 5 visages ajoutés à la partie ».
- Le calcul des visages manquants est une règle pure de `src/core`, testée.

Hors périmètre : choix du portrait par le joueur (n° 11), visage retiré une fois choisi (n° 12, 43), vraie création de partie (n° 30, phase 2), suppression d'un personnage quand un visage disparaît du catalogue (il reste dans la partie).

## Points à valider par Marko

1. **Automatique ou bouton ?** Proposé : automatique à l'ouverture du Comlink, sans bouton. Option : un bouton « Ajouter les visages manquants » pour garder la main.
2. **Seulement le Comlink**, pas la fiche téléphone : c'est le Warden qui ouvre le Comlink, et le téléphone ne voit qu'un PJ.

## Décision de Marko (3 déc. 2026)

Automatique à l'ouverture du Comlink, sans bouton.

## Capabilities

### Modified Capabilities
- `donnees-partie` : la partie de test se complète avec les nouveaux visages du catalogue.

## Impact

- `src/core/portraits.ts` : fonction `visagesManquants` + tests.
- `src/data/partie.ts` : `ajouterPersonnages` (identifiant de document fixe `pj-<visage>`, pour qu'un double ajout depuis deux Comlinks ouverts en même temps ne crée pas de doublon).
- `src/miro/panel.tsx` : appel à l'ouverture.
- Règles Firestore inchangées (la création de personnage est déjà permise).
