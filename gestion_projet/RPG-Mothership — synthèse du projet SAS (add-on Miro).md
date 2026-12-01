# RPG-Mothership — synthèse du projet SAS// (add-on Miro)

Dec 1, 2026 · @Marko

## Contexte et objectif

SAS// est un add-on Miro pour jouer à Mothership (JDR de science-fiction horrifique, Tuesday Knight Games) : fiches, jets et gestion du stress et de la panique directement sur un tableau Miro.

- Échanges du 28 novembre au 1er décembre 2026.
- Le prototype v1 a été testé dans Miro et a fonctionné du premier coup (30 novembre 2026).
- Le projet passe maintenant en mode structuré, dans le projet Claude RPG-Mothership.

## Périmètre fonctionnel

Le cœur retenu tient en quatre fonctions ; les cartes et plans sont reportés.

| Fonction | Contenu | État |
| --- | --- | --- |
| Fiche de personnage | 4 stats (Force, Vitesse, Intellect, Combat), 3 sauvegardes (Santé mentale, Peur, Corps), PV, blessures, stress | Fait (saisie manuelle + tirage aléatoire) |
| Jets depuis la fiche | d100 sous la valeur, avantage \[+\] / désavantage \[–\], bonus de compétence +10 / +15 / +20, critiques sur les doubles | Fait |
| Zone de jeu | Chaque jet posté dans une frame « ZONE DE JEU » visible de toute la table | Fait |
| Stress et panique | +1 stress automatique sur sauvegarde ratée, alerte sur échec critique, jet de panique d20 proposé, effet tiré dans la table, Δ stress appliqué | Fait (table à remplir) |
| Création de personnage guidée | Classes, modificateurs, compétences, équipement | À faire (étape 2) |
| Cartes et plans | Le Map Creator de Mothership a été explicitement écarté | Plus tard, autre sujet |

## Architecture technique

L'add-on est une page web statique, sans serveur, qui parle au tableau via le Web SDK Miro v2.

- **index.html** : point d'entrée sans interface chargé par Miro. Il ouvre le panneau au clic sur l'icône de l'app ou à l'ouverture d'une carte de personnage.
- **panel.html** : l'application (onglets FICHE, JOURNAL, PANIQUE). Ouvert avec `?miro=1`, il charge le SDK ; ouvert seul, il tourne en mode aperçu avec stockage navigateur.
- **Personnages** : une app card par personnage sur le tableau (champs STRESS, PV, BLESS.). Les données complètes sont dans les métadonnées de la carte.
- **Table de panique et règles** : stockées dans les données de l'app du tableau (`setAppData`), donc partagées par tous.
- **Zone de jeu** : frame « ZONE DE JEU » créée si absente ; chaque jet y devient un rectangle, en grille de 4 colonnes, la frame s'agrandit vers le bas.
- **Synchronisation** : le panneau relit la fiche courante toutes les 5 s pour voir les changements des autres joueurs.
- **Hébergement** : GitHub Pages. Permissions Miro : `boards:read`, `boards:write`.

Choix écarté : l'API REST + OAuth (backend nécessaire), inutile pour ce périmètre.

## État actuel : prototype SAS// v1

La v1 est livrée et fonctionne dans Miro ; elle vit dans l'archive `sas-addon-miro.zip` (index.html, panel.html, README.md).

- **Identité visuelle** propre au projet : console de cargo rétro, fond quasi noir, ambre phosphore, rouge d'alerte, bandes de danger pour la panique, polices VT323 et Share Tech Mono.
- **Aperçu publié** : [SAS — terminal d'équipage](https://claude.ai/artifact/AXtAmALyziFwcgbA8HgLjc), en mode hors Miro.
- **Installation dans Miro** : pousser les deux HTML sur GitHub Pages, créer l'app dans *Your apps* (Developer team gratuite), App URL vers index.html, permissions `boards:read` et `boards:write`, installer sur la team du tableau.
- **Test** : installé et fonctionnel du premier coup le 30 novembre 2026.

## Règles implémentées et points à vérifier

Les règles sont celles de la 1re édition, écrites de mémoire : elles restent à confronter au livre.

| Règle | Implémentation | Réglable |
| --- | --- | --- |
| Réussite | d100 (00–99) strictement inférieur à la cible (valeur + bonus) | Non |
| Critique | Double (00, 11, 22…) : réussite critique si réussi, échec critique sinon | Non |
| Stress | Entre 2 et 20 ; au-delà de 20, message « réduis la stat ou sauvegarde la plus pertinente » | Non |
| +1 stress | Sur sauvegarde ratée (activé) ; sur test de stat raté (désactivé) | Oui, onglet PANIQUE |
| Jet de panique | d20, panique si résultat ≤ stress ; déclenché sur échec critique ou à la main | Déclenchement oui |
| Effets de panique | Table d20 éditable, avec Δ stress appliqué automatiquement ; import/export JSON | Oui |

Points ouverts :

- [ ] Vérifier ces règles avec le livre (seuils, stress sur test de stat raté).
- [ ] Remplir la table de panique depuis le livre. Elle est livrée vide volontairement : usage privé OK, publication soumise à la licence tierce partie de Tuesday Knight Games.
- [ ] Vérifier si des joueurs invités (guests) peuvent utiliser l'app installée sur la team.

## Méthode de travail

La suite se fait en développement piloté par les specs : Claude Code + OpenSpec, sur un dépôt GitHub dédié.

- **Pourquoi** : se mettre d'accord sur ce qu'on construit avant de coder, et garder la trace du processus dans le dépôt, en simples fichiers Markdown.
- **Cycle OpenSpec** : proposer (spec), appliquer (implémentation), archiver (changement terminé).
- **Alternatives vues** dans le répertoire de plugins Claude : spec-driven-dev, Agent Protocols, code-review (Anthropic). Non retenues pour l'instant : OpenSpec seul suffit et n'enferme dans aucun outil.
- **Mise en place** : dépôt `sas-mothership` avec les fichiers actuels, ouverture dans Claude Code, puis `openspec init`.

Incident : le déplacement des discussions vers le projet Claude RPG-Mothership échoue (menu absent ou liste de projets vide), bug signalé par d'autres utilisateurs. Contournement : ce document + l'archive dans les fichiers du projet ; ticket à ouvrir sur support.claude.com.

## Feuille de route

Prochaine étape : la spec de l'existant, puis la création de personnage guidée.

1. Créer le dépôt GitHub et initialiser OpenSpec.
2. Rédiger la spec de l'existant (fiche, jets, stress, panique, Zone de jeu) comme référence.
3. Proposition OpenSpec : création de personnage guidée (classes, modificateurs, compétences, équipement).
4. Compétences sur la fiche, bonus appliqué automatiquement.
5. Vue MJ : stress de tout l'équipage, jet de panique déclenché à distance.
6. Plus tard : cartes et plans de stations.
