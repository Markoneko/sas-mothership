# SAS// — terminal d'équipage pour Mothership (add-on Miro, prototype)

## Contenu
- `index.html` : point d'entrée chargé par Miro, sans interface. Il ouvre le panneau.
- `panel.html` : l'application elle-même (fiche, jets, stress, panique, journal, table de panique).
- Ouvert directement dans un navigateur, `panel.html` tourne en **mode aperçu** : tout est stocké dans le navigateur.

## Fonctionnement dans Miro
- Chaque personnage est une **app card** sur le tableau, qui affiche stress, PV et blessures. Ses données sont attachées à la carte. Cliquer sur la carte ouvre sa fiche.
- Chaque jet est posté dans une frame **« ZONE DE JEU »**, créée automatiquement si elle n'existe pas.
- La table de panique et les réglages de règles sont stockés dans le tableau et partagés par tous.
- Le panneau relit la fiche toutes les 5 s pour afficher les changements faits par les autres joueurs.

## Installation (environ 10 min)
1. Pousser `index.html` et `panel.html` dans un dépôt GitHub, puis activer GitHub Pages.
2. Dans Miro : *Paramètres du profil → Your apps*. Créer une Developer team gratuite si besoin, puis **Create new app**.
3. **App URL** : `https://<compte>.github.io/<depot>/index.html`
4. **Permissions** : `boards:read` et `boards:write`.
5. **Install app and get OAuth token**, puis choisir la team qui accueillera la partie.
6. Ouvrir un tableau de cette team : l'icône de l'app apparaît dans la barre d'outils, parfois dans le menu « … » des apps.

Pour tester en local, l'App URL peut aussi pointer vers `http://localhost:3000/index.html`, avec par exemple `npx serve -l 3000`.

## À vérifier
- **Joueurs invités (guests)** : il faut vérifier qu'ils peuvent utiliser une app installée sur la team. Le plus sûr est qu'ils soient membres de la team.
- **Règles** : réussite si d100 < cible, critique sur un double, panique si d20 ≤ stress, stress compris entre 2 et 20. Les réglages se modifient dans l'onglet PANIQUE. À confronter à ton livre.
- **Table de panique** : elle est livrée vide. Recopie les effets depuis ton livre pour un usage privé. Pour une publication, il faudra lire la licence tierce partie de Tuesday Knight Games.
- Police `roboto_mono` des cartes de jet : si Miro la refuse, l'app réessaie avec la police par défaut.

## Prochaines étapes
1. Création de personnage guidée : classes, modificateurs, compétences, équipement.
2. Compétences sur la fiche, avec leur bonus appliqué automatiquement.
3. Vue MJ : tableau de bord du stress de tout l'équipage, jet de panique déclenché à distance.
4. Cartes et plans de stations (plus tard).
