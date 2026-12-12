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

Hors périmètre : création guidée (`creation-guidee`), sons (n° 55, en dernier), jet de dégâts et dés libres (n° 46), effets de panique avec durée (n° 49), apprentissage d'une compétence en jeu.

## Options plus coûteuses (à choisir ou non)

- **Rejouer la mise en scène sur l'autre écran** (le Comlink rejoue les nixie d'un jet fait au téléphone) : +2 h.
- **Catalogue d'armes du livre** (n° 39) au lieu de la saisie à la main : relève de la proposition C équipement.

## Questions pour Marko

1. **Ordre** : je propose de coder d'abord cette fiche, puis la création guidée (qui se termine sur cette fiche). D'accord ?
R-MP oui, en gros ce que l'on afait dans la maquete est bien
3. **Armes** : saisies à la main dans Matériel en attendant le catalogue (C équipement). Ça te va ?
Oui, mais on va vite s'ocuper du catalogue.
4. **Anciens PJ** : titre, prénom, crédits, compétences et armes arrivent vides ; le joueur les remplit dans « Modifier la fiche ». OK?
R-MP je pense que ce n'est pas besoin tous les anciens PJs etainet des tests, on va tous les remetre à jour pou rlibére les visuels de toutes façon 

## Capabilities

### New Capabilities
- aucune

### Modified Capabilities
- `fiche-personnage` : mise en page, compétences, armes, matériel et journal, arbre en consultation.
- `jets` : mode console, tubes nixie, attaque avec une arme.
- `panique` : jet de panique lancé depuis le picto cerveau.

## Impact

- `src/core` : `competences.ts` (liste, niveaux, prérequis, + tests) ; champs `titre`, `prenom`, `credits`, `competences`, `armes`, `materiel`, `journal` dans `fiche.ts` (valeurs par défaut pour les anciens PJ).
- `src/ui` : `FicheComplete` réécrite (en-tête, mode console), nouveaux `Pupitre`, `TubeNixie`, `Materiel`, `Arbre`. Police « Nixie One » (Google Fonts, licence OFL).
- `firestore.rules` : liste blanche des champs du PJ à compléter (à republier).
- Estimation : environ 1,5 jour. Avec `creation-guidee`, on dépasse les 2 jours ETP visés : c'est à toi de dire si on garde les deux.
R-MP, je pense que ce sera beaucoup moins, car nous avons fait l'essentile du travail, donc oui on garde le max, je m'éclate et j'ai du temps
