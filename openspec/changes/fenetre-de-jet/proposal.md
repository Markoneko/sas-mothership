# Proposal

## Why

Aujourd'hui les options d'un jet ([+], [–], +10/+15/+20) sont une rangée de boutons au-dessus des stats : on les règle *avant* de toucher la stat, on les oublie, et le résultat tombe sec dans l'historique. Marko veut retrouver le plaisir du dé qui roule (n° 47), lancer n'importe quels dés pour les dégâts ou les durées (n° 46), et un geste simple : toucher une stat ouvre une fenêtre de jet (n° 40).

## What Changes

- **Fenêtre de jet** (n° 40) : toucher une stat ou une sauvegarde ouvre une fenêtre « FORCE 40 » avec [+], [–], la compétence (Aucune, Formé +10, Expert +15, Maître +20) et la cible recalculée en direct ; LANCER ou ANNULER. La rangée d'options disparaît de la fiche. JET DE PANIQUE et REPOS passent par la même fenêtre ([+] et [–] seulement).
- **Jet générique** (n° 46) : un bouton DÉS ouvre la même fenêtre pour lancer 1d5, 1d10, 2d10, 1d20, 1d100 ou une formule libre (`3d10+2`). Le total et chaque dé vont dans l'historique, sans effet sur le stress.
- **Mise en scène du tirage** (n° 47) : après LANCER, les chiffres défilent dans la fenêtre comme sur un écran de terminal (environ 1,5 s), ralentissent puis se figent sur le résultat, puis le verdict s'affiche (RÉUSSITE, ÉCHEC, CRITIQUE). Un toucher passe l'animation. Le résultat est tiré *avant* l'animation et enregistré tout de suite : l'animation ne change rien au hasard.
- **Message sur le portrait** : un message bref en surimpression du portrait, 3 s (« Tu gardes ton sang-froid », « Le métal grince… »), choisi selon le type de jet et le résultat.
- **Autre écran** : le Comlink ouvert sur le PJ rejoue la même mise en scène quand un jet arrive du téléphone (et inversement).

Hors périmètre : compétences sur la fiche (n° 4, la fenêtre les propose ensuite toutes seules), effets de panique restants (n° 49), jets du Warden (n° 27, 28), historique sur le tableau (n° 19).

## Options plus coûteuses (à choisir ou non)

- **Dés en 3D** (bibliothèque de dés physiques) : de vrais dés qui roulent à l'écran. Très joli mais loin du style comlink, +0,5 jour et une bibliothèque lourde pour le téléphone. Je ne le recommande pas.
- **Sons** (cliquetis du terminal, bip du verdict) : +2 h, coupables d'un bouton. Bon rapport plaisir/coût.
- **Mise en scène sur le tableau Miro** (le résultat s'affiche brièvement à côté du pion) : +0,5 jour, recoupe le n° 19. Mieux en proposition séparée.

## Questions pour Marko

1. **Compétences** : tant que les compétences ne sont pas sur la fiche (n° 4), la fenêtre propose les niveaux « Formé +10, Expert +15, Maître +20 ». Ça te va ?
2. **Durée et autre écran** : ~1,5 s de défilement, passable d'un toucher. Le Comlink doit-il rejouer l'animation des jets faits sur le téléphone, ou juste afficher le résultat ?
3. **Jet générique** : raccourcis 1d5, 1d10, 2d10, 1d20, 1d100 + formule libre. Faut-il pouvoir nommer le jet (« Dégâts », « Durée ») pour l'historique ?
4. **Messages sur le portrait** : je propose une douzaine de messages courts au ton comlink, rangés dans un fichier que tu corriges à ta guise. D'accord ?
5. **Sons** : on les ajoute (option à +2 h) ?

## Capabilities

### New Capabilities
- aucune

### Modified Capabilities
- `jets` : fenêtre de jet, jet générique, mise en scène, message sur le portrait.

## Impact

- `src/core` : lecture et tirage d'une formule de dés (+ tests), choix du message selon le résultat, type de jet `des` dans l'historique.
- `src/ui` : nouvelle `FenetreJet`, `FicheComplete` (fin de la rangée d'options), portrait avec message.
- Pas de changement de `firestore.rules` (l'historique `jets` existe déjà ; à vérifier pour le nouveau type).
- Estimation : environ 1 jour.
