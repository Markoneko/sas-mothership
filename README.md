# SAS// — terminal d'équipage pour Mothership

Add-on Miro et fiche téléphone pour jouer à Mothership : fiches, jets, stress et panique sur un tableau Miro.

## Organisation du repo

```
gestion_projet/     synthèse, décisions, glossaire des termes du projet
versions/           V0 zippée, gelée pour référence
openspec/           specs (ce que fait l'appli) et propositions de changements
app/                pages : index.html (Miro), panel.html (Comlink), mobile.html (fiche téléphone)
src/core/           personnages et règles, sans Miro ni Firebase, testés
src/data/           accès Firebase (données seulement)
src/miro/           Comlink, point d'entrée Miro, pions
src/mobile/         fiche téléphone
src/ui/             thème (ambre + vert comlink) et composants partagés
assets/portraits/   portraits livrés (src/), voir son README pour le nommage
tools/portraits/    génération du catalogue des portraits (vers public/, non versionné)
tests/              tests Vitest
```

`index.html` et `panel.html` à la racine sont la **V0**, toujours servie par GitHub Pages pour ton groupe. Elle sera retirée quand la nouvelle version la remplacera.

## Développer

```
npm install
npm run dev        # http://localhost:3000/panel.html et /mobile.html
npm test
npm run build      # produit dist/
```

## Hébergement

- Code : GitHub Pages, publié par GitHub Actions à chaque push sur `main` : V0 à la racine, nouvelle version dans `/dev/`. Données : Firebase (projet `sas-mothership`), à brancher.
- Deux apps Miro : **SAS** (version publiée) et **SAS-dev** (version de test, dossier `/dev/`).
- Installation d'une app Miro : *Your apps → Create new app*, App URL vers `index.html`, permissions `boards:read` et `boards:write`.

## Points à vérifier (hérités de la V0)

- Règles de la 1re édition écrites de mémoire : à confronter au livre.
- Table de panique livrée vide : usage privé seulement (licence tierce partie de Tuesday Knight Games).
- Joueurs invités (guests) : vérifier qu'ils peuvent utiliser une app installée sur la team.
