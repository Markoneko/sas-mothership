# Spec Delta

## MODIFIED Requirements

### Requirement: Contenu de la fiche
La fiche d'un PJ SHALL contenir son titre, son nom, son prénom, sa classe, sa réponse au trauma, son High Score, ses crédits, ses 4 stats (Force, Vitesse, Intellect, Combat), ses 3 sauvegardes (Santé mentale, Peur, Corps), ses PV actuels et max, ses blessures actuelles et max, son stress et son stress minimum, ses compétences, ses armes, ses conditions et son mot de sécurité, caché hors saisie. Les PV, les blessures et le stress MUST s'afficher en jauges : « PV / max », « blessures / max » et « stress / 20 », le stress minimum étant marqué sur sa jauge.

#### Scenario: Fiche affichée
- **WHEN** le joueur ouvre la fiche de son PJ sur le téléphone ou dans le Comlink
- **THEN** il voit toutes ces valeurs sans défilement horizontal

#### Scenario: Saisie du mot de sécurité
- **WHEN** le joueur saisit son mot de sécurité et appuie sur « Voir »
- **THEN** le mot s'affiche en clair, et redevient caché avec « Cacher »

#### Scenario: Stress et minimum
- **WHEN** le PJ a 7 de stress et un stress minimum de 3
- **THEN** la jauge de stress affiche « 7 / 20 » et ses 3 premiers segments sont marqués comme minimum

### Requirement: Mise en page de la fiche
La fiche SHALL tenir sur une seule page, sans onglets, dans cet ordre : bandeau ; portrait sur la moitié de la largeur avec la classe dessous et, à droite, titre, nom, prénom, High Score, crédits, picto matériel et journal, picto cerveau et TRAUMA, case PANIQUE ET BLESSURES ; jauges de PV, blessures et stress ; stats ; sauvegardes ; compétences ; armes ; derniers jets. Le pupitre de jet (tubes, touche de dés à gauche, [+] et [–], ENTRÉE) SHALL rester fixe en bas de l'écran, toujours visible, sans cacher la fin de la fiche. Le texte du trauma MUST rester caché jusqu'à ce que le joueur touche TRAUMA ou lance un jet de panique.

Il n'y a plus de boutons NORMAL / ACTION : toucher le portrait SHALL passer de l'état normal à l'état action et inversement (sauf en panique, où « Reprendre ses esprits » apparaît sous le portrait). Les compétences du PJ MUST rester lisibles hors du mode console. Dans l'écran matériel, les formulaires d'ajout d'objet et d'arme SHALL rester repliés derrière un « + » à côté de leur titre (recette du 12 déc. 2026).

#### Scenario: Portrait normal / action
- **WHEN** le PJ est en état normal et le joueur touche son portrait
- **THEN** le portrait passe en état action, sur la fiche et sur le pion Miro

#### Scenario: Trauma replié
- **WHEN** le joueur ouvre la fiche
- **THEN** il voit « TRAUMA » sans le texte, et le texte s'affiche quand il touche TRAUMA

#### Scenario: Pupitre toujours visible
- **WHEN** le joueur fait défiler sa fiche jusqu'aux armes et en touche une
- **THEN** le pupitre est visible en bas de l'écran et il lance son jet sans remonter

## ADDED Requirements

### Requirement: Habillage cathodique et lisibilité
Tous les écrans de l'appli SHALL partager un habillage d'écran cathodique : fond noir, ambre pour l'interface, vert pour les portraits et les informations du Warden, rouge pour les dégâts et la panique. Aucun texte utile ne MUST faire moins de 14 px, et chaque texte MUST avoir un contraste d'au moins 4,5 pour 1 avec son fond. Les effets animés MUST s'arrêter si l'appareil demande moins d'animations.

#### Scenario: Petit téléphone
- **WHEN** le joueur ouvre sa fiche sur un écran de 360 px de large
- **THEN** tout se lit sans zoom ni défilement horizontal

#### Scenario: Moins d'animations
- **WHEN** l'appareil est réglé sur « réduire les animations »
- **THEN** le scintillement de l'écran et les clignotements sont coupés
