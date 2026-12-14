## ADDED Requirements

### Requirement: Supprimer un PJ
« Modifier la fiche » SHALL proposer SUPPRIMER CE PJ. La suppression MUST être confirmée en tapant le nom du PJ (sans tenir compte des majuscules ni des accents). Un PJ supprimé SHALL quitter « Mes PJ », son équipage et la barre d'équipage, et son portrait MUST redevenir libre tout de suite. La fiche MUST rester dans la base, marquée supprimée ; son lien SHALL afficher « PJ supprimé ».

#### Scenario: Confirmation par le nom
- **WHEN** le joueur touche SUPPRIMER CE PJ pour « Cpl. Davis » et tape « cpl. davis »
- **THEN** le bouton SUPPRIMER s'active, et le PJ disparaît de « Mes PJ » une fois touché

#### Scenario: Portrait libéré
- **WHEN** le PJ au portrait `ma-m-03` est supprimé
- **THEN** `ma-m-03` est de nouveau proposé à la création d'un PJ

#### Scenario: Mauvais nom
- **WHEN** le joueur tape « Davis » pour « Cpl. Davis »
- **THEN** le bouton SUPPRIMER reste grisé
