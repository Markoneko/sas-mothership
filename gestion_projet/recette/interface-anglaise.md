# Recette : interface en anglais

Chaque ligne vient d'un « Scenario » de `openspec/changes/interface-anglaise/specs/` ou d'une option. Sur le téléphone (`…/dev/mobile.html`) et dans le Comlink SAS-dev.

**Avant de commencer** : dans le Comlink, réimporter `table-panique.json` (fichiers du projet, `sas-mothership/`) : il contient maintenant la version anglaise de chaque entrée. Pas de règles Firebase à republier.

**Comment remplir** : `OK` ou `KO` dans *Résultat*, ce que tu as vu dans *Remarque*. Le reste en bas. Signale tout texte resté en français en anglais (ou l'inverse), et tout texte anglais trop long qui casse la mise en page.

## 1. À tester à la main

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R1 | Accueil en anglais | Ouvre `mobile.html` sans badge, touche « FR » en haut à droite : CREATE MY BADGE, PC WITHOUT BADGE, texte d'aide en anglais | | |
| R2 | Badge en anglais | Ouvre ton badge en EN : « MY PCs », « + NEW PC », « MY BADGE », COPY THE LINK ; les noms de tes PJ restent tels quels | | |
| R3 | Créer un PJ en anglais | En EN, crée un PJ : dossier (Android, Scientist, trauma en anglais), chaque étape, compétences, lot, trinket et patch en anglais | | |
| R4 | Identité en anglais | Étape 9 : Title, Surname, First name, Player initials, Safe word, CREATE THE PC ; un champ vide donne « Missing: … » | | |
| R5 | Comlink en anglais | Dans le Comlink, passe en EN : PANIC TABLE, BOOK TABLES, EQUIPMENT CATALOGUE, PLACE THE TOKEN, CREATE THE CREW… | | |
| R6 | Panique en anglais (A) | Après réimport de la table, fais paniquer un PJ en EN : l'effet de l'historique et la condition ajoutée s'affichent en anglais ; en FR, en français | | |
| R7 | Langue de l'appareil (B) | Sur un appareil (ou navigateur privé) réglé en anglais, première ouverture : l'appli démarre en EN ; ensuite elle garde ton choix | | |
| R8 | Retour en français | Touche « EN » : tout repasse en français, partout | | |

## 2. Remarques libres

