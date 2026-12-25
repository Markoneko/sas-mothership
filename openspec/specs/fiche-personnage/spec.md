# fiche-personnage Specification

## Purpose

Donner à chaque PJ une fiche complète, remplie à la main, identique sur le téléphone et dans le Comlink.

## Requirements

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

### Requirement: Classe et réponse au trauma
La classe SHALL se choisir parmi Marine, Androïde, Scientifique et Teamster. La fiche MUST afficher la réponse au trauma de la classe choisie (livre, étape 6 de la création), sans saisie.

#### Scenario: Choix de la classe
- **WHEN** le joueur choisit la classe Teamster
- **THEN** la fiche affiche « Une fois par session, tu peux prendre l'avantage sur un jet de panique »

### Requirement: High Score
La fiche SHALL afficher le High Score du PJ (nombre de séances survécues), modifiable à la main, à partir de 0. Sur la fiche, son libellé MUST être abrégé en « PH » (« HS » en anglais), pour tenir sur la même ligne que les crédits et le picto matériel.

#### Scenario: Nouvelle séance survécue
- **WHEN** le joueur passe son High Score de 3 à 4
- **THEN** la fiche affiche 4 sur le téléphone et dans le Comlink

### Requirement: Saisie à la main
Le joueur SHALL pouvoir modifier chaque valeur de la fiche en mode « Modifier la fiche ». Les stats et sauvegardes MUST rester entre 0 et 99, les PV et blessures entre 0 et leur max, le stress minimum entre 2 et 20, et le stress entre le stress minimum et 20. Hors de ce mode, le stress SHALL changer par les jets, la panique, le repos, les blessures et le panneau de stress.

#### Scenario: Valeur hors bornes
- **WHEN** le joueur saisit 120 en Force
- **THEN** la Force enregistrée est 99

#### Scenario: Stress sous le minimum
- **WHEN** le stress minimum est 3 et le joueur saisit 2 en stress
- **THEN** le stress enregistré est 3

### Requirement: Synchronisation de la fiche
Une modification de la fiche SHALL être visible sur l'autre écran (téléphone ou Comlink) en moins de 2 secondes.

#### Scenario: Modification sur le téléphone
- **WHEN** le joueur passe ses PV de 12 à 9 sur son téléphone
- **THEN** le Comlink ouvert sur ce PJ affiche 9 PV en moins de 2 secondes

#### Scenario: Ancienne fiche de test
- **WHEN** on ouvre un PJ créé avant cette proposition
- **THEN** sa fiche s'affiche avec des valeurs par défaut au lieu d'une erreur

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

### Requirement: Compétences sur la fiche
La fiche SHALL lister les compétences du PJ avec leur bonus : +10 pour une Formée, +15 pour une Expert, +20 pour une Maître. Le joueur SHALL pouvoir en ajouter ou en retirer dans « Modifier la fiche ».

#### Scenario: Compétence Expert
- **WHEN** le PJ a Armes à feu
- **THEN** la fiche affiche « Armes à feu +15 »

### Requirement: Arbre des compétences
Depuis la fiche, le joueur SHALL pouvoir consulter l'arbre des compétences du livre. Toucher une compétence MUST afficher son bonus, si elle est acquise, disponible ou verrouillée, ses prérequis (ceux acquis cochés) et ce qu'elle débloque ; ses prérequis MUST clignoter en vert sur l'arbre. Il suffit d'un prérequis acquis pour qu'une compétence soit disponible.

#### Scenario: Prérequis d'une Maître
- **WHEN** le PJ a Armes à feu et touche Commandement dans l'arbre
- **THEN** l'arbre indique « Disponible », coche Armes à feu, et Pilotage et Armes à feu clignotent en vert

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

### Requirement: Langue de l'interface
Un petit bouton à droite du bandeau SHALL afficher la langue en cours (« FR » ou « EN ») et la changer au toucher. Le choix MUST être gardé sur l'appareil. Le bandeau, la fiche, l'écran matériel et journal et l'arbre des compétences (noms des compétences compris) SHALL suivre la langue choisie ; ce que le joueur a saisi (noms, notes, armes) et la table de panique importée restent tels quels.

#### Scenario: Passer en anglais
- **WHEN** le joueur touche « FR » à droite du bandeau
- **THEN** le bouton affiche « EN », la fiche affiche « SAVES », « STATS », « SKILLS » et « Firearms +15 », et le choix est encore là à la prochaine ouverture

### Requirement: Pion posé en glissant le portrait
Dans le Comlink, le joueur SHALL pouvoir glisser le portrait de la fiche sur le tableau Miro : le pion du PJ est posé à l'endroit lâché, ou y est déplacé s'il existe déjà. Le bouton « Poser le pion » reste en secours.

#### Scenario: Glisser le portrait
- **WHEN** le Warden glisse le portrait de Strasius du Comlink vers le tableau
- **THEN** le pion de Strasius apparaît là où il l'a lâché

### Requirement: Anglais partout
Le bouton FR / EN du bandeau SHALL aussi traduire la création guidée (dossier de recrutement, classes, réponses au trauma, étapes et boutons), l'écran du joueur (nouveau PJ, badge, « Mes PJ », messages) et le Comlink du Warden. Ce que le joueur ou le Warden a saisi MUST rester tel quel.

#### Scenario: Créer un PJ en anglais
- **WHEN** le joueur passe en « EN » puis crée un PJ
- **THEN** le dossier de recrutement affiche « Android », « Scientist », les réponses au trauma en anglais, et chaque étape et bouton de la création est en anglais

#### Scenario: Mes PJ en anglais
- **WHEN** le joueur est en « EN » et ouvre son badge
- **THEN** la liste s'intitule « MY PCs » et les noms de ses PJ restent tels qu'il les a saisis

### Requirement: Habillage cathodique et lisibilité
Tous les écrans de l'appli SHALL partager un habillage d'écran cathodique : fond noir, ambre pour l'interface, vert pour les portraits et les informations du Warden, rouge pour les dégâts et la panique. Aucun texte utile ne MUST faire moins de 14 px, et chaque texte MUST avoir un contraste d'au moins 4,5 pour 1 avec son fond. Les effets animés MUST s'arrêter si l'appareil demande moins d'animations.

#### Scenario: Petit téléphone
- **WHEN** le joueur ouvre sa fiche sur un écran de 360 px de large
- **THEN** tout se lit sans zoom ni défilement horizontal

#### Scenario: Moins d'animations
- **WHEN** l'appareil est réglé sur « réduire les animations »
- **THEN** le scintillement de l'écran et les clignotements sont coupés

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
