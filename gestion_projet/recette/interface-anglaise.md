# Recette : interface en anglais

Chaque ligne vient d'un « Scenario » de `openspec/changes/interface-anglaise/specs/` ou d'une option. Sur le téléphone (`…/dev/mobile.html`) et dans le Comlink SAS-dev.

**Avant de commencer** : dans le Comlink, réimporter `table-panique.json` (fichiers du projet, `sas-mothership/`) : il contient maintenant la version anglaise de chaque entrée. Pas de règles Firebase à republier.

**Comment remplir** : `OK` ou `KO` dans *Résultat*, ce que tu as vu dans *Remarque*. Le reste en bas. Signale tout texte resté en français en anglais (ou l'inverse), et tout texte anglais trop long qui casse la mise en page.

## 1. À tester à la main

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R1 | Accueil en anglais | Ouvre `mobile.html` sans badge, touche « FR » en haut à droite : CREATE MY BADGE, PC WITHOUT BADGE, texte d'aide en anglais | | |
| R2 | Badge en anglais | Ouvre ton badge en EN : « MY PCs », « + NEW PC », « MY BADGE », COPY THE LINK ; les noms de tes PJ restent tels quels |ok | |
| R3 | Créer un PJ en anglais | En EN, crée un PJ : dossier (Android, Scientist, trauma en anglais), chaque étape, compétences, lot, trinket et patch en anglais |ok | |
| R4 | Identité en anglais | Étape 9 : Title, Surname, First name, Player initials, Safe word, CREATE THE PC ; un champ vide donne « Missing: … » |ok | |
| R5 | Comlink en anglais | Dans le Comlink, passe en EN : PANIC TABLE, BOOK TABLES, EQUIPMENT CATALOGUE, PLACE THE TOKEN, CREATE THE CREW… | le comlink n'est pas encore individualiser avec celui du Warden, cela commence à poser des soucis de séparation des fonctionnalités. on fera cela dans le prochain sprint| |
| R6 | Panique en anglais (A) | Après réimport de la table, fais paniquer un PJ en EN : l'effet de l'historique et la condition ajoutée s'affichent en anglais ; en FR, en français | les conditions ne s'affichent plus | |
| R7 | Langue de l'appareil (B) | Sur un appareil (ou navigateur privé) réglé en anglais, première ouverture : l'appli démarre en EN ; ensuite elle garde ton choix |ok | |
| R8 | Retour en français | Touche « EN » : tout repasse en français, partout | ok | |

## 2. Remarques libres

Quand on a un personnage sous mobile, qui vient d'un perso de miro, on ne peut pas créer d'autres persos. Il va falloir que l'on assainisse ces questions de joueur, persos, miro, pas miro, warden, etc... cela devient le bazaar et c'est de ma faute. C'est le prochain chantier (ex. probleme R5) le probleme pourrait sans doute etre regle par le pwa, à voir. ok

## 3. Classement par Claude (15 déc.)

| Remarque | Classement | Suite |
| --- | --- | --- |
| R1 : pas rempli | À vérifier | Facultatif |
| R5 : le Comlink n'est pas encore séparé de celui du Warden | Évolution | Backlog n° 59, prochain sprint |
| R6 : les conditions ne s'affichent plus | À préciser | Vérifié à l'essai avec la vraie table (FR et EN) : la condition s'ajoute et se traduit. À regarder : le PJ était-il embarqué dans l'équipage dont la table a été réimportée ? Sinon l'historique affiche « Table de panique vide » et aucune condition n'est ajoutée |
| Un PJ venu de Miro empêche de créer d'autres PJ sur le téléphone ; joueur / PJ / Miro / Warden à assainir | Évolution | Backlog n° 59, prochain sprint (la PWA n° 54 peut aider) |
