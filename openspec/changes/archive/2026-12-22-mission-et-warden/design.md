# Design

## Mot de passe Warden

- `config/warden` = `{ empreinte, sel }` : empreinte SHA-256 du mot de passe salé, calculée dans le navigateur. Créé une seule fois (règle : `create` si absent, jamais `update` ni `delete` ; seul Marko peut le changer depuis la console Firebase).
- Tant que `config/warden` n'existe pas, le Comlink propose CHOISIR LE MOT DE PASSE WARDEN.
- L'appareil garde l'empreinte (pas le mot de passe) dans `sas.warden`.
- Protection « table d'amis » : l'écran cache les gestes du Warden, la base ne vérifie pas qui les fait (n° 48, plus tard).

## Badge = pseudo

- `joueurs/{id}` = `{ nom, initiales }` et `noms/{clé du pseudo}` = `{ joueur }`, créés ensemble dans une transaction ; un pseudo déjà pris est refusé. La clé ignore majuscules, accents et espaces.
- L'appareil retient le badge dans `sas.badge` (même clé sur le téléphone et dans Miro).

## Mission du tableau

- Le tableau Miro garde l'identifiant de sa mission (`sasMission`). Si elle n'existe plus, le tableau est « sans mission ».
- OUTILS WARDEN : créer une mission la relie au tableau s'il n'en a pas ; sinon elle attend dans la liste « CHANGER LA MISSION DU TABLEAU ».
- TERMINER passe la mission en `archive` et libère les PJ vivants ; les morts restent (IN MEMORIAM).

## Table de panique

- `tables/panique` = `{ entrees: [20 entrées] }`, importée par le Warden ; `usePJ` la lit pour tous les PJ.
- On panique si le d20 est inférieur ou égal au stress ; le dé désigne la ligne. Seules certaines lignes ajoutent une condition : la case EFFETS affiche donc aussi le texte de l'effet tiré.
