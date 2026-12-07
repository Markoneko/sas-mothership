# Design

## Context

Les PJ vivent dans `parties/{partieId}/personnages/{persoId}` ; une partie de test en crée un par visage ; le tableau Miro est lié à une seule partie (`setAppData`). Le lien téléphone contient la partie et le PJ.

## Goals / Non-Goals

**Goals:**
- Un modèle simple où un PJ existe seul, puis rejoint (ou non) un équipage.
- Plusieurs équipages par tableau, rejoindre par code sans compte.

**Non-Goals:**
- Comptes joueurs, sécurité forte, scénarios et campagnes au-delà de l'équipage.

## Decisions

- **PJ au premier niveau** : `personnages/{id}` avec un champ `equipage` (identifiant ou vide). Un PJ peut changer d'équipage sans changer d'identifiant : son lien téléphone (`mobile.html?pj=…`) reste valable. Alternative écartée : garder les PJ sous l'équipage, il faudrait recopier le PJ et changer son lien à chaque changement d'équipage.
- **Équipage** : `equipages/{id}` avec `nom`, `code`, `statut` (`actif` | `archive`), `tablePanique`, `cree`. Le mot « partie » du glossaire est remplacé par « équipage » dans l'interface.
- **Code d'équipage** : 6 lettres majuscules sans voyelles ambiguës, tiré au hasard ; `codes/{CODE}` → `{ equipage }` pour retrouver l'équipage sans pouvoir lister tous les équipages.
- **Tableau Miro** : `setAppData('sasEquipages', [ids])` ; le Comlink écoute les PJ de chacun de ces équipages.
- **Membres** : requête `personnages` où `equipage == id`. Les règles Firestore autorisent cette requête à tout utilisateur connecté (sécurité de table d'amis, comme pour les liens privés).
- **Portraits réservés pour tous** : `visages/{visageId}` → `{ personnage, reserve, pris }`. Choisir un portrait écrit ce document dans une transaction, refusée si le visage est `pris` (PJ créé) ou réservé par un autre joueur depuis moins d'1 minute. Le PJ n'est écrit qu'à la fin de la création, en même temps que `pris: true`. Visages libres = catalogue à jour moins les visages pris ou réservés.
- **Libération immédiate** (décision de Marko) : annuler, changer de visage ou fermer la page efface la réservation tout de suite. Une page fermée brutalement (batterie, réseau coupé) ne peut pas toujours prévenir : la page ouverte renouvelle sa réservation toutes les 20 s, et une réservation non renouvelée depuis 1 minute est ignorée. Alternative écartée : une fonction serveur qui détecte les déconnexions (Realtime Database), plus lourde pour un gain de quelques secondes. La mort d'un PJ (Hall of Fame) libérera son visage plus tard.
- **Archivage** : `statut: 'archive'` ; les règles refusent toute modification des PJ d'un équipage archivé.

## Risks / Trade-offs

- [Requête des membres ouverte à tout utilisateur connecté qui connaît un identifiant d'équipage] → acceptable pour une table d'amis ; à revoir avec des comptes joueurs.
- [Abandon des données de test] → aucune vraie partie n'a encore été jouée.
- [Deux équipages avec le même code] → on retire un code jusqu'à en trouver un libre.
