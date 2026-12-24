// Panneau à la place du pupitre pour augmenter ou baisser le stress ou les crédits (capacité « fiche-personnage »).
import { Touche } from './Console';
import { t, type Langue } from './langue';

/** Six touches qui changent la valeur tout de suite : une rangée pour augmenter, une pour baisser. */
export function PanneauValeur({ l, titre, valeur, pas, min, max, onDelta, onFermer }: {
  l: Langue; titre: string; valeur: number; pas: readonly number[];
  /** Bornes : les touches qui n'auraient plus d'effet s'éteignent. */
  min: number; max: number;
  onDelta: (delta: number) => void; onFermer: () => void;
}) {
  return (
    <div className="console-fixe ouverte panneau-degats panneau-valeur">
      <div className="tete-degats">
        <b>{titre} <output>{valeur}</output></b>
        <button type="button" aria-label={t(l, 'blFermer')} onClick={onFermer}>×</button>
      </div>
      <div className="grille g3">
        {pas.map((k) => <Touche key={k} disabled={valeur >= max} onClick={() => onDelta(k)}>+{k}</Touche>)}
        {pas.map((k) => <Touche key={-k} disabled={valeur <= min} onClick={() => onDelta(-k)}>−{k}</Touche>)}
      </div>
    </div>
  );
}
