# Proposal

> Pour répondre, le plus simple est d'écrire dans le fil : Claude recopie ici.

## Why

Première séance jouée : les applis ont été comprises sans explication. Restent cinq points relevés par Marko (24 déc.). Backlog n° 66 à 70.

## What Changes

- **Tubes nixie sur iPhone** : les chiffres s'affichaient en rouge et blanc, illisibles. Ils sont maintenant dessinés (SVG) au lieu d'être du texte avec contour et ombre.
- **Dégâts sans armure** : une coche SANS ARMURE dans le panneau de dégâts, pour une chute par exemple. Tout touche les PV, l'armure reste intacte.
- **Trinket et patch** : le texte passe à la ligne, la case grandit.
- **Stress** : toucher la jauge ouvre un panneau AUGMENTER / BAISSER.
- **Crédits** : même panneau en touchant les crédits. La dépense automatique du catalogue ne change pas.

## Choix faits par Claude (à corriger au besoin)

- SANS ARMURE ignore aussi la réduction de dégâts (RD), et n'apparaît que si le PJ porte une armure.
- Augmenter le stress au-delà de 20 demande de retirer le surplus à une stat ou une sauvegarde, comme après un jet.
- Un joueur peut changer lui-même son stress et ses crédits, sans accord du Warden.

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities
- `blessures` : dégâts sans armure.
- `fiche-personnage` : panneau stress et crédits, trinket et patch sur plusieurs lignes.
- `fiche-telephone` : le stress se change de nouveau à la main.
- `jets` : tubes nixie identiques sur tous les appareils.

## Impact

- **Code** : `src/core/` (blessures, rules, equipement), `src/ui/` (Nixie, PanneauValeur, Degats, FicheComplete, Materiel).
- **Firebase** : rien à republier, rien à importer.
- **Effort** : 0,25 j.
