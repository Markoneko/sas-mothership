# Delta : fiche-personnage

## ADDED Requirements

### Requirement: Augmenter ou baisser le stress et les crédits
Toucher la jauge de stress ou les crédits SHALL ouvrir, à la place du pupitre, un panneau AUGMENTER / BAISSER, sur la fiche du joueur comme sur celle ouverte par le Warden. Le montant SHALL se composer avec des touches (+1, +2, +5 pour le stress ; +10, +100, +1000 pour les crédits) ou se taper. Le panneau MUST montrer la valeur avant et après, et ANNULER MUST défaire le dernier changement tant que la valeur n'a pas bougé depuis. Le stress MUST rester entre le stress minimum et 20 ; au-delà de 20, la fiche demande de retirer le surplus à une stat ou une sauvegarde, comme après un jet. Les crédits MUST NOT passer sous 0. La case « payer » du catalogue reste inchangée.

#### Scenario: Stress augmenté
- **WHEN** le PJ a 7 de stress et le joueur touche la jauge, +2 puis VALIDER
- **THEN** il a 9 de stress

#### Scenario: Stress baissé sous le minimum
- **WHEN** le PJ a 7 de stress, un minimum de 3, et le joueur baisse de 10
- **THEN** il a 3 de stress

#### Scenario: Crédits trouvés
- **WHEN** le PJ a 420 crédits et le joueur augmente de 1200
- **THEN** il a 1620 crédits

#### Scenario: Erreur de saisie
- **WHEN** le joueur touche ANNULER juste après
- **THEN** il retrouve ses 420 crédits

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
