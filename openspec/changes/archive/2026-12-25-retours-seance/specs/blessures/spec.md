# Delta : blessures

## MODIFIED Requirements

### Requirement: Armure
La réduction de dégâts SHALL être retirée d'abord. Un coup inférieur aux PA portés MUST être arrêté. Un coup égal ou supérieur MUST détruire l'armure, et seul le reste touche les PV. Un coup anti-armure (AA) MUST détruire l'armure et toucher les PV en entier. Quand le PJ porte une armure, le panneau SHALL proposer une coche « SANS ARMURE » pour les dégâts qu'elle n'arrête pas (chute, poison) : tout touche les PV, sans réduction, et l'armure MUST rester intacte. SANS ARMURE et AA MUST s'exclure.

#### Scenario: Coup arrêté
- **WHEN** le PJ porte PA 3 et encaisse 2
- **THEN** ses PV et son armure ne changent pas

#### Scenario: Armure détruite
- **WHEN** le PJ porte PA 3, a 12 PV et encaisse 5
- **THEN** son armure est marquée détruite et il a 10 PV

#### Scenario: Anti-armure
- **WHEN** le PJ porte PA 3, a 12 PV et encaisse 5 avec AA
- **THEN** son armure est marquée détruite et il a 7 PV

#### Scenario: Chute
- **WHEN** le PJ porte PA 3, a 12 PV, coche SANS ARMURE et encaisse 5
- **THEN** il a 7 PV et son armure n'est pas détruite
