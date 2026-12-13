## MODIFIED Requirements

### Requirement: Matériel et journal
Un picto « tablette » à côté des crédits SHALL ouvrir un écran matériel et journal : objets, armes (nom, dégâts, compétence, munitions, portée, blessure, spécial), armures (nom, PA, O2, vitesse, spécial, portée, détruite), trinket, patch et notes datées, avec un retour vers la fiche. Une arme à munitions SHALL avoir un bouton RECHARGER qui remet le chargeur plein. Chaque armure SHALL avoir une coche « portée » ; la fiche MUST afficher les armures portées sous les armes, avec leurs PA (et RD), ou « DÉTRUITE ». Une fiche dont les armures étaient des objets « PA n » MUST les retrouver en armures portées.

#### Scenario: Ajouter une note
- **WHEN** le joueur écrit « Carte d'accès niveau 2 » dans le journal
- **THEN** la note apparaît en tête du journal avec sa date, sur le téléphone et dans le Comlink

#### Scenario: Porter une armure
- **WHEN** le joueur a une combinaison spatiale (PA 3) et la marque portée
- **THEN** la fiche affiche « PA 3 » sous les armes

#### Scenario: Recharger
- **WHEN** une arme a 1 coup sur 6 et le joueur touche RECHARGER
- **THEN** elle affiche 6/6
