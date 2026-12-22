# Recette : blessures et scénario

Ce que fait l'appli : `openspec/changes/blessures-et-scenario/proposal.md`. Cette recette couvre l'**étape 1** (la fiche du PJ). L'étape 2 (PNJ et matériel du Warden) aura ses lignes à sa livraison.

**Comment répondre** : dans le fil (« B3 ok, B5 ko : … »), Claude recopie ici.

**Avant, une seule fois :**

1. Après la fusion de la PR, republier `firestore.rules` dans la console Firebase. Ces règles servent aussi à l'étape 2.
2. Attendre 2 minutes, recharger le Comlink et le téléphone.
3. Comlink Warden → OUTILS WARDEN → PANIQUE ET BLESSURES → « importer un fichier » → `panique-et-blessures.json`. Il remplace `table-panique.json`.

Prendre un PJ de test, pas un vrai.

| N° | Scénario | Comment tester | Résultat | Remarque |
| --- | --- | --- | --- | --- |
| B1 | Import | OUTILS WARDEN affiche « PANIQUE ET BLESSURES : importées » | | |
| B2 | Lisibilité | Téléphone et Comlink : fiche, matériel, arbre, création. Tout se lit, rien ne dépasse | | |
| B3 | Suspense | Touche une stat → ENTRÉE jusqu'à un échec : le stress ne bouge qu'à la fin du tirage, avec un éclat rouge | | |
| B4 | Dégâts | PV ± → +5 → ENCAISSER : les PV baissent. ANNULER les rend | | |
| B5 | Armure | Avec une armure portée : un petit coup est arrêté, un gros la détruit. AA la détruit toujours | | |
| B6 | Blessure | Assez de dégâts pour tomber à 0 PV → choisis ce qui a touché → les tubes tirent, la blessure s'affiche, les PV remontent | | |
| B7 | Séquelle | La blessure reste sous PANIQUE ET BLESSURES. Si elle dit « [–] aux jets de Vitesse », touche Vitesse : [–] est déjà enfoncé | | |
| B8 | Saignement | Avec une coupure qui saigne : 1 ROUND retire les PV, STOPPÉ l'arrête | | |
| B9 | Coup du Warden | Le Warden ouvre la fiche → PV ± → un gros coup : le joueur voit la blessure à tirer sur son téléphone | | |
| B10 | Jet de mort | Blessures au maximum : le joueur lit que le Warden lance en secret. Le Warden seul voit JET DE MORT SECRET et son résultat | | |
| B11 | Soins | PV ± → SOINS → +5 → SOIGNER : jamais au-dessus du maximum | | |
| B12 | Anglais | Bouton FR → EN : dégâts et blessures en anglais | | |
