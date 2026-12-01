import { ETATS, ETAT_LIBELLE, type Etat } from '../core/portraits';

/** Boutons d'état du portrait et compteur de stress, communs au Comlink et au téléphone. */
export function EtatStress(props: {
  etat: Etat; stress: number; onEtat: (e: Etat) => void; onStress: (delta: number) => void;
}) {
  return (
    <>
      <div className="etats">
        {ETATS.map((e) => (
          <button key={e} className={e === props.etat ? 'on' + (e === 'panique' ? ' rouge' : '') : ''} onClick={() => props.onEtat(e)}>
            {ETAT_LIBELLE[e].toUpperCase()}
          </button>
        ))}
      </div>
      <div className="stress">
        <button className="btn" onClick={() => props.onStress(-1)} aria-label="Stress moins un">−</button>
        <div><span className="lab">STRESS</span><b>{props.stress}</b></div>
        <button className="btn" onClick={() => props.onStress(1)} aria-label="Stress plus un">+</button>
      </div>
    </>
  );
}
