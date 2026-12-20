## ADDED Requirements

### Requirement: PJ toujours à un joueur
Tout PJ créé par un joueur MUST appartenir à son badge. Le téléphone SHALL ne plus proposer « PJ SANS BADGE ». Un badge SHALL se créer avec un pseudo unique, sans mot de passe ; taper ce pseudo SHALL l'ouvrir ensuite sur le téléphone comme dans Miro. La fiche d'un PJ ouverte sur le téléphone SHALL toujours proposer « + NOUVEAU PJ » (vers le badge retenu, ou la création d'un badge).

#### Scenario: Fiche d'un PJ venu de Miro
- **WHEN** A. ouvre sur son téléphone le lien d'un PJ créé dans le Comlink
- **THEN** le menu du bandeau propose « + NOUVEAU PJ »
