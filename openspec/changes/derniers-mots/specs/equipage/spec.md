## ADDED Requirements

### Requirement: Derniers mots
La fenêtre LE PJ EST MORT SHALL proposer trois champs facultatifs : la date (texte libre, préremplie « JJ/MM/2126 » (date du jeu à compléter)), les conditions de la mort et les « FAMOUS LAST WORDS » (titre en anglais dans les deux langues). Sur la fiche d'un mort, ils MUST s'afficher sous le portrait barré, la date saisie remplaçant la date réelle. Ils SHALL rester modifiables dans « Modifier la fiche » et MUST être gardés après RAMENER À LA VIE.

#### Scenario: Mort racontée
- **WHEN** le joueur déclare « Cpl. Davis » mort avec la date « 12/03/2126 », les conditions « Dévoré dans la soute B » et les derniers mots « It's just a cat »
- **THEN** sous le portrait barré s'affichent « MORT LE 12/03/2126 », « Dévoré dans la soute B » et « “It's just a cat” », en français comme en anglais

#### Scenario: Mort sans texte
- **WHEN** le joueur déclare la mort sans remplir les champs
- **THEN** la fiche affiche « MORT LE » et la date du jour, sans autre texte
