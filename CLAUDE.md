# SAS// — consignes pour Claude

- Langue : français partout (code commenté, specs, PR). Les termes suivent `gestion_projet/glossaire.md`.
- Méthode : OpenSpec. Toute nouvelle fonction passe par une proposition dans `openspec/changes/`, validée par Marko avant d'être codée.
- `src/core` ne dépend ni de Miro ni de Firebase, et chaque règle y est testée (`npm test`).
- Les pages Vite sont dans `app/`. `index.html` et `panel.html` à la racine sont la V0 encore en service : ne pas les modifier ni les supprimer sans accord.
- Avant de pousser : `npm run typecheck && npm test && npm run build`.
- Projet mené à moins d'1 ETP : la solution la plus simple qui marche.
