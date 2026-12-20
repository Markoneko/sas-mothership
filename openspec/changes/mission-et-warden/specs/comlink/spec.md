## ADDED Requirements

### Requirement: Comlink joueur
Hors mode Warden, le Comlink SHALL demander le badge du joueur une fois, ou permettre de le créer, et s'en souvenir. Il MUST montrer seulement les PJ de ce joueur dans la mission du tableau, avec leur fiche, leur pion, leur lien téléphone et IN MEMORIAM.

#### Scenario: Premier lancement
- **WHEN** A. ouvre le Comlink pour la première fois
- **THEN** il voit COLLE TON BADGE, CRÉER MON BADGE et JE SUIS LE WARDEN

#### Scenario: Ses PJ seulement
- **WHEN** A. a un PJ dans la mission et M. en a deux
- **THEN** le Comlink de A. ne liste que le sien
