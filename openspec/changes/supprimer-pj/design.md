# Design

- Fiche : champ `supprime: true` (absent sinon). Une transaction met `supprime: true`, `equipage: ''`, et efface `visages/{visage}` si `personnage` correspond au PJ.
- Règles : `supprime` ajouté à la liste des champs modifiables (une fois vrai, il ne redevient pas faux sauf option A) ; `visages/{v}` : delete permis aussi quand `pris == true` si le PJ `personnage` existe et a `supprime == true`.
- Listes (« Mes PJ », membres d'équipage, Comlink) : filtre côté client `!p.supprime` (pas d'index Firestore à créer).
- Lien d'une fiche supprimée : message « PJ supprimé » et retour au badge.
- Confirmation : `nomConfirme(tape, nom)` réutilise la normalisation du mot de sécurité (casse, accents, espaces).
