# Design

## Catalogue

Document Firestore `tables/equipement` : `{ armes: LigneArme[], armures: LigneArmure[], objets: LigneObjet[] }`.

- `LigneArme` : `nom`, `cout` (crédits), `portee` (`adjacent` | `proche` | `longue` | `extreme`), `degats` (texte, ex. « 3d10 »), `coups` (0 = sans munitions, -1 = illimité), `blessure`, `special`, `competence` (id proposé : Armes à feu, Corps à corps…).
- `LigneArmure` : `nom`, `cout`, `pa`, `o2`, `vitesse` (`normale` | `desavantage`), `special`.
- `LigneObjet` : `nom`, `cout`, `description`.

Même circuit que `tables/livre` : fichier JSON privé, import depuis le Comlink, validation dans `src/core` avant écriture, lecture seule pour tous.

## Fiche

- `Arme` : + `portee`, `blessure`, `special` (facultatifs, chaînes courtes).
- `Armure` : `{ nom, pa, o2, vitesse, special, portee: boolean, detruite: boolean }`, liste `armures` (max 6).
- Migration : à la lecture (`normaliserFiche`), un objet du matériel qui contient « PA n » devient une armure (non portée) ; la fonction `armures()` actuelle disparaît.

## Écrans

- « + » d'une section : un champ de recherche et la liste du catalogue filtrée ; une ligne choisie remplit le formulaire existant. Sans catalogue importé, le formulaire libre seul.
- Pupitre : sous le nom de l'arme, « Longue · Gunshot · spécial ».
