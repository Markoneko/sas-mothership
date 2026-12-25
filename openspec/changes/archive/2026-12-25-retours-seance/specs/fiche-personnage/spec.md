# Delta : fiche-personnage

## ADDED Requirements

### Requirement: Augmenter ou baisser le stress et les crédits
Toucher la jauge de stress ou les crédits SHALL ouvrir, à la place du pupitre, un panneau de six touches qui changent la valeur tout de suite : +1, +5, +10, −1, −5, −10 pour le stress ; +5, +10, +100, −5, −10, −100 pour les crédits. Le Warden SHALL avoir le même sur la fiche d'un PJ. Le stress MUST rester entre son minimum et 20 ; au-delà, la fiche demande de retirer le surplus à une stat ou une sauvegarde, et baisser le stress reprend d'abord ce surplus. Les crédits MUST NOT passer sous 0.

#### Scenario: Stress augmenté
- **WHEN** le PJ a 7 de stress et le joueur touche la jauge puis +5
- **THEN** il a 12 de stress

#### Scenario: Stress baissé sous le minimum
- **WHEN** le PJ a 7 de stress, un minimum de 3, et le joueur touche −10
- **THEN** il a 3 de stress

#### Scenario: Faute de frappe au-delà de 20
- **WHEN** le PJ a 19 de stress et le joueur touche +5 puis −5
- **THEN** il a de nouveau 19 de stress et rien à retirer

#### Scenario: Crédits trouvés
- **WHEN** le PJ a 420 crédits et le joueur touche +100 deux fois
- **THEN** il a 620 crédits

## MODIFIED Requirements

### Requirement: Saisie à la main
Le joueur SHALL pouvoir modifier chaque valeur de la fiche en mode « Modifier la fiche ». Les stats et sauvegardes MUST rester entre 0 et 99, les PV et blessures entre 0 et leur max, le stress minimum entre 2 et 20, et le stress entre le stress minimum et 20. Hors de ce mode, le stress SHALL changer par les jets, la panique, le repos, les blessures et le panneau de stress.

#### Scenario: Valeur hors bornes
- **WHEN** le joueur saisit 120 en Force
- **THEN** la Force enregistrée est 99

#### Scenario: Stress sous le minimum
- **WHEN** le stress minimum est 3 et le joueur saisit 2 en stress
- **THEN** le stress enregistré est 3

### Requirement: Matériel et journal
Un picto « tablette » à côté des crédits SHALL ouvrir un écran matériel et journal : objets, armes (nom, dégâts, compétence, munitions, portée, blessure, spécial), armures (nom, PA, O2, vitesse, spécial, portée, détruite), trinket, patch et notes datées, avec un retour vers la fiche. Une arme à munitions SHALL avoir un bouton RECHARGER qui remet le chargeur plein. Chaque armure SHALL avoir une coche « portée » ; la fiche MUST afficher les armures portées sous les armes, avec leurs PA (et RD), ou « DÉTRUITE ». Un trinket ou un patch trop long pour une ligne MUST passer à la ligne, dans une case qui grandit avec lui. Une fiche dont les armures étaient des objets « PA n » MUST les retrouver en armures portées.

#### Scenario: Ajouter une note
- **WHEN** le joueur écrit « Carte d'accès niveau 2 » dans le journal
- **THEN** la note apparaît en tête du journal avec sa date, sur le téléphone et dans le Comlink

#### Scenario: Porter une armure
- **WHEN** le joueur a une combinaison spatiale (PA 3) et la marque portée
- **THEN** la fiche affiche « PA 3 » sous les armes

#### Scenario: Recharger
- **WHEN** une arme a 1 coup sur 6 et le joueur touche RECHARGER
- **THEN** elle affiche 6/6

#### Scenario: Trinket long
- **WHEN** le trinket du PJ fait 63 caractères sur un écran de 360 px
- **THEN** il se lit en entier dans sa case, sur plusieurs lignes

### Requirement: High Score
La fiche SHALL afficher le High Score du PJ (nombre de séances survécues), modifiable à la main, à partir de 0. Sur la fiche, son libellé MUST être abrégé en « PH » (« HS » en anglais), pour tenir sur la même ligne que les crédits et le picto matériel.

#### Scenario: Nouvelle séance survécue
- **WHEN** le joueur passe son High Score de 3 à 4
- **THEN** la fiche affiche 4 sur le téléphone et dans le Comlink
