# Cadrage n° 59 : remettre au clair joueur, PJ, équipage, Warden

> **Document historique** (questions du 16 déc. et réponses de Marko). Plusieurs réponses ont changé depuis (badge = pseudo seul, plus de PJ prétirés) : l'état actuel est dans `openspec/changes/mission-et-warden/proposal.md`.

**Statut** : cadrage, pas encore de proposition OpenSpec. Écrit par Claude le 16 déc. 2026, à relire par Marko.
**But** : se mettre d'accord sur les mots et sur qui fait quoi, avant d'écrire la proposition. Budget visé : moins de 2 jours ETP pour le sprint, avec des options plus chères à côté.

**Comment répondre** : remplis les lignes `R-MP` sous chaque question (ou réponds dans le fil). Une réponse courte suffit : « oui », « b », « comme tu proposes ».

---

## 1. Les mots, tels que je les propose

| Mot | Ce que c'est | Où il vit |
| --- | --- | --- |
| **Joueur** | Une personne. Elle a un **badge** (son lien personnel) qui ouvre tous ses PJ. | Firebase `joueurs` |
| **PJ** | Un personnage. **Il appartient toujours à un joueur** (c'est le changement principal). le warden peut voir tous les personnages qu,i sont en jeu cad en cours de partie. | Firebase `personnages` |
| **Équipage** | Un groupe de PJ qui jouent ensemble. Un seul par tableau Miro. Créé par le Warden. | Firebase `equipages` |
| **Warden** | Un **rôle tenu par une personne** (toi d'abord, d'autres plus tard), pas un écran ni un appareil. | à décider (section 4) |
| **Comlink joueur** | Le panneau SAS// dans Miro, vu par un joueur : **ses** PJ, leur fiche, leur pion. | Miro |
| **Comlink Warden** | Le même panneau, vu par le Warden : tous les PJ du tableau, l'équipage, les imports, les badges. | Miro |
| **Fiche téléphone** | La fiche d'un PJ sur le téléphone, ouverte depuis le badge. | `mobile.html` |

---

## 2. Ce qui cloche aujourd'hui (vérifié dans le code)

1. **Tout le monde est Warden dans Miro.** Le Comlink ne sait pas qui l'ouvre : chaque joueur voit les imports de tables, « créer l'équipage », « faire disparaître », les badges (QR) des autres joueurs, et peut supprimer n'importe quel PJ du tableau. Dans le code, le Comlink passe `warden` en dur (`src/miro/panel.tsx`). C'est ta remarque R5.
2. **Un PJ créé dans Miro n'a pas de joueur.** Le Comlink crée les PJ sans badge. Son lien téléphone ouvre donc une fiche « orpheline », dont le menu n'a pas « + NOUVEAU PJ ». C'est exactement le blocage que tu as vu. La seule sortie aujourd'hui est cachée : ouvrir son badge, menu, « Rattacher un PJ », coller le lien.
3. **Deux façons de dire « ce PJ est ici ».** Un PJ s'affiche dans le Comlink s'il est dans l'équipage du tableau **ou** s'il a été créé depuis ce tableau (une liste à part, rangée dans Miro). Un PJ peut donc être « sur le tableau » sans être dans l'équipage, ce qui embrouille.
4. **La table de panique dépend de l'équipage.** Un PJ libre (sans équipage) n'a pas de table : la panique affiche « Table de panique vide » et n'ajoute aucune condition. C'est très probablement ton R6 (« les conditions ne s'affichent plus »). Les tables du livre et le catalogue d'équipement, eux, sont importés une fois pour toute la table.
5. **Rien ne protège les gestes du Warden dans Firebase.** N'importe qui avec un lien peut, en théorie, importer une table ou archiver un équipage. C'est le n° 48 du backlog. Entre amis, ce n'est pas grave, mais c'est à décider.
6. **Plus possible de créer un équipage sur ton tableau de test** (ta remarque en R7 de derniers-mots). Cause probable : le tableau se souvient d'un équipage qui n'existe plus dans la base (par exemple effacé depuis la console Firebase). Le formulaire « créer l'équipage » n'apparaît que si le tableau n'a pas d'équipage ou si son équipage a disparu ; un équipage introuvable n'est ni l'un ni l'autre. À corriger dans ce sprint, quelle que soit l'option choisie.

À revérifier une fois le ménage fait : recette interface-anglaise R6 (conditions en anglais) et derniers-mots R7 (IN MEMORIAM). Reste aussi la recette joueur-et-equipage R11 à R18, jamais faite : une partie de ces lignes va changer avec ce sprint.

---

## 3. Questions

**Q1. Un PJ a-t-il toujours un joueur ?**
Je propose **oui**. Conséquences : plus de « PJ sans badge » sur l'accueil du téléphone, et créer un PJ dans Miro demande de savoir à qui il est (voir Q3).
R-MP :oui le point de,entrée est le joueur. 

**Q2. Que voit un joueur dans son Comlink ?**
Je propose : **ses PJ seulement** (ceux de son badge, pour ce tableau), leur fiche, poser son pion, son lien téléphone. Pas les imports, pas les badges des autres, pas la gestion de l'équipage, pas la suppression des PJ des autres. Il ouvre son badge une fois dans le Comlink, et le navigateur s'en souvient.
R-MP :oui l,idee est de simplifier l,interface des pj's en supprimant tout ce qui est wxclusivement du ressort des Warden. il faudrait sans doute formalisermces le sfonctionnalites propre au warden dans les spec

**Q3. Qui crée les PJ, et où ?**
a) Le joueur seulement, depuis son badge (téléphone ou Comlink joueur).
b) a, et le Warden peut aussi créer un PJ « prétiré » dans son Comlink ; il le donne à un joueur en lui envoyant le lien, et le PJ se rattache tout seul au badge du joueur qui l'ouvre en premier.
Je recommande **b** (ça couvre les one-shots où tu prépares les PJ).
R-MP : oui b tres bien

