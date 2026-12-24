// Panneau à la place du pupitre pour augmenter ou baisser le stress ou les crédits (capacité « fiche-personnage »).
import { useState } from 'react';
import type { ModifFiche } from '../data/mission';
import { Touche } from './Console';
import { t, type Langue } from './langue';

export function PanneauValeur({ l, titre, valeur, pas, max, calculer, avant, onModif, onFermer }: {
  l: Langue; titre: string; valeur: number;
  /** Montants ajoutés à chaque toucher. */
  pas: readonly number[];
  /** Plus grand montant saisissable. */
  max: number;
  /** Modification de la fiche et nouvelle valeur pour cet écart. */
  calculer: (delta: number) => { modif: ModifFiche; valeur: number };
  /** Champs à remettre avec ANNULER. */
  avant: ModifFiche;
  onModif: (m: ModifFiche) => void; onFermer: () => void;
}) {
  const [baisse, setBaisse] = useState(false);
  const [n, setN] = useState(0);
  const [retour, setRetour] = useState<{ de: number; a: number; avant: ModifFiche; modif: ModifFiche } | null>(null);
  const { modif, valeur: apres } = calculer(baisse ? -n : n);
  /** La fiche porte-t-elle déjà ces valeurs ? */
  const dejaLa = (m: ModifFiche) => Object.entries(m).every(([k, v]) => avant[k as keyof ModifFiche] === v);
  const inchange = dejaLa(modif);

  function valider() {
    if (inchange) return;
    setRetour({ de: valeur, a: apres, avant, modif });
    onModif(modif);
    setN(0);
  }

  return (
    <div className="console-fixe ouverte panneau-degats panneau-valeur">
      <div className="tete-degats">
        <b>{titre}</b>
        <button type="button" aria-label={t(l, 'blFermer')} onClick={onFermer}>×</button>
      </div>
      <div className="grille g2">
        <Touche on={!baisse} onClick={() => setBaisse(false)}>{t(l, 'vaAugmenter')}</Touche>
        <Touche on={baisse} onClick={() => setBaisse(true)}>{t(l, 'vaBaisser')}</Touche>
      </div>
      <div className="saisie-degats">
        <label className="montant"><span aria-hidden="true">{baisse ? '−' : '+'}</span>
          <input type="text" inputMode="numeric" pattern="[0-9]*" aria-label={t(l, 'vaMontant')} value={n} style={{ width: `${String(n).length}ch` }}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => setN(Math.min(max, Number(e.target.value.replace(/[^0-9]/g, ''))))} />
        </label>
        <div>
          {pas.map((k) => <Touche key={k} onClick={() => setN(Math.min(max, n + k))}>+{k}</Touche>)}
          <Touche disabled={!n} onClick={() => setN(0)} label={t(l, 'blZero')}>C</Touche>
        </div>
      </div>
      <div className="avant-apres" role="status"><span>{valeur}</span> ▸ <b>{apres}</b></div>
      {/* ANNULER disparaît dès que la valeur a encore bougé (jet, autre écran). */}
      {retour && dejaLa(retour.modif) && (
        <p className="retour-coup"><span>{retour.de} ▸ {retour.a}</span>
          <button type="button" onClick={() => { onModif(retour.avant); setRetour(null); }}>{t(l, 'blAnnuler')}</button></p>
      )}
      <button type="button" className="touche entree" disabled={inchange} onClick={valider}>{t(l, 'valider')}</button>
    </div>
  );
}
