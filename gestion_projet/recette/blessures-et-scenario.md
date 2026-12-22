# Recette : blessures et scénario

Ce que fait l'appli : `openspec/changes/archive/2026-12-22-blessures-et-scenario/proposal.md`. B1 à B12 : la fiche du PJ. S1 à S12 : le scénario du Warden.

**Comment répondre** : dans le fil (« B3 ok, B5 ko : … »), Claude recopie ici.

**Avant, une seule fois :**

1. Après la fusion de la PR, republier `firestore.rules` dans la console Firebase. Ces règles servent aussi à l'étape 2.
2. Attendre 2 minutes, recharger le Comlink et le téléphone.
3. Comlink Warden → OUTILS WARDEN → PANIQUE ET BLESSURES → « importer un fichier » → `panique-et-blessures.json`. Il remplace `table-panique.json`.

Prendre un PJ de test, pas un vrai.

## La fiche du PJ

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| B1 | Import | OUTILS WARDEN affiche « PANIQUE ET BLESSURES : importées » | ok | |
| B2 | Lisibilité | Téléphone et Comlink : fiche, matériel, arbre, création. Tout se lit, rien ne dépasse | ok | |
| B3 | Suspense | Touche une stat → ENTRÉE jusqu'à un échec : le stress ne bouge qu'à la fin du tirage, avec un éclat rouge | ok | |
| B4 | Dégâts | PV ± → +5 → ENCAISSER : les PV baissent. ANNULER les rend |ok | |
| B5 | Armure | Avec une armure portée : un petit coup est arrêté, un gros la détruit. AA la détruit toujours | ok | |
| B6 | Blessure | Assez de dégâts pour tomber à 0 PV → choisis ce qui a touché → les tubes tirent, la blessure s'affiche, les PV remontent | ok | |
| B7 | Séquelle | La blessure reste sous PANIQUE ET BLESSURES. Si elle dit « [–] aux jets de Vitesse », touche Vitesse : [–] est déjà enfoncé | ok| |
| B8 | Saignement | Avec une coupure qui saigne : 1 ROUND retire les PV, STOPPÉ l'arrête | ok, bravo genial | |
| B9 | Coup du Warden | Le Warden ouvre la fiche → PV ± → un gros coup : le joueur voit la blessure à tirer sur son téléphone | ok | |
| B10 | Jet de mort | Blessures au maximum : le joueur lit que le Warden lance en secret. Le Warden seul voit JET DE MORT SECRET et son résultat | ok | |
| B11 | Soins | PV ± → SOINS → +5 → SOIGNER : jamais au-dessus du maximum | ok | |
| B12 | Anglais | Bouton FR → EN : dégâts et blessures en anglais | ok | |

Notes libres, il faudrait pouvoir mettre en plein écran sous telephone.

## Le scénario du Warden

Rien à republier si `firestore.rules` l'a été pour B1. Le fichier : `mission-another-bug-hunt.json`.

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| S1 | Charger | Téléphone : page Warden → une mission → onglet PNJ → CHARGER UN SCÉNARIO → le fichier : 4 chapitres, 42 PNJ et menaces, 72 objets | ok | |
| S2 | Deux écrans | Comlink Warden, même mission → PNJ : les mêmes fiches. Retire 5 PV sur le téléphone : le Comlink suit | ok | |
| S3 | Dégâts | Sgt Abara → −5, puis ANNULER. Coup reçu 20 : l'armure arrête. Coup reçu 52 : armure détruite et une blessure | ok | |
| S4 | Jets | Touche Combat → ENTRÉE → DÉGÂTS. Rien ne s'affiche chez les joueurs | ok | |
| S5 | Signe | TIRER UN SIGNE PARTICULIER, puis + CARCINIDE : la nouvelle menace arrive avec son signe | ok, c'est du détail merci !!! | |
| S6 | Fiche vierge | + FICHE VIERGE → un nom → AJOUTER. Puis MODIFIER et SUPPRIMER | ok | |
| S7 | Dotation | MATÉRIEL → TOUTE LA DOTATION À TOUS LES PJ : chaque PJ reçoit l'équipement, un bandeau REÇU s'affiche | ok, impressive | |
| S8 | Objet mystérieux | Donne le Traceur : le joueur lit seulement « Traceur portable allumé » | non testé, mécanisme validé par S9 et S10 | Recette imprécise : c'est « Traceur de Hinton », chapitre 1, Habitat [6] |
| S9 | Révéler | Retouche-le → Donner le nom seul, puis Donner le texte vert : le nom change, puis le texte arrive dans le journal du PJ | ok | |
| S10 | Nouvel objet | + NOUVEL OBJET avec un nom vu par les PJ → donne-le | ok | |
| S11 | Recharger | Charger un autre fichier : une confirmation est demandée. ANNULER ne change rien | pas testé, je te fais confiance | |
| S12 | Côté joueur | Téléphone et Comlink d'un joueur : ni PNJ, ni matériel du scénario | ok | |
