# Recette : catalogue d'équipement

Chaque ligne vient d'un « Scenario » de `openspec/changes/catalogue-equipement/specs/`. À tester sur le téléphone (`…/dev/mobile.html`) et dans le Comlink SAS-dev.

**Avant de commencer** :
1. Republier `firestore.rules` dans la console Firebase (document `tables/equipement` et liste `armures` sur la fiche).
2. Dans le Comlink, ligne « CATALOGUE D'ÉQUIPEMENT » → importer `catalogue-equipement.json` (fichier dans les fichiers du projet, `sas-mothership/`, jamais dans le dépôt). Une seule fois pour toute la table. Le Comlink annonce « 22 armes, 5 armures, 44 objets ».

**Comment remplir** : `OK` ou `KO` dans *Résultat*, ce que tu as vu dans *Remarque*. Le reste en bas.

## 1. À tester à la main

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R1 | Import par le Warden | Importe le fichier dans le Comlink : le message donne le nombre d'armes, d'armures et d'objets | ok| |
| R2 | Pas de catalogue | (Avant l'import, ou sur un autre projet Firebase) le « + » ne propose que la saisie libre | | |
| R3 | Ajouter un revolver | Matériel → « + » des ARMES → cherche « revol » → touche le revolver : formulaire rempli (1d10+1, 6, Proche, Balle, Armes à feu) → AJOUTER | ok nickel| |
| R4 | Noms FR / EN | Passe en EN, cherche « pulse » : « Pulse Rifle » ; ajouté en EN, il garde ce nom | ok, mais je pense qu,il serait mieux que tous les noms communs soient traduits d,une langue a l,autre. pas les noms propres| |
| R5 | Objet et description | Ajoute une lampe torche depuis le catalogue ; dans la liste, touche son nom (▾) : sa description s'affiche | ok | |
| R6 | Acheter | Coche « Payer … cr » avant AJOUTER : les crédits baissent du prix. Avec trop peu de crédits, la case est grisée | ok | |
| R7 | Armure portée | Ajoute une combinaison spatiale, coche « Portée » : « ARMURE · Combinaison spatiale · PA 3 » apparaît sous les armes de la fiche |ok | |
| R8 | Armure détruite | Coche « Détruite » : la fiche affiche DÉTRUITE à la place des PA | ok| |
| R9 | Anciennes armures | Un PJ créé avant (objet « Armure … (PA 7) ») : l'armure est passée dans ARMURES, cochée portée, et a quitté le matériel | ok, j,ainpas teste avec yn vieux perso, mais c,est. e qui se passe avec un perso cree avec une Armure. c,est ok donc | |
| R10 | Infos de l'arme | Sur la fiche, touche une arme : sous le pupitre, portée · blessure · munitions, le spécial, « AA … » pour le fusil intelligent |ok | |
| R11 | Tir puis dégâts | Tire (ENTRÉE) : les munitions baissent de 1. Touche DÉGÂTS : les tubes montrent le total, « n DÉGÂTS », et la ligne s'ajoute aux derniers jets | | |
| R12 | Chargeur vide | Tire jusqu'à 0 : ENTRÉE se grise, « CLIC — chargeur vide ». RECHARGER remet le chargeur plein (aussi dans le matériel) | ok | |
| R13 | Lot de départ complet | Crée un PJ (tables du livre importées) : armure portée, armes complètes et chargées, munitions de réserve et objets décrits dans le matériel | ok | |
| R14 | Mains nues / comme scalpel | Lot « Cutter (comme scalpel) » ou « Tournevis (comme outils divers) » : l'arme a les dégâts de l'arme du livre | ok| |

## 2. Remarques libres
la création de personnage n,est qu,en francais rajouter le bouton fr/en la aussi.
les champs nom sont percus par les téléphones comme un champs prerempli et propose les noms civiques du joueurs. moyen d,éviter ca?
pour. la création de pers, au niveau du champs initiale, précisez que ce sont celles du joueur.
les champs de la page des noms, titres edt... se vident aussi si on fait precedent. a modifier.
Quand on clique sur une arme le jet est predefine, c,est bien, mais dans l,ideal il faudrait que la case Combat et la competence riffle soient selectionnees dans les bouton et qu,on puissant les Modifier au besoin.
## 3. Classement (rempli par Claude)

| Remarque | Classement | Suite |
| --- | --- | --- |
| R4 : traduire les noms communs d'une langue à l'autre, pas les noms propres | Évolution faite tout de suite | Un objet du catalogue dont le nom n'a pas été changé s'affiche dans la langue du bouton ; un nom donné par le joueur (« Cutter », « Vera ») reste tel quel |
| Création seulement en français : bouton FR / EN là aussi | Évolution | Backlog n° 56 (interface en anglais partout), à prendre dans une prochaine proposition |
| Les téléphones proposent le nom civil du joueur dans les champs Nom | Anomalie, corrigée | Saisie automatique coupée sur les champs d'identité (nom de champ neutre, autocomplete off) |
| Préciser que les initiales sont celles du joueur | Anomalie, corrigée | « Initiales du joueur (les tiennes, pas celles du PJ) » |
| Titre, nom… se vident après RETOUR | Anomalie, corrigée | L'identité est gardée par la création ; seul le portrait se libère au RETOUR (comme prévu) |
| Arme touchée : Combat et la compétence enfoncés, modifiables | Anomalie, corrigée | Combat s'enfonce avec l'arme ; toucher une autre stat la remplace pour ce tir ; la compétence se change comme avant |
| R2 et R11 sans résultat | Fait | R11 confirmé par Marko le 14 déc. (les dégâts marchent) |
| R4 (14 déc.) : « Tournevis » et les autres noms communs du lot restent en français | Anomalie, corrigée | Tables du livre en anglais ajoutées (lots, trinkets, patchs) ; chaque élément du lot garde ses deux langues, et les PJ déjà créés sont retrouvés grâce aux tables. Les inscriptions (patchs, tasse, brochures) restent en anglais dans les deux langues. À faire : republier les règles et réimporter `tables-livre.json` |
| Libellés de l'identité trop longs | Anomalie, corrigée | « Nom », « Prénom », « Initiales du joueur » |

