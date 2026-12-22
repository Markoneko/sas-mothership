# Design

## Context

La version test validée est une copie de l'appli réelle avec de fausses données. Son code sert de base, mais il est à reprendre : textes en français seulement, contenu du livre écrit dans le code, état gardé dans le navigateur. Motivation : voir `proposal.md`.

Contraintes : dépôt public (aucun contenu du livre), `src/core` sans Miro ni Firebase, un seul Warden protégé par une règle « table d'amis ».

## Goals / Non-Goals

**Goals :** reprendre l'apparence de la maquette à l'identique ; garder toutes les règles de jeu dans `src/core`, testées ; ne casser aucune fiche existante.

**Non-Goals :** cacher le scénario à quelqu'un qui saurait interroger Firebase (n° 48) ; éditer un scénario entier dans l'appli.

## Decisions

### Deux étapes, dans cet ordre

L'étape 1 (fiche, dégâts, blessures) sert dès la prochaine séance et ne dépend pas de l'étape 2. Chaque étape a sa PR et sa recette. Autre choix écarté : tout livrer d'un coup, plus long à tester pour Marko.

### Un document `tables/panique` élargi

`{ entrees, blessures, mort }`. Les tables sont lues ensemble par `usePJ`, sans lecture de plus. Le fichier importé est `{ panique, blessures, mort }` ; une simple liste de 20 entrées (ancien fichier) est encore acceptée, et l'écriture fusionne pour ne pas effacer les blessures. Autre choix écarté : `tables/blessures` à part, qui ferait un import de plus.

Une ligne de blessure : `texte`, `en`, et au besoin `garde` (séquelle durable), `saignement`, `stress`, `stressMin`, `force`, `corps`, `desavantage` (liste de caractéristiques ou `tout`), `mortImmediate`. Les dés à lancer dans un texte du jet de mort s'écrivent `{1d5}`.

### Trois champs de plus sur la fiche

`saignement` (0 à 99), `aTirer` (blessures à tirer, 0 à 9) et `recu` (20 noms au plus). Absents, ils valent 0 ou vide. Les séquelles vont dans `conditions`, qui existe déjà : elles s'affichent, se retirent et se traduisent comme celles de la panique. Le lien avec [–] se fait en retrouvant le texte de la condition dans la table.

### Une collection `scenarios/{missionId}`

Un document par mission : `{ scenario, chapitres: [{ id, titre, lieu, pnj, materiel }], modeles, donnes, reveles, notes, mort }`. Il contient le fichier importé et l'état du moment (PV, dons, noms révélés, jets de mort secrets). Séparé de `missions`, que les joueurs lisent. Un scénario complet reste très loin de la limite de 1 Mo par document.

Chaque geste lit et réécrit le document dans une transaction, pour que le téléphone et le Comlink du Warden ne s'écrasent pas.

### Donner un objet : une transaction sur la fiche

Le don relit la fiche au moment d'écrire, car le joueur peut la modifier en même temps. L'objet donné garde un `ref` neutre (l'identifiant de la pièce) : c'est lui qui permet de changer le nom plus tard, même si le joueur a renommé l'objet. Le vrai nom et le texte vert ne sont jamais écrits sur la fiche avant d'être révélés.

### Suspense : affichage retardé, base à jour

La base reçoit le résultat dès ENTRÉE (exigence « Tubes nixie » existante). Seule la fiche qui lance le jet retarde son affichage. Les autres écrans peuvent voir le résultat une seconde plus tôt, ce qui est accepté.

### Habillage

Une feuille de style commune, sans second thème. Police Chakra Petch (licence libre OFL), servie avec l'appli et non par Google. Les mêmes composants servent au téléphone et au Comlink ; les onglets PNJ et MATÉRIEL sont écrits une fois pour les deux.

## Risks / Trade-offs

- [Un joueur technicien pourrait lire le scénario dans Firebase] → même niveau de confiance que le mot de passe Warden actuel ; noté au n° 48.
- [Règles Firebase pas republiées : les nouveaux gestes sont refusés] → la recette commence par là, et l'appli affiche le refus en rouge au lieu de se taire.
- [Pupitre fixe dans le panneau Miro, peu haut] → vérifié à la taille réelle du panneau avant la PR.
- [Le texte d'une séquelle change dans un nouveau fichier] → les anciennes séquelles restent lisibles, mais leur [–] n'est plus automatique.

## Migration Plan

1. Marko republie `firestore.rules`. Les nouvelles règles acceptent tout ce que les anciennes acceptaient : on peut le faire avant la fusion.
2. Fusion, puis import de `panique-et-blessures.json` dans OUTILS WARDEN.
3. À l'étape 2, chargement de `mission-another-bug-hunt.json` dans la mission.

Retour arrière : annuler la fusion ; l'ancienne version ignore les nouveaux champs.