**Q4. Dans le Comlink, quels PJ apparaissent ?**
Je propose : **ceux de l'équipage du tableau, point.** On supprime la liste à part du tableau (point 3). Conséquence : sur un tableau sans équipage, le Warden crée d'abord l'équipage, puis les PJ embarquent.
R-MP : ok je te propose dans ce cas que l,on apporte une petite modif. sur un tableau miro, ou en ttrpg, ce qui ressemble les pj's c,est d,etre dans une partie. or ce groupe pourrait être un équipage ou nom. donc on va appeler ces parties "mission"  une mission pouvant se faire avec un equipqge. cela permet de,avoir un groupe de PJs. même si,ils n,ont pas encore de vaisseau et de structure de,équipage. qu,en penses tu?

**Q5. Qui crée et gère l'équipage ?**
Le cadrage du 2 déc. disait « le Warden comme les joueurs » ; le code actuel le réserve au Warden depuis Miro. Je propose **le Warden seulement** (créer, renommer, faire disparaître, réactiver). Les joueurs embarquent et quittent.
R-MP :oui je validé

**Q6. La table de panique : par équipage, ou une seule pour toute la table comme les tables du livre ?**
Je propose **une seule**, importée une fois par le Warden. Ça règle le point 4 (PJ libres sans table) et c'est plus simple. Le livre fait foi de toute façon, une table par équipage n'apporte rien.
R-MP :je valide

**Q7. Comment l'appli reconnaît-elle le Warden ?** (le cœur du sprint, détails en section 4)
R-MP : je ne sais pas il faut en discuter mais a priori que ce soit sur miro ou le téléphone, au Meme niveau qu,on demande quel joueur se connected, il est possible de choisir le role de Warden avec un mot de passe dédié. ilgqur juste faire que n'importe qui ne puisse pas avoir accès à ce rôle 

**Q8. Plusieurs Wardens ?** Un seul Warden par équipage, mais quelqu'un d'autre peut être Warden d'un autre tableau. Le Warden peut-il aussi avoir ses propres PJ (joueur sur un autre tableau) ? Je propose oui aux deux : le rôle va avec l'équipage, pas avec la personne pour toujours.
R-MP : oui

