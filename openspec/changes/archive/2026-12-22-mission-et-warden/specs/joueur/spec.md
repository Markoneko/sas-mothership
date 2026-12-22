## ADDED Requirements

### Requirement: PJ toujours à un joueur
Tout PJ créé par un joueur MUST appartenir à son badge. Le téléphone SHALL ne plus proposer « PJ SANS BADGE ». Un badge SHALL se créer avec un pseudo unique, sans mot de passe ; taper ce pseudo SHALL l'ouvrir ensuite sur le téléphone comme dans Miro. La fiche d'un PJ ouverte sur le téléphone SHALL toujours proposer « + NOUVEAU PJ » (vers le badge retenu, ou la création d'un badge).

#### Scenario: Fiche d'un PJ venu de Miro
- **WHEN** A. ouvre sur son téléphone le lien d'un PJ créé dans le Comlink
- **THEN** le menu du bandeau propose « + NOUVEAU PJ »

### Requirement: Changer de badge sur le téléphone
La page du badge SHALL proposer CHANGER DE BADGE, qui oublie le badge retenu et revient à l'accueil. Chaque fiche ouverte avec un badge SHALL proposer ← MES PJ.

#### Scenario: Téléphone partagé
- **WHEN** A. touche CHANGER DE BADGE sur la page de son badge
- **THEN** l'accueil propose de nouveau J'AI DÉJÀ UN BADGE et CRÉER MON BADGE, et REPRENDRE MON BADGE n'apparaît plus
