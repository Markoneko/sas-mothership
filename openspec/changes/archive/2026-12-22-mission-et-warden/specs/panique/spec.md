## MODIFIED Requirements

### Requirement: Table de panique de la partie
Le Warden SHALL importer depuis le Comlink Warden une seule table de panique pour toute la table, comme les tables du livre. Elle MUST servir à tous les PJ, embarqués ou libres. L'import MUST refuser un fichier qui n'a pas exactement 20 entrées valides.

#### Scenario: Import valide
- **WHEN** le Warden importe un fichier de 20 entrées valides
- **THEN** la table est enregistrée pour toute la table et sert à tous les PJ

#### Scenario: PJ libre
- **WHEN** un PJ sans mission rate un jet de panique
- **THEN** l'effet est tiré dans la table importée et s'affiche dans la case EFFETS ; sa condition, s'il en a une, s'ajoute à la fiche

#### Scenario: Fichier invalide
- **WHEN** le fichier importé n'a que 19 entrées
- **THEN** l'import est refusé avec un message, et l'ancienne table est gardée
