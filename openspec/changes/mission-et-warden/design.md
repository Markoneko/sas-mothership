# Design

## Le mot de passe Warden

- `config/warden` = `{ empreinte, sel }` : empreinte SHA-256 du mot de passe salé, calculée dans le navigateur. Créé une seule fois (règle : `create` si absent, jamais `update` ni `delete` ; seul Marko peut le changer depuis la console Firebase).
- Tant que `config/warden` n'existe pas, le Comlink propose CHOISIR LE MOT DE PASSE WARDEN (Marko le fait juste après la remise à zéro).
- « JE SUIS LE WARDEN » : le Comlink calcule l'empreinte du mot tapé et la compare ; si elle correspond, il garde l'empreinte dans le stockage du navigateur (pas le mot de passe).
- Protection « table d'amis » : l'écran cache les gestes du Warden, la base ne vérifie pas qui les fait (option c du cadrage, plus tard).

## Comlink joueur

- Le joueur colle son badge (ou l'ouvre via `panel.html?j=…`) ; le badge est retenu dans le navigateur (même clé `sas.badge` que le téléphone).
- Liste : PJ de la mission dont `joueur` est son badge. « + NOUVEAU PJ » crée un PJ avec son badge, embarqué dans la mission.
- Ni badge ni mode Warden : accueil du Comlink, « COLLE TON BADGE », « CRÉER MON BADGE » ou « JE SUIS LE WARDEN ».

## Plus de PJ prétiré (21 déc.)

- Retiré à la demande de Marko après la recette. Un PJ est toujours créé par un joueur, avec son badge.
- Le Comlink Warden ne crée pas de PJ : il regarde, modifie et gère la mission (bloc OUTILS WARDEN en haut).
- Les règles Firestore ne changent pas (elles tolèrent encore `joueur: ''` pour d'anciennes fiches) : rien à republier.

## Table de panique

- `tables/panique` = `{ entrees: [20 entrées] }`, même circuit que `tables/livre`. `usePJ` lit cette table, plus celle de l'équipage. Le champ `tablePanique` des équipages disparaît.

## Mission introuvable

- `equipageDuTableau()` renvoie un identifiant ; si le document n'existe pas, le Comlink le traite comme « pas de mission » et propose CRÉER LA MISSION (qui remplace l'identifiant du tableau).
