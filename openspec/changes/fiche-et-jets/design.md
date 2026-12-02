# Design

## Context

`src/core/rules.ts` reprend les règles de la V0, écrites de mémoire. Leur comparaison avec le livre (p. 18-19) donne quatre écarts : 90-99 toujours un échec, 00 et 99 toujours critiques, annulation avantage/désavantage, +1 stress aussi sur les stats. La fiche Firestore (`src/core/fiche.ts`) ne contient que `nom`, `visage`, `etat`, `stress`.

## Goals / Non-Goals

**Goals:**
- Une fiche complète et des jets conformes au livre, sur téléphone et dans le Comlink.
- Des règles testées dans `src/core`, réutilisables par les propositions B et C.

**Non-Goals:**
- Panique, équipement, historique des jets, création guidée.

## Decisions

- **Une seule fiche partagée** : on étend le type `Fiche` (champs `classe`, `stats`, `sauvegardes`, `pv`, `pvMax`, `blessures`, `blessuresMax`, `highScore`, `jets` : les 10 derniers) au lieu de garder deux modèles (`Character` de la V0 et `Fiche`). `Character` est retiré une fois la fiche migrée.
- **Le jet est tiré sur l'appareil qui le lance**, puis le résultat est ajouté en tête de `jets` (10 au plus, avec l'heure) ; l'autre écran le voit par la synchronisation existante. Pas de serveur.
- **Valeurs par défaut** : une fiche sans les nouveaux champs reçoit des valeurs neutres à la lecture (stats 0, PV 0), pour que les parties de test existantes s'ouvrent encore.
- **Classes et réponses au trauma** : une table fixe dans `src/core` (4 classes du livre). La V0 ne sert plus de référence : seul le livre fait foi.
- **Un composant de fiche commun** (`src/ui/`) utilisé par le téléphone et le Comlink, pour ne pas écrire l'écran deux fois.

## Risks / Trade-offs

- [Le Comlink Miro est étroit] → la fiche doit tenir dans le panneau ; on vérifiera par une capture dans SAS-dev.
- [Deux personnes modifient la même fiche en même temps] → la dernière écriture gagne ; acceptable pour une table d'amis.
