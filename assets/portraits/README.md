# Portraits

Dépose ici, dans `src/`, les portraits des PJ : **128×197 px**, style comlink vert/noir, JPEG ou PNG.

## Nommage

`<classe>-<genre>-<numéro>-<état>.jpg`, en minuscules :

| Partie | Valeurs |
| --- | --- |
| classe | `ma` marine · `sc` scientifique · `an` androïde · `ro` routier |
| genre | `f` · `m` · `n` |
| numéro | `01` à `99` (plusieurs visages d'une même classe et d'un même genre) |
| état | `normal` · `action` · `panique` |

Exemple : `sc-f-01-panique.jpg`. Chaque visage doit avoir ses trois états.

## Catalogue

`npm run portraits` vérifie les fichiers (nom, taille, états complets), les copie dans `public/portraits/` et écrit `catalogue.json`.
Il tourne tout seul avant `npm run dev` et `npm run build`. `public/` est généré : ne pas l'éditer.

## Bordure

Chaque portrait porte une bordure sombre de 2 px (couleur `#040e06`) dessinée dans l'image, comme les premiers portraits. Les images reçues sans bordure la reçoivent à l'ajout du pack.
