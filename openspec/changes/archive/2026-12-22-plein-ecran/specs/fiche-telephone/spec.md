# Spec Delta

## ADDED Requirements

### Requirement: Appli installable en plein écran
La page du téléphone SHALL pouvoir être ajoutée à l'écran d'accueil et s'ouvrir alors sans les barres du navigateur. L'accueil et MES PJ SHALL expliquer comment faire, et ne plus le montrer une fois l'appli installée. Sans installation, l'appli MUST fonctionner comme avant.

#### Scenario: Installer sur Android
- **WHEN** le joueur touche INSTALLER et accepte
- **THEN** une icône SAS// apparaît sur son écran d'accueil et ouvre l'appli en plein écran

#### Scenario: Sur iPhone
- **WHEN** le joueur ouvre l'accueil sur un iPhone
- **THEN** une ligne lui dit de toucher Partager puis « Sur l'écran d'accueil »

#### Scenario: Déjà installée
- **WHEN** le joueur ouvre l'appli depuis son icône
- **THEN** l'aide n'apparaît plus, et le plein écran reste quand il passe de MES PJ à sa fiche
