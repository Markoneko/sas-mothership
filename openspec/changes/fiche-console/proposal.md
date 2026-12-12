# Proposal

## Why

La fiche actuelle aligne des boutons sans hiérarchie, les options de jet se règlent avant de choisir la stat, et le hasard tombe sec. Avec Marko (7-12 déc. 2026), on a dessiné une fiche sur une seule page et un jet en « mode console » avec des tubes nixie : maquette https://claude.ai/artifact/369BTAfbDUP4YNSUmzBWZg (écrans « Fiche du PJ », « Matériel & journal », « Arbre des compétences »). Cadrage : `gestion_projet/cadrage.md`, partie « Fiche et création de PJ ».

Cette proposition couvre la **fiche**. La création guidée suit dans `creation-guidee`.

## What Changes

- **En-tête** : portrait sur la moitié de la largeur, classe dessous. À droite : titre, nom, prénom, High Score, crédits, picto « tablette » (matériel et journal), picto cerveau avec encéphalogramme (jet de panique) à gauche de TRAUMA, effets de panique. Le texte du trauma n'apparaît qu'en touchant TRAUMA ou pendant un jet de panique.
- **Ordre de la page** (n° 42, 44) : sauvegardes, puis PV / blessures / stress avec max et min, puis stats, [+] / [–], compétences, pupitre de jet, armes, derniers jets. Plus d'onglets.
- **Mode console** (n° 40) : toucher une source de jet (sauvegarde, stat, arme, cerveau) grise tout le reste sauf les touches qui modifient le jet. Les touches s'enfoncent et changent de couleur ; une autre source relâche la précédente ; retoucher la même sort du mode. Le pupitre affiche le calcul (« Combat 46 + Armes à feu 15 · [+] → CIBLE 61 »). ENTRÉE lance.
- **Tubes nixie** (n° 47) : chiffres vectoriels superposés, un seul allumé, grille hexagonale devant ; ils grésillent environ 1,5 s puis se figent. Avec [+] ou [–], deux paires tournent et la paire écartée s'éteint. Le résultat est tiré et enregistré avant l'animation.
- **Compétences sur la fiche** (n° 4) : liste avec bonus (+10, +15, +20) ; toucher une compétence en mode console ajoute son bonus. Saisie dans « Modifier la fiche ».
- **Arbre des compétences** en consultation (picto arbre près de COMPÉTENCES) : statut, prérequis qui clignotent en vert, ce que la compétence débloque.
- **Armes** : saisies à la main dans Matériel (nom, dégâts, compétence, munitions) et affichées sur la fiche ; toucher une arme prépare un jet de Combat avec sa compétence.
- **Matériel et journal** (n° 9) : écran à part, liste d'objets, trinket, patch, notes datées.
- **Langue FR / EN** : petit bouton à droite du bandeau, choix gardé sur l'appareil.

Hors périmètre : création guidée (`creation-guidee`), sons (n° 55, en dernier), jet de dégâts et dés libres (n° 46), effets de panique avec durée (n° 49), apprentissage d'une compétence en jeu.

## Options plus coûteuses (à choisir ou non)

- **Rejouer la mise en scène sur l'autre écran** (le Comlink rejoue les nixie d'un jet fait au téléphone) : +2 h.
- **Catalogue d'armes du livre** (n° 39) au lieu de la saisie à la main : relève de la proposition C équipement.

## Décisions de Marko (12 déc. 2026)

1. **Ordre** : la fiche d'abord, puis la création guidée ; on suit la maquette.
2. **Armes** : saisies à la main dans Matériel pour l'instant ; le catalogue (C équipement) viendra vite après.
3. **Anciens PJ** : pas de reprise ; ce sont des PJ de test, la base sera remise à zéro (ce qui libère aussi les portraits).
4. **Charge** : on garde les deux propositions ; Marko pense que le gros du travail est déjà fait avec la maquette.
5. **Arbre des compétences** : tous les liens validés par Marko (`gestion_projet/arbre-competences.md`, ✔︎ MP partout).
6. **Langue** : un tout petit bouton FR / EN à droite du bandeau change la langue de l'interface. Dans ce changement : bandeau, fiche, matériel et journal, arbre (noms des compétences compris). Les autres écrans et les textes importés (table de panique) restent en français : backlog n° 56.

## Capabilities

### New Capabilities
- aucune

### Modified Capabilities
- `fiche-personnage` : mise en page, compétences, armes, matériel et journal, arbre en consultation.
- `jets` : mode console, tubes nixie, attaque avec une arme.
- `panique` : jet de panique lancé depuis le picto cerveau.

## Impact

- `src/core` : `competences.ts` (liste, niveaux, prérequis, + tests) ; champs `titre`, `prenom`, `credits`, `competences`, `armes`, `materiel`, `journal` dans `fiche.ts` (base remise à zéro : pas de reprise des PJ de test).
- `src/ui` : `FicheComplete` réécrite (en-tête, mode console), nouveaux `Pupitre`, `TubeNixie`, `Materiel`, `Arbre`. Police « Nixie One » (Google Fonts, licence OFL).
- `firestore.rules` : liste blanche des champs du PJ à compléter (à republier).
- Estimation : environ 1,5 jour, sans doute moins grâce à la maquette (Marko garde les deux propositions).
