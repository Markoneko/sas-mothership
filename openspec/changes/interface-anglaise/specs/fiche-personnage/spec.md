## ADDED Requirements

### Requirement: Anglais partout
Le bouton FR / EN du bandeau SHALL aussi traduire la création guidée (dossier de recrutement, classes, réponses au trauma, étapes et boutons), l'écran du joueur (nouveau PJ, badge, « Mes PJ », messages) et le Comlink du Warden. Ce que le joueur ou le Warden a saisi MUST rester tel quel.

#### Scenario: Créer un PJ en anglais
- **WHEN** le joueur passe en « EN » puis crée un PJ
- **THEN** le dossier de recrutement affiche « Android », « Scientist », les réponses au trauma en anglais, et chaque étape et bouton de la création est en anglais

#### Scenario: Mes PJ en anglais
- **WHEN** le joueur est en « EN » et ouvre son badge
- **THEN** la liste s'intitule « MY PCs » et les noms de ses PJ restent tels qu'il les a saisis
