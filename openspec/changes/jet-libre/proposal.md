# Proposal

## Why

La fenêtre de jet mise en attente le 7 déc. a été en bonne partie réalisée autrement par la fiche console (12 déc.) :
- **n° 40 (fenêtre de jet)** : le mode console fait ce travail (toucher une stat, [+], [–], compétences, cible calculée, ENTRÉE). À passer en ✅.
- **n° 47 (mise en scène du tirage)** : les tubes nixie grésillent puis se figent. Il manque le message bref sur le portrait.
- **n° 46 (jet générique)** : reste à faire. Les dégâts des armes existent, mais pas de dés libres pour une durée de panique, des dégâts sans arme ou un jet du Warden.

Cette proposition reprend donc seulement ce qui manque. Elle est bien plus petite que la version mise en attente.

## What Changes

- **Touche DÉS** dans le pupitre : elle passe en mode console et propose 1d5, 1d10, 2d10, 1d20, 1d100 et une formule libre `NdF+B` (1 à 10 dés, 2 à 100 faces, bonus facultatif). ENTRÉE lance.
- **Tubes nixie** : ils grésillent puis montrent le total (comme les dégâts) ; la ligne de calcul montre chaque dé (« 2d10+1 : 4 + 7 + 1 = 12 »).
- **Historique** : le jet libre s'y ajoute (type `des`), sans réussite ni échec, et **sans effet sur le stress ni la panique**.
- **Message sur le portrait** (fin du n° 47) : après chaque jet, une phrase brève au ton comlink s'affiche 3 secondes en surimpression du portrait, choisie au hasard selon la situation (réussite, échec, critique, panique évitée, panique, repos, dégâts, dés). Une douzaine de phrases par langue, écrites par nous (pas tirées du livre), dans un fichier que Marko corrige à sa guise.
- Un PJ mort ne peut pas lancer de dés libres (fiche en lecture seule).

Hors périmètre : sons (n° 55, en dernier), effets de panique restants (n° 49), historique sur le tableau Miro (n° 19).

## Options plus coûteuses (à choisir ou non)

- **A. Rejouer sur l'autre écran** : quand un jet est fait sur le téléphone, le Comlink ouvert sur ce PJ fait grésiller ses tubes et affiche le message (et inversement). Aujourd'hui, l'autre écran met seulement l'historique à jour. **+0,25 jour.**
- **B. Nommer le jet libre** : un petit champ « Pour quoi ? » (« Durée », « Dégâts du feu ») affiché dans l'historique. **+1 h.**
- **C. Résultat sur le tableau Miro** : le dernier jet s'affiche quelques secondes à côté du pion (recoupe le n° 19). **+0,5 jour.**

## Questions pour Marko (réponds sous chaque question, préfixe R-MP)

1. **n° 40 et n° 47** : d'accord pour considérer la fenêtre de jet comme faite par le mode console, et la mise en scène comme faite par les tubes nixie (sauf le message) ?
   R-MP :
2. **Raccourcis** : 1d5, 1d10, 2d10, 1d20, 1d100 + formule libre. Il en manque ?
   R-MP :alors nous n'avons besoin que de 4 des d5 d10 d20 d100. je propose que cela se fasse d'une manipulation de la barre entre. en cliquant sur une petite icône dans le coin, elle se scinde en faisant apparaitre 4 carré a gauche d5 D10 D20 D100. le renter est réduit a droite. on appuie autant de fois que le nombre de des nécessaire et on appuie sur enter pour lancer le jet. en refaisant la manip de départ le des refusuinnent en une barre complete. je te laisse trouver le modus pour l'activation d'as un sens comme dans l'autre. un truc simple dans l'esprit du reste. tu peux me faire une proposition avant de coder 
4. **Messages sur le portrait** : une douzaine de phrases courtes par langue, que tu corriges ensuite. D'accord ? Des exemples que tu veux voir ?
   R-MP : je 'e vois pas ce que cela a pourrait donner
5. **Options A, B, C** : lesquelles prends-tu ?
   R-MP : A et C

   il faudra faire en sorte que les jets parraisaant dans les. otes globales su groupe sur le plateau miro. mais c'est bien de l'avoir un court temps sur le pion. 

## Décisions de Marko (15 déc. 2026)

- Messages sur le portrait : **retirés** (risque de faire « cheap » et décalé pour un jdr). Gardés en réalisation optionnelle au backlog (n° 47).
- Dés : seulement **d5, d10, d20, d100**, par une **barre de dés** : une petite icône ⚄ à gauche de ENTRÉE scinde la barre (courte animation) en quatre carrés d5 d10 d20 d100 et une ENTRÉE réduite ; chaque toucher ajoute un dé (compteur ×n) ; ENTRÉE lance ; retoucher ⚄ referme la barre et vide les dés. Pas de formule libre ni de bonus.
- Options : **A** (rejouer sur l'autre écran) et **C** (résultat quelques secondes sous le pion). Pas B.
- Jets dans des notes de groupe sur le tableau (n° 19) : **sprint à part**, gros morceau.

## Capabilities

### New Capabilities
- aucune

### Modified Capabilities
- `jets` : jet libre, message sur le portrait.

## Impact

- `src/core/rules.ts` : `lireFormule`, `lancerDes`, type de jet `des` (+ tests) ; `src/core/messages.ts` : phrases par situation et tirage (+ tests).
- `src/ui/FicheComplete.tsx`, `Console.tsx` (touche DÉS, tubes), portrait avec message, `langue.ts`, `fiche.css`.
- `firestore.rules` : à vérifier pour le nouveau type de jet dans l'historique.
- La proposition mise en attente (`en-attente/fenetre-de-jet`) est remplacée par celle-ci.
- Estimation : 0,5 jour.
