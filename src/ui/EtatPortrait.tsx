import { useState } from 'react';
import { motSecuriteOk } from '../core/fiche';
import { ETAT_LIBELLE, type Etat } from '../core/portraits';

/**
 * Boutons d'état du portrait, communs au Comlink et au téléphone (capacités « panique », « comlink »).
 * Pas de bouton Panique : la panique vient d'un jet de panique. En panique, « Reprendre ses esprits »
 * demande le mot de sécurité du PJ.
 */
export function EtatPortrait(props: {
  etat: Etat; stress: number; stressMin: number; motSecurite: string; onEtat: (e: Etat) => void;
}) {
  const [fenetre, setFenetre] = useState(false);
  const [saisie, setSaisie] = useState('');
  const [refus, setRefus] = useState(false);

  const calmer = () => { props.onEtat('normal'); setFenetre(false); setSaisie(''); setRefus(false); };
  const reprendre = () => (props.motSecurite ? setFenetre(true) : calmer());
  const valider = () => (motSecuriteOk(saisie, props.motSecurite) ? calmer() : setRefus(true));

  return (
    <>
      {props.etat === 'panique' ? (
        <button className="btn rouge-plein" onClick={reprendre}>REPRENDRE SES ESPRITS</button>
      ) : (
        <div className="etats">
          {(['normal', 'action'] as const).map((e) => (
            <button key={e} className={e === props.etat ? 'on' : ''} onClick={() => props.onEtat(e)}>
              {ETAT_LIBELLE[e].toUpperCase()}
            </button>
          ))}
        </div>
      )}
      <div className="stress">
        <div><span className="lab">STRESS / MIN</span><b>{props.stress}</b><span className="min"> / {props.stressMin}</span></div>
      </div>
      {fenetre && (
        <div className="voile" role="dialog" aria-modal="true" aria-label="Mot de sécurité">
          <form className="safeword" onSubmit={(e) => { e.preventDefault(); valider(); }}>
            <button type="button" className="passer" onClick={calmer} aria-label="Passer outre">×</button>
            <p className="question">WHAT IS THE SAFE WORD?</p>
            <input autoFocus type="password" value={saisie} onChange={(e) => { setSaisie(e.target.value); setRefus(false); }}
              aria-label="Mot de sécurité" autoComplete="off" />
            {refus && <p className="refus">ACCÈS REFUSÉ</p>}
            <button className="btn" type="submit">VALIDER</button>
          </form>
        </div>
      )}
    </>
  );
}
