# Design

## Context

Aujourd'hui : `personnages/{id}` avec `equipage` ; plusieurs équipages par tableau (`sasEquipages`) ; « mes PJ » dans le stockage local du téléphone ; un équipage archivé bloque ses PJ (règles Firestore).

## Goals / Non-Goals

**Goals:** un seul fil logique joueur → PJ → équipage, identique dans Miro et sur le téléphone ; rien de bloqué sans raison.

**Non-Goals:** comptes avec mot de passe, vrai mode hors réseau, droits du Warden (n° 48).

## Decisions

- **Joueur** : `joueurs/{id}` → `{ nom, initiales, cree }`. L'identifiant, impossible à deviner, est le badge : `mobile.html?j=<id>`. Pas de liste des joueurs (comme les équipages).
- **PJ** : champ `joueur` ('' si sans badge). « Mes PJ » = requête `personnages` où `joueur == id`. Les initiales du PJ sont recopiées depuis le joueur à la création (affichage des membres sans lecture supplémentaire).
- **Rattacher** : le joueur colle le lien d'un PJ (`…?pj=<id>`) ; on n'accepte que si le PJ n'a pas encore de joueur. Les règles n'autorisent `joueur` à passer que de '' à une valeur.
- **Équipage du tableau** : `setAppData('sasEquipage', id)` (un seul). Si l'ancienne liste `sasEquipages` existe, elle est ignorée (base remise à zéro).
- **Embarquer / quitter** (décision de Marko : plus de code) : liste des équipages actifs = requête `equipages` où `statut == 'actif'` (les règles autorisent désormais cette liste) ; `equipage` du PJ ← id choisi ou ''. La collection `codes` n'est plus utilisée. Un PJ embarqué qui embarque ailleurs quitte le précédent.
- **Disparition** : `statut: 'archive'` puis, dans le même lot, `equipage: ''` sur chacun de ses PJ vivants. Les règles n'interdisent plus de modifier un PJ dont l'équipage est archivé : il n'y en a plus. Réactiver remet `statut: 'actif'` (les PJ ne reviennent pas tout seuls : ils réembarquent avec le code).
- **Bandeau** : un seul composant pour le téléphone et le Comlink ; dans Miro, le menu ajoute les actions du Warden (créer l'équipage du tableau, renommer, faire disparaître, réactiver). Plus de sous-titre « Comlink ».

- **Badges pour le Warden** : le Comlink lit les `joueur` des PJ de l'équipage, puis chaque `joueurs/{id}`, et affiche lien + QR du badge.

## Risks / Trade-offs

- [Liste des équipages actifs visible de tout utilisateur connecté] → accepté par Marko (table d'amis).
- [Badge = lien secret, pas de mot de passe] → table d'amis, comme les liens de PJ ; à revoir avec le n° 48.
- [Requête « mes PJ » ouverte à tout utilisateur connecté qui connaît l'identifiant d'un joueur] → même niveau que les membres d'un équipage.
