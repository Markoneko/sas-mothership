# Design

## Catalogue

Document Firestore `tables/equipement` : `{ armes: LigneArme[], armures: LigneArmure[], objets: LigneObjet[] }`.

- `LigneArme` : `nom`, `cout` (crédits), `portee` (`adjacent` | `proche` | `longue` | `extreme`), `degats` (texte, ex. « 3d10 »), `coups` (0 = sans munitions, -1 = illimité), `blessure`, `special`, `competence` (id proposé : Armes à feu, Corps à corps…).
- `LigneArmure` : `nom`, `cout`, `pa`, `rd`, `lourde` (Vitesse [–]), `o2`, `special`.
- Noms et textes en `{ fr, en }`.
- `LigneObjet` : `nom`, `cout`, `description`.

Même circuit que `tables/livre` : fichier JSON privé, import depuis le Comlink, validation dans `src/core` avant écriture, lecture seule pour tous.

## Fiche

- `Arme` : + `portee`, `blessure`, `special` (facultatifs, chaînes courtes).
- `Armure` : `{ nom, pa, rd, lourde, o2, special, porte, detruite, ref }`, liste `armures` (max 6). Plusieurs armures peuvent être cochées « portée » (décision 3).
- Migration : à la lecture (`normaliserFiche`), une fiche sans liste `armures` voit ses objets « PA n » devenir des armures portées. Matériel et armures s'écrivent toujours ensemble, pour que la conversion soit enregistrée sans rien perdre.

## Écrans

- « + » d'une section : un champ de recherche et la liste du catalogue filtrée ; une ligne choisie remplit le formulaire existant. Sans catalogue importé, le formulaire libre seul.
- Pupitre : sous le nom de l'arme, « Longue · Gunshot · spécial ».

## Options

- A. Jet de dégâts : `lancerDegats` lit « 3d10 », « 1d10+1 », « 1 », « For/10 » ; un d10 va de 1 à 10. Le jet (type `degats`) entre dans les derniers jets, les tubes montrent le total. Un jet de dégâts ne cache pas un jet de panique à faire.
- B. Munitions : un tir avec une arme à chargeur retire un coup ; chargeur vide = ENTRÉE grisée, « CLIC ».
- C. Payer : case à l'ajout depuis le catalogue, grisée sans assez de crédits.
- D. Lots : `equiperDuLot` reconnaît armures (PA n), armes et objets du catalogue, « (comme scalpel) », les coups chargés (« 1 balle ») et la réserve (« 3 chargeurs »).
- E. RD et AA affichés (armure portée, pupitre) ; le calcul reste au Warden.
