# Proposal

> Pour répondre, le plus simple est d'écrire dans le fil : Claude recopie ici.

## Why

Sur téléphone, les barres du navigateur prennent de la place et cassent l'immersion (note libre de Marko, recette du 22 déc.). Backlog n° 54 et 65.

## What Changes

- **Appli installable** : le joueur ajoute SAS// à son écran d'accueil. Elle s'ouvre ensuite depuis une icône, sans les barres du navigateur, et retrouve son badge.
- **Aide** sur la page d'accueil et la page MES PJ : un bouton INSTALLER sur Android, une ligne d'explication sur iPhone (Partager, puis « Sur l'écran d'accueil »). Elle disparaît une fois l'appli installée.
- **Icône** : un Comlink de SF, sans nom (R-MP, 22 déc.).

**Hors périmètre** : jouer sans connexion, notifications, Comlink Miro.

## Option

Validé par Marko le 22 déc. (« Ok »), sans l'option B.

- **B. Un bouton plein écran en plus**, sans installer (+0,25 j). Limites : il n'existe pas sur iPhone, et le navigateur quitte le plein écran à chaque changement de page. Non recommandé.

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities
- `fiche-telephone` : l'appli s'installe et s'ouvre en plein écran.

## Impact

- **Code** : le fichier de description et les icônes dans `public/`, `app/mobile.html`, `src/mobile/Installer.tsx`.
- **Firebase** : rien à republier, rien à importer.
- **Effort** : 0,25 j.
