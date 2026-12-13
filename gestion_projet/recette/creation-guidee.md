# Recette : création guidée

Chaque ligne vient d'un « Scenario » de `openspec/changes/creation-guidee/specs/`. À tester sur le téléphone (`…/dev/mobile.html`) et dans le Comlink SAS-dev.

**Avant de commencer** :
1. Republier `firestore.rules` dans la console Firebase (nouvelle collection `tables`).
2. Dans le Comlink, ligne « TABLES DU LIVRE (création) » → importer `tables-livre.json` (fichier dans les fichiers du projet, `sas-mothership/`, jamais dans le dépôt). Une seule fois pour toute la table.

**Comment remplir** : `OK` ou `KO` dans *Résultat*, ce que tu as vu dans *Remarque*. Le reste en bas.

## 1. À tester à la main

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| R1 | Dossier de recrutement | « + NOUVEAU PJ » : le dossier vert des 4 classes s'affiche, puis COMMENCER |ok | |
| R2 | Rappel en cours de création | À l'étape des compétences, touche le cerveau en haut à droite : le dossier s'affiche, FERMER te ramène sans rien perdre |ok | le bouton de fermeture en bas est difficilement accessible sur certains navigateurs |
| R3 | Dés de création | Étape 1 : touche les tubes de chaque stat (2d10 + 25), puis étape 2 pour les sauvegardes (2d10 + 10) |ok | |
| R4 | Pas de relance | Retouche une ligne déjà lancée, ou fais RETOUR puis SUIVANT : la valeur ne change pas | ok| |
| R5 | Mes propres dés | « J'AI LANCÉ MES PROPRES DÉS » : saisis une valeur pour une ligne pas encore lancée | ok| |
| R6 | Marine | Choisis Marine : Combat +10, Corps +10, Peur +20 (en orange avec l'écart), 3 blessures max, trauma affiché | ok| |
| R7 | Androïde / Scientifique | Choisis Androïde : choix de la stat à baisser de 10 ; Scientifique : stat à monter de 5 | ok| |
| R8 | PV | Touche les tubes des PV (1d10 + 10) : SUIVANT ne s'active qu'après |ok | |
| R9 | Budget du Marine | Compétences : Entraînement militaire et Athlétisme offertes ; prends Armes à feu : plus rien d'autre possible, SUIVANT actif | ok| |
| R10 | Prérequis qui clignotent | Touche Commandement : Pilotage et Armes à feu clignotent en vert | ok| |
| R11 | Retrait en cascade | Scientifique : Linguistique, Psychologie, Sophontologie ; retire Psychologie → Sophontologie part aussi |ok | |
| R12 | Équipement | Étape 8 : lot, trinket, patch, crédits ligne par ligne ; les textes viennent des tables importées | ok| |
| R13 | Tables absentes | (facultatif, avant l'import) l'étape 8 propose d'écrire l'équipement à la main et la création continue |ok | |
| R14 | Création complète | Étape 9 : titre, nom, prénom, mot de sécurité, portrait, récapitulatif, CRÉER LE PJ → la fiche s'ouvre avec stats, compétences, équipement (Matériel), crédits, trinket, patch | ok| |
| R15 | Création interrompue | ANNULER ou fermer la page en route : rien n'est créé, le portrait choisi redevient libre | ok| |

## 2. Remarques libres

(Écris ici tout le reste. Claude classera chaque remarque en **Anomalie** (corrigée avant l'archivage) ou **Évolution** (backlog).)

il faudrait ajouter la liste d,équipement standard pour permettre de choisir des éléments pre remplissage.
il faudrait une confirmation pour supprimer des éléments de,équipement
il faudrait que l,armure apparaisse aussi sous l,armement
enfin pendant la création les compétences non prises sont trop foncees on a du mal à lire.
il faudrait que dans la versin tel le badge soit en fait le lien vers le pwa... cela eviterait de le voir en permanence en bas... car un qrcode sur un téléphone cela n,a pas de sens.
enfin il va falloir prévoir la possibilité de supprimer ses person.

## 3. Classement par Claude (13 déc. 2026)

| Remarque | Classement | Suite |
| --- | --- | --- |
| R2 : le bouton FERMER du dossier est difficile à atteindre | **Anomalie** | Corrigé : « × FERMER » collé en haut du dossier, et toucher le fond ferme aussi. |
| Liste d'équipement standard pour pré-remplir | Évolution | Ajoutée au n° 39 (catalogue d'équipement, proposition C). |
| Confirmation avant de supprimer un élément | **Anomalie** (petite) | Corrigé : × puis « Supprimer ? OUI » (objets, armes, notes du journal). |
| L'armure doit apparaître sous l'armement | Évolution faite tout de suite | Les objets avec des points d'armure (« PA 7 ») s'affichent sous les armes : « ARMURE · … PA 7 ». |
| Compétences non prises trop foncées pendant la création | **Anomalie** | Corrigé : plus claires, toujours distinctes des disponibles. |
| Badge sur le téléphone : pas de QR code, pas visible en permanence | Évolution faite tout de suite | Badge replié (« MON BADGE ») avec le lien et COPIER LE LIEN, sans QR. Le lien vers la PWA viendra avec le n° 54. |
| Supprimer ses PJ | Évolution | Backlog n° 57 (règles Firebase à changer : proposition à part). |

Revérifié par Marko le 13 déc. (PR #27) : OK. Derniers ajustements demandés et faits : plus de FERMER en bas du dossier (seulement « × FERMER » en haut) ; champ PA à l'ajout d'un objet dans Matériel (une armure saisie à la main s'affiche alors sous les armes). creation-guidee archivé.
