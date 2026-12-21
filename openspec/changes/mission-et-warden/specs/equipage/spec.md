## MODIFIED Requirements

### Requirement: Nouveau PJ
Un joueur SHALL pouvoir créer un PJ depuis son badge, sur le téléphone ou dans son Comlink. Un PJ créé dans le Comlink MUST embarquer dans la mission du tableau.

#### Scenario: Dans Miro
- **WHEN** le joueur M. crée « Cpl. Davis » dans le Comlink d'un tableau dont la mission est « Bug Hunt »
- **THEN** « Cpl. Davis » est à M. et embarqué dans « Bug Hunt »

## ADDED Requirements

### Requirement: Mission
Le groupe de PJ qui jouent ensemble SHALL s'appeler **mission** à l'écran (FR « mission », EN « mission »), une par tableau Miro. Le Comlink MUST lister seulement les PJ de la mission du tableau.

#### Scenario: Bandeau
- **WHEN** « Cpl. Davis » est embarqué dans « Bug Hunt »
- **THEN** le bandeau affiche « SAS// Cpl. Davis // Bug Hunt »

### Requirement: Mission introuvable
Un tableau dont la mission n'existe plus dans la base SHALL proposer de nouveau CRÉER LA MISSION.

#### Scenario: Base vidée
- **WHEN** la base a été vidée et le Comlink s'ouvre sur un ancien tableau
- **THEN** il propose CRÉER LA MISSION

### Requirement: Un mort reste dans sa mission
Un PJ mort MUST NOT pouvoir quitter sa mission, et TERMINER LA MISSION MUST NOT le libérer : IN MEMORIAM le garde.

#### Scenario: Après la fin
- **WHEN** « Pvt. Hinton » est mort dans « Bug Hunt » et que le Warden termine la mission
- **THEN** IN MEMORIAM montre toujours « Pvt. Hinton » dans le Comlink du tableau

## REMOVED Requirements

### Requirement: Plusieurs équipages par tableau
**Reason** : une mission par tableau depuis joueur-et-equipage (7 déc.).
**Migration** : aucune, la base repart de zéro.