**Q9. Tes données de test** (PJ sans joueur, équipages archivés, tableau de test) : on les **garde** et on rattache tes PJ à ton badge, ou on **repart d'une base vide** ? Repartir de zéro ne se défait pas : je ne le ferai pas sans ton accord écrit.
R-MP :oui on repart fe zéro. tout n’edt que du test pour l'instant même si mes joueurs sont chauds pour une vraie partie

**Q10. Hors périmètre, à confirmer** : PWA (n° 54), page Warden hors Miro / mode TTRPG (n° 15), vue d'ensemble (n° 24), panique à distance (n° 25), PNJ et monstres (n° 26-29), historique sur le tableau (n° 19, sprint suivant). Je propose de ne pas les faire maintenant, mais de les rendre possibles.
R-MP : oui je veux bien qu'on fasse la liste du restant à faire. car j’aimerai boucler cette appli aujourd’hui

---

## 4. Reconnaître le Warden : les options (Q7)

| Option | Comment ça marche | Sécurité | Coût |
| --- | --- | --- | --- |
| **a. Lien Warden** | Quand le Warden crée l'équipage, l'appli lui donne un **lien Warden** secret (comme un badge). Ouvert une fois dans le Comlink, le navigateur s'en souvient : ce Comlink devient le Comlink Warden. Qui a le lien est Warden. | Même niveau que les badges : entre amis, suffisant. Un joueur malin pourrait encore tricher via la base. | ≈ 0,5 j |
| **b. Compte Miro** | Le premier qui clique « Je suis le Warden » sur un tableau est retenu par son identifiant Miro. Rien à copier. | Faible : seulement dans Miro, rien côté Firebase. Changer de Warden demande une manip. | ≈ 0,5 j, à vérifier dans la doc Miro |
| **c. Vrai compte Warden** | Le Warden se connecte une fois avec un e-mail et un mot de passe (Firebase Auth). Les règles Firebase refusent les gestes du Warden à tous les autres. Couvre le n° 48. | Vraie protection. | ≈ 1 à 1,5 j, plus un réglage à faire dans la console Firebase |

Je recommande **a** pour ce sprint : c'est simple, ça suit la logique des badges que tu connais, et on peut passer à **c** plus tard sans rien jeter (le lien Warden deviendrait juste « se connecter »).

ok je te suis. cetteproposition trump mes remarques plus haut sur le sujet. 

---

## 5. Périmètres possibles du sprint

**A. Le ménage (recommandé, ≈ 1,5 à 2 j)**
- Comlink joueur et Comlink Warden séparés, Warden reconnu par le lien Warden (option a).
- Un PJ a toujours un joueur ; la fiche téléphone d'un PJ propose toujours « + NOUVEAU PJ » ; rattachement automatique des PJ prétirés (Q3 b).
- Comlink = PJ de l'équipage du tableau ; correction du tableau bloqué sur un équipage introuvable (point 6).
- Une seule table de panique pour toute la table.
- Glossaire, specs et backlog à jour (n° 59, et n° 53 en partie : voir l'équipage du tableau, le retirer).
- Revérifier R6 et R7, refaire la recette joueur-et-equipage sur le nouveau modèle.

**B. A + vraie protection du Warden (≈ 3 j)**
- Option c au lieu de a : compte Warden Firebase, règles qui protègent imports, équipage, suppression. Clôt le n° 48.

**C. B + un vrai poste de Warden (≈ 4 à 5 j)**
- Une page Warden aussi hors Miro (PC ou tablette, mode TTRPG n° 15) avec la vue d'ensemble de l'équipage (n° 24 : PV, stress, panique de chacun) et le jet de panique déclenché à distance (n° 25).
- Prépare le terrain du n° 19 et des PNJ (n° 26-29).

---

## 6. La suite

1. Tu réponds aux questions (R-MP).
2. J'écris la proposition OpenSpec `roles-warden-joueur` (proposal, specs, tâches) sur le périmètre choisi.
3. Ton « go », puis code, PR, recette, comme d'habitude.
