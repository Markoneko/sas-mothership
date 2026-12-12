# Recette : fiche console

Chaque ligne vient d'un « Scenario » de `openspec/changes/fiche-console/specs/`. À tester sur le téléphone (`…/dev/mobile.html`) et dans le Comlink SAS-dev. Maquette de référence : https://claude.ai/artifact/369BTAfbDUP4YNSUmzBWZg

**Avant de commencer** :
1. Republier `firestore.rules` dans la console Firebase (nouveaux champs : titre, prénom, crédits, compétences, armes, matériel, trinket, patch, journal).
2. Base remise à zéro (décision du 12 déc.) : créer un nouveau PJ, puis « MODIFIER LA FICHE » pour lui donner classe Marine, Combat 46, Force 40, Entraînement militaire, Athlétisme et Armes à feu.
3. Dans Matériel, ajouter « Fusil d'assaut », dégâts 2d10, chargeur 5, compétence Armes à feu.

**Comment remplir** : `OK` ou `KO` dans *Résultat*, ce que tu as vu dans *Remarque*. Le reste en bas.

## 1. À tester à la main

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R1 | Fiche affichée | Ouvre la fiche : tout se lit sans défilement horizontal, sur le téléphone et dans le Comlink |ok | |
| R2 | Mise en page | Ordre : bandeau, portrait (moitié) + classe dessous, à droite titre / nom / prénom / High Score / crédits / picto tablette, cerveau + TRAUMA, effets de panique ; puis sauvegardes, PV / blessures / stress, stats, [+] [–], compétences, pupitre, ENTRÉE, armes, derniers jets | | |
| R3 | Trauma replié | « TRAUMA ▾ » sans texte ; le toucher affiche le texte | | |
| R4 | Stress et minimum | Mets stress 7 et minimum 3 dans « Modifier la fiche » : la case STRESS affiche 7, « min 3 » | | |
| R5 | Mot de sécurité | Modifier la fiche → mot de sécurité → VOIR / CACHER | | |
| R6 | Jet simple | Touche Force (40) puis ENTRÉE : les tubes grésillent ~1,5 s puis se figent, verdict contre 40 | | |
| R7 | Mode console | Touche Force : tout se grise sauf sources, [+] [–], compétences, ENTRÉE ; Force est enfoncée (orange) | | |
| R8 | Changer de source | Force enfoncée, touche Combat : Force se relâche, le pupitre affiche « Combat 46 → CIBLE 46 » ; retouche Combat : sortie du mode console | | |
| R9 | Compétence ajoutée | Combat enfoncé + Armes à feu → « CIBLE 61 » | | |
| R10 | Avantage | [+] puis ENTRÉE : deux paires de tubes, la paire écartée s'éteint | | |
| R11 | Le hasard d'abord | Lance un jet et ferme la page pendant le grésillement : à la réouverture, le jet est dans DERNIERS JETS | | |
| R12 | Attaque avec une arme | Touche « Fusil d'assaut » : Armes à feu s'enfonce d'office, « Fusil d'assaut (Combat) 46 + Armes à feu 15 → CIBLE 61 » | | |
| R13 | Jet de panique | Touche le cerveau : le texte du trauma s'affiche, pupitre « PANIQUE · d20 contre ton stress » ; ENTRÉE → SANG-FROID ou PANIQUE ! | | |
| R14 | Panique obligatoire | Après un échec critique : message rouge, cerveau qui clignote, seules les touches cerveau et ENTRÉE marchent | | |
| R15 | Repos | En panique, la touche REPOS apparaît sous le trauma ; REPRENDRE SES ESPRITS sous le portrait | | |
| R16 | Compétence Expert | Modifier la fiche → Armes à feu : la fiche affiche « Armes à feu +15 » | | |
| R17 | Arbre : prérequis | Picto arbre → Commandement : « Disponible », ✓ Armes à feu, Pilotage et Armes à feu clignotent en vert | | |
| R18 | Matériel et journal | Picto tablette → ajoute un objet, une arme (± munitions), trinket, patch ; note « Carte d'accès niveau 2 » : elle arrive en tête avec sa date, sur le téléphone ET dans le Comlink | | |
| R19 | Passer en anglais | Touche « FR » à droite du bandeau : « EN », la fiche affiche SAVES, STATS, SKILLS, « Firearms +15 » ; recharge la page : toujours en anglais | | |
| R20 | Mouvement réduit | (facultatif) Réglage « réduire les animations » du téléphone : les tubes s'affichent sans grésiller | | |

## 2. Remarques libres

(Écris ici tout le reste. Claude classera chaque remarque en **Anomalie** (corrigée avant l'archivage) ou **Évolution** (backlog).)
