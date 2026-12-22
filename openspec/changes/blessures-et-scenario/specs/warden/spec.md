# Spec Delta

## MODIFIED Requirements

### Requirement: Gestes du Warden
Seul le Comlink Warden SHALL proposer, dans un bloc OUTILS WARDEN toujours visible en haut (sans avoir à choisir un PJ) : créer ou relier, renommer, terminer et réactiver la mission ; importer la table de panique et des blessures, les tables du livre et le catalogue d'équipement ; voir les badges des joueurs ; voir tous les PJ de la mission ; charger le scénario de la mission et ouvrir ses onglets PNJ et MATÉRIEL ; supprimer ou déclarer mort un PJ qui n'est pas à lui.

#### Scenario: Terminer sans choisir de PJ
- **WHEN** le Warden ouvre son Comlink sur un tableau dont la mission est en cours, sans toucher aucun PJ
- **THEN** OUTILS WARDEN propose RENOMMER et TERMINER ; une fois terminée, RÉACTIVER

#### Scenario: Mission créée sur le téléphone
- **WHEN** le Warden a créé « Bug Hunt » sur la page Warden du téléphone et ouvre son Comlink Warden sur un tableau sans mission
- **THEN** il peut relier « Bug Hunt » à ce tableau (recette du 20 déc.)

#### Scenario: Tableau sans mission
- **WHEN** un joueur ouvre le Comlink d'un tableau sans mission
- **THEN** il lit « En attente de la mission du Warden » et ne peut pas en créer

#### Scenario: Comlink joueur
- **WHEN** un joueur ouvre le Comlink avec son badge
- **THEN** il ne voit ni les imports, ni le scénario, ni les badges des autres, ni les gestes sur la mission
