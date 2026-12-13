## ADDED Requirements

### Requirement: Catalogue du livre
Le catalogue SHALL contenir les armes, les armures et les objets du livre, en résumé : pour une arme son coût, sa portée, ses dégâts, ses coups, sa blessure et son spécial ; pour une armure son coût, ses PA, son O2, sa vitesse et son spécial ; pour un objet son coût et une description courte. Le catalogue MUST être importé une seule fois par le Warden depuis le Comlink et MUST NOT figurer dans le dépôt.

#### Scenario: Import par le Warden
- **WHEN** le Warden importe le fichier du catalogue depuis le Comlink
- **THEN** le Comlink indique le nombre d'armes, d'armures et d'objets importés, et les téléphones peuvent s'en servir

#### Scenario: Pas de catalogue
- **WHEN** aucun catalogue n'a été importé
- **THEN** l'écran matériel propose seulement la saisie libre

### Requirement: Ajouter depuis le catalogue
Dans l'écran matériel, le « + » des armes, des armures et des objets SHALL proposer la liste du catalogue avec une recherche. Choisir une ligne MUST pré-remplir le formulaire, que le joueur peut modifier avant d'ajouter.

#### Scenario: Ajouter un revolver
- **WHEN** le joueur cherche « revol » et choisit le revolver
- **THEN** le formulaire d'arme est rempli (dégâts, munitions 6/6, portée, blessure, compétence Armes à feu) et AJOUTER le met dans ses armes
