## ADDED Requirements

### Requirement: Comlink joueur
Hors mode Warden, le Comlink SHALL demander une fois le pseudo du joueur, ou permettre de créer son badge, et s'en souvenir. Il MUST montrer seulement les PJ de ce joueur dans la mission du tableau, avec leur fiche, leur pion, leur lien téléphone et IN MEMORIAM. Leur lien téléphone et son QR code MUST être repliés par défaut. IN MEMORIAM MUST être en haut du Comlink, ouvert, même mission terminée.

#### Scenario: Premier lancement
- **WHEN** A. ouvre le Comlink pour la première fois
- **THEN** il voit J'AI DÉJÀ UN BADGE, CRÉER MON BADGE et JE SUIS LE WARDEN

#### Scenario: Ses PJ seulement
- **WHEN** A. a un PJ dans la mission et M. en a deux
- **THEN** le Comlink de A. ne liste que le sien

#### Scenario: Même badge partout
- **WHEN** A. a créé son badge « Alix » sur son téléphone et tape « alix » dans le Comlink
- **THEN** le Comlink montre ses PJ de la mission

#### Scenario: Nom déjà pris
- **WHEN** quelqu'un crée un badge « Alix » alors qu'il existe
- **THEN** l'appli répond « Ce pseudo est déjà pris »
