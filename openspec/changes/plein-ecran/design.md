# Design

## Context

Le téléphone utilise `mobile.html`, dont chaque page (MES PJ, fiche, création, Warden) est un rechargement complet. Le plein écran demandé par un bouton est coupé par le navigateur à chaque rechargement. Une appli installée n'a pas ce problème.

## Decisions

- **Fichier de description** (`manifest`) avec `display: fullscreen`, repli `standalone`. Android cache alors aussi la barre d'état ; l'iPhone la garde.
- **Démarrage sur `mobile.html`** : le badge retenu par le téléphone y propose déjà de reprendre. L'adresse du badge n'est pas écrite dans le fichier, qui est le même pour tous.
- **Pas de fonctionnement hors ligne** : l'appli a besoin de Firebase, et un cache servirait d'anciennes versions après une mise à jour.

## Risks

- [Sur iPhone, l'appli installée a sa propre mémoire] → le joueur retape son pseudo une fois ; l'aide le dit.
- [L'installation dépend du navigateur] → sans installation, tout marche comme avant.
