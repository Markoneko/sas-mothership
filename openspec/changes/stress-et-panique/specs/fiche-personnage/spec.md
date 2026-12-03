# Spec Delta

## MODIFIED Requirements

### Requirement: Contenu de la fiche
La fiche d'un PJ SHALL contenir son nom, sa classe, sa réponse au trauma, son High Score, ses 4 stats (Force, Vitesse, Intellect, Combat), ses 3 sauvegardes (Santé mentale, Peur, Corps), ses PV actuels et max, ses blessures actuelles et max, son stress et son stress minimum, ses conditions et son mot de sécurité, caché hors saisie. Le stress MUST s'afficher sous la forme « stress / minimum », les PV « PV / max » et les blessures « blessures / max ».

#### Scenario: Fiche affichée
- **WHEN** le joueur ouvre la fiche de son PJ sur le téléphone ou dans le Comlink
- **THEN** il voit toutes ces valeurs sans défilement horizontal

#### Scenario: Saisie du mot de sécurité
- **WHEN** le joueur saisit son mot de sécurité et appuie sur « Voir »
- **THEN** le mot s'affiche en clair, et redevient caché avec « Cacher »

#### Scenario: Stress et minimum
- **WHEN** le PJ a 7 de stress et un stress minimum de 3
- **THEN** la fiche affiche « 7 / 3 » sous l'intitulé Stress / min

### Requirement: Saisie à la main
Le joueur SHALL pouvoir modifier chaque valeur de la fiche en mode « Modifier la fiche ». Les stats et sauvegardes MUST rester entre 0 et 99, les PV et blessures entre 0 et leur max, le stress minimum entre 2 et 20, et le stress entre le stress minimum et 20. Hors de ce mode, le stress ne SHALL changer que par les jets, la panique et le repos.

#### Scenario: Valeur hors bornes
- **WHEN** le joueur saisit 120 en Force
- **THEN** la Force enregistrée est 99

#### Scenario: Stress sous le minimum
- **WHEN** le stress minimum est 3 et le joueur saisit 2 en stress
- **THEN** le stress enregistré est 3
