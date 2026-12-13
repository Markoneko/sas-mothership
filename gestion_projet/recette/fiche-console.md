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
| R2 | Mise en page | Ordre : bandeau, portrait (moitié) + classe dessous, à droite titre / nom / prénom / High Score / crédits / picto tablette, cerveau + TRAUMA, effets de panique ; puis sauvegardes, PV / blessures / stress, stats, [+] [–], compétences, pupitre, ENTRÉE, armes, derniers jets |ok | on supprime les 2 bouton S : normal et action. a la place on switch l,illustratiom en cliquant dessus. enfin on met le pion sur miro en glissant l,illu dans miro.|
| R3 | Trauma replié | « TRAUMA ▾ » sans texte ; le toucher affiche le texte | ok| |
| R4 | Stress et minimum | Mets stress 7 et minimum 3 dans « Modifier la fiche » : la case STRESS affiche 7, « min 3 » |bloque. Le stress bloque sur 20 | |
| R5 | Mot de sécurité | Modifier la fiche → mot de sécurité → VOIR / CACHER |OK | |
| R6 | Jet simple | Touche Force (40) puis ENTRÉE : les tubes grésillent ~1,5 s puis se figent, verdict contre 40 |OK | |
| R7 | Mode console | Touche Force : tout se grise sauf sources, [+] [–], compétences, ENTRÉE ; Force est enfoncée (orange) |OK | |
| R8 | Changer de source | Force enfoncée, touche Combat : Force se relâche, le pupitre affiche « Combat 46 → CIBLE 46 » ; retouche Combat : sortie du mode console |OK | |
| R9 | Compétence ajoutée | Combat enfoncé + Armes à feu → « CIBLE 61 » |OK | |
| R10 | Avantage | [+] puis ENTRÉE : deux paires de tubes, la paire écartée s'éteint | OK| |
| R11 | Le hasard d'abord | Lance un jet et ferme la page pendant le grésillement : à la réouverture, le jet est dans DERNIERS JETS | PAS SUR QUE cela fonctionne mais pas grave| |
| R12 | Attaque avec une arme | Touche « Fusil d'assaut » : Armes à feu s'enfonce d'office, « Fusil d'assaut (Combat) 46 + Armes à feu 15 → CIBLE 61 » | le perso n,avait pas la competence arme a feu elle ne semble,est donc pas Coche. faut que,on voit pour cette regle sur quoi appliquer en cas de,absence de la comp Combat associé  | |
| R13 | Jet de panique | Touche le cerveau : le texte du trauma s'affiche, pupitre « PANIQUE · d20 contre ton stress » ; ENTRÉE → SANG-FROID ou PANIQUE ! | ok| |
| R14 | Panique obligatoire | Après un échec critique : message rouge, cerveau qui clignote, seules les touches cerveau et ENTRÉE marchent |ok | |
| R15 | Repos | En panique, la touche REPOS apparaît sous le trauma ; REPRENDRE SES ESPRITS sous le portrait  | ok
| R16 | Compétence Expert | Modifier la fiche → Armes à feu : la fiche affiche « Armes à feu +15 » | ok, mais les skills ne sont pas visibles em dehors d,un jet. il faut que les skills soient toujours visibles | |
| R17 | Arbre : prérequis | Picto arbre → Commandement : « Disponible », ✓ Armes à feu, Pilotage et Armes à feu clignotent en vert |ok | |
| R18 | Matériel et journal | Picto tablette → ajoute un objet, une arme (± munitions), trinket, patch ; note « Carte d'accès niveau 2 » : elle arrive en tête avec sa date, sur le téléphone ET dans le Comlink |ok juste a quoi sert l,ajouter des compétences a ce niveau la? on pourrait alleger la page en mettant un picto plus a côté du gear et weapon. pour alleger? on ne garde que le log a preremplir car ce seront la que les joueurs mettront des notes.  | |
| R19 | Passer en anglais | Touche « FR » à droite du bandeau : « EN », la fiche affiche SAVES, STATS, SKILLS, « Firearms +15 » ; recharge la page : toujours en anglais | ok nickel| |
| R20 | Mouvement réduit | (facultatif) Réglage « réduire les animations » du téléphone : les tubes s'affichent sans grésiller | | |

## 2. Remarques libres

(Écris ici tout le reste. Claude classera chaque remarque en **Anomalie** (corrigée avant l'archivage) ou **Évolution** (backlog).)

## 3. Classement par Claude (12 déc. 2026, soir)

| Remarque | Classement | Suite |
| --- | --- | --- |
| R2 : supprimer NORMAL / ACTION, toucher le portrait pour basculer ; poser le pion en glissant le portrait dans Miro | Évolution faite tout de suite | Corrigé (spec mise à jour). Le bouton « Poser le pion » reste en secours, discret. |
| R4 : le stress part à 20 | **Anomalie** | Corrigé : les champs numériques laissaient le « 2 » du minimum devant le chiffre tapé (« 27 » → 20). Ils acceptent maintenant une saisie libre et se recalent en sortant du champ. |
| R11 : pas sûr | Rien à corriger | Le jet est enregistré au moment d'ENTRÉE, avant les tubes : c'est garanti par le code. |
| R12 : arme sans la compétence | Règle confirmée | Livre : sans la compétence, on lance sur Combat seul. Le pupitre le dit désormais : « (sans Armes à feu) → CIBLE 46 ». |
| R16 : compétences visibles seulement pendant un jet | **Anomalie** | Corrigé : elles restent lisibles hors du mode console. |
| R18 : à quoi sert la compétence de l'arme ? alléger la page | Évolution faite tout de suite | La compétence de l'arme est celle qui s'enfonce d'office à l'attaque (le libellé le dit). Formulaires objet et arme repliés derrière un « + » ; seule la note du journal reste ouverte. |

Revérifié par Marko le 13 déc. (PR #25) : R2 (glisser OK sur ordinateur, pas sur tablette : bouton « Poser le pion » en secours), R4, R12, R16, R18 OK. fiche-console archivé.
