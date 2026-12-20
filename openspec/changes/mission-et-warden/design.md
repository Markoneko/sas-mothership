# Design

## Le lien Warden

- Créer la mission écrit, dans une seule transaction, `equipages/{id}` (nom, statut) et `wardens/{secret}` (`{ mission: id }`). `secret` est un identifiant Firestore aléatoire, comme un badge.
- Le lien Warden est `panel.html?w=<secret>` ; le Comlink accepte aussi qu'on colle ce lien. Il garde `secret` dans le stockage du navigateur (clé par tableau), et vérifie au chargement que `wardens/{secret}.mission` est bien la mission du tableau.
- Règles : `wardens/{secret}` se lit avec `get` seulement (pas de `list`), se crée une fois, ne se modifie ni ne s'efface. Comme les badges, c'est une protection « table d'amis » : l'écran du joueur n'a pas les boutons, mais la base ne vérifie pas qui fait le geste (option c du cadrage, plus tard).

## Comlink joueur

- Le joueur colle son badge (ou l'ouvre via `panel.html?j=…`) ; le badge est retenu dans le navigateur (même clé `sas.badge` que le téléphone).
- Liste : PJ de la mission dont `joueur` est son badge. « + NOUVEAU PJ » crée un PJ avec son badge, embarqué dans la mission.
- Ni badge ni lien Warden : écran d'accueil du Comlink, « COLLE TON BADGE » ou « JE SUIS LE WARDEN ».

## PJ prétiré

- Créé par le Warden avec `joueur: ''` et embarqué dans la mission.
- Sur le téléphone, ouvrir `?pj=…` avec un badge retenu rattache le PJ à ce badge s'il n'a pas de joueur (la règle Firestore « le joueur ne se fixe qu'une fois » existe déjà).
- Sans badge retenu : la fiche invite à créer son badge, qui récupère ensuite le PJ.

## Table de panique

- `tables/panique` = `{ entrees: [20 entrées] }`, même circuit que `tables/livre`. `usePJ` lit cette table, plus celle de l'équipage. Le champ `tablePanique` des équipages disparaît.

## Mission introuvable

- `equipageDuTableau()` renvoie un identifiant ; si le document n'existe pas, le Comlink le traite comme « pas de mission » et propose CRÉER LA MISSION (qui remplace l'identifiant du tableau).
