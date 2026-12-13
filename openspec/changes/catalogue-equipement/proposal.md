# Proposal

## Why

Aujourd'hui, une arme ou un objet se saisit à la main (nom, dégâts, munitions, « PA n » dans le texte). Le livre (p. 10-16) donne pourtant une liste complète : 24 armes (coût, portée, dégâts, coups, blessure, spécial), 5 armures (coût, PA, O2, vitesse, spécial) et une cinquantaine d'objets (coût, description). Backlog n° 39, et la remarque de la recette création du 13 déc. : « choisir un objet de la liste standard pour pré-remplir ».

## What Changes

- **Catalogue du livre** : armes, armures et objets, en résumé français. Comme les tables de création, il n'est **pas dans le dépôt** (public) : il est importé une seule fois par le Warden depuis le Comlink (document Firebase `tables/equipement`). Je prépare le fichier à importer dans les fichiers du projet.
- **Ajouter depuis le catalogue** : dans l'écran matériel, le « + » des armes, des armures et des objets propose une liste (avec recherche) ; choisir une ligne pré-remplit le formulaire, que le joueur peut encore modifier avant d'ajouter. La saisie libre reste possible.
- **Armes plus complètes** : en plus du nom, des dégâts, de la compétence et des munitions, une arme garde sa **portée**, sa **blessure** (Gunshot, Bleeding…) et son **spécial**. Le pupitre de jet les affiche quand l'arme est choisie. Un bouton **RECHARGER** remet le chargeur plein.
- **Armures à part entière** : une armure a ses PA, son O2, sa vitesse et son spécial (fini le « PA n » caché dans le texte ; les anciens objets « PA n » sont convertis). Le joueur marque l'armure **portée** ; la fiche affiche ses PA sous les armes. Une armure peut être marquée **détruite** (règle p. 28 : dégâts ≥ PA).
- **Fiche d'un objet** : toucher un objet du catalogue affiche sa description courte (règle d'utilisation).

Hors périmètre : marchand et achats en partie (n° 28, plus tard), jet générique de dés (n° 46), effets automatiques des objets (stimpak, automed…).

## Options plus coûteuses (à choisir ou non)

- **A. Jet de dégâts** : sur le pupitre, après un tir réussi, un bouton DÉGÂTS lance les dés de l'arme dans les tubes nixie (2d10, 1d10+1, 1d100…) et enregistre le résultat dans les derniers jets. Avance une partie du n° 46. **+0,5 jour.**
- **B. Munitions qui baissent toutes seules** : chaque jet avec une arme à munitions retire un coup (sans munitions : jet refusé, « CLIC »). **+0,25 jour.**
- **C. Acheter avec ses crédits** : à l'ajout depuis le catalogue, une case « payer » retire le coût des crédits du PJ (refus si pas assez). **+0,25 jour.**
- **D. Lots de départ reliés au catalogue** : à la création, les objets du lot tiré sont reconnus dans le catalogue et arrivent déjà complets (armes avec dégâts et munitions, armure avec PA). **+0,5 jour.**
- **E. Réduction de dégâts et anti-armure** : l'armure lourde (RD 3) et les armes AA (anti-armure) sont signalées sur le pupitre et dans l'armure portée. **+0,25 jour** (affichage seulement, le calcul reste au Warden).

## Questions pour Marko (réponds sous chaque question, préfixe R-MP)

1. **Où vit le catalogue ?** Je propose Firebase, importé par le Warden comme les tables de création (dépôt public). Autre possibilité : seulement les chiffres (dégâts, PA, coûts) dans le code, sans descriptions. Ton choix ?
   R-MP : on met les tables dans firebase comme le reste.
2. **Noms** : noms français (« Fusil à impulsions ») ou noms du livre en anglais (« Pulse Rifle ») ? Ou les deux selon le bouton FR/EN ?
   R-MP : les deux selon le bouton fr/en
3. **Armure portée** : une seule armure portée à la fois (le livre ne cumule pas) ?
   R-MP : on met une Coche des armures. "Portée" ainsi les portees apparaissent sur la fiche sous les armes
4. **Options A à E** : lesquelles prends-tu ?
   R-MP : on tente A à E
5. **Le Warden peut-il ajouter ses propres objets au catalogue** (armes maison d'un scénario) ? Je propose non pour l'instant (backlog).
   R-MP : non. je suis d,accord avec toi. 

## Décisions de Marko (13 déc. 2026)

1. Catalogue dans Firebase (`tables/equipement`), importé par le Warden, comme les tables de création.
2. Noms en français et en anglais, selon le bouton FR / EN (au moment de l'ajout ; le joueur peut renommer).
3. Une coche « portée » sur chaque armure : les armures portées s'affichent sur la fiche, sous les armes (plusieurs possibles).
4. Options A à E retenues.
5. Pas d'objets maison du Warden pour l'instant.
6. « Go » le 13 déc. 2026 (« bon courage pour le taff »).

## Capabilities

### New Capabilities
- `equipement` : catalogue du livre (armes, armures, objets), import par le Warden, ajout au matériel par pré-remplissage.

### Modified Capabilities
- `fiche-personnage` : armes avec portée, blessure et spécial ; armures avec PA, portée et détruite ; recharger.

## Impact

- `src/core/equipement.ts` : types du catalogue, validation, conversion d'une ligne en arme/armure/objet, conversion des anciens « PA n » (+ tests).
- `src/core/fiche.ts` : `Arme` gagne `portee`, `blessure`, `special` ; nouveau `Armure` et liste `armures` sur la fiche.
- Firestore : document `tables/equipement` ; `firestore.rules` à republier (nouveaux champs de la fiche aussi).
- `src/ui/Materiel.tsx`, `src/ui/FicheComplete.tsx` (pupitre, armure sous les armes), `src/miro/panel.tsx` (ligne d'import).
- Fichier privé `/mnt/project-files/sas-mothership/catalogue-equipement.json` (résumé FR, jamais dans le dépôt).
- Estimation : environ 1,5 jour sans option ; jusqu'à 3,25 jours avec toutes (retenues).
