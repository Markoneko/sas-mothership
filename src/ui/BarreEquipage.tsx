import { useState } from 'react';
import { confirmationMort, libelleMembre, type Equipage } from '../core/equipage';
import {
  archiverEquipage, creerEquipage, reactiverEquipage, rejoindreEquipage, renommerEquipage, trouverParCode, type Personnage,
} from '../data/equipage';

type Action = 'nouvel' | 'rejoindre' | 'renommer' | 'mort' | null;

/**
 * Barre du haut (capacité « equipage ») : « SAS// » + nom de l'équipage du PJ.
 * Un clic ouvre le menu : membres et code, nouvel équipage, rejoindre, renommer, déclarer l'équipage mort.
 */
export function BarreEquipage({ p, equipage, membres, equipagesTableau = [], sousTitre, onEquipage }: {
  p: Personnage | null;
  equipage: Equipage | null;
  membres: Personnage[];
  /** Dans Miro : les équipages du tableau, proposés pour « rejoindre ». */
  equipagesTableau?: Equipage[];
  /** Petit texte à droite (nom du PJ, « Comlink »…). */
  sousTitre?: string;
  /** Prévient quand le PJ entre dans un équipage (le Comlink l'ajoute au tableau). */
  onEquipage?: (equipageId: string) => void;
}) {
  const [ouvert, setOuvert] = useState(false);
  const [action, setAction] = useState<Action>(null);
  const [saisie, setSaisie] = useState('');
  const [message, setMessage] = useState('');
  const archive = equipage?.statut === 'archive';
  const autres = equipagesTableau.filter((e) => e.statut === 'actif' && e.id !== equipage?.id);

  const fermer = () => { setOuvert(false); setAction(null); setSaisie(''); setMessage(''); };
  const ouvrir = (a: Action) => { setAction(a); setSaisie(''); setMessage(''); };

  async function rejoindre(id: string) {
    if (!p) return;
    await rejoindreEquipage(p.id, id);
    onEquipage?.(id);
    fermer();
  }

  async function valider() {
    if (!p) return;
    try {
      if (action === 'nouvel') await rejoindre(await creerEquipage(saisie));
      else if (action === 'rejoindre') {
        const e = await trouverParCode(saisie);
        if (!e) { setMessage('Équipage introuvable'); return; }
        await rejoindre(e.id);
      } else if (action === 'renommer' && equipage) { await renommerEquipage(equipage.id, saisie); fermer(); }
      else if (action === 'mort' && equipage) {
        if (!confirmationMort(saisie, equipage.nom)) { setMessage('Nom différent : l’équipage reste actif'); return; }
        await archiverEquipage(equipage.id);
        fermer();
      }
    } catch {
      setMessage('Action refusée');
    }
  }

  const libelleAction: Record<Exclude<Action, null>, [string, string]> = {
    nouvel: ['Nom du nouvel équipage', 'CRÉER'],
    rejoindre: ['Code de l’équipage', 'REJOINDRE'],
    renommer: ['Nouveau nom', 'RENOMMER'],
    mort: [`Tape « ${equipage?.nom ?? ''} » pour confirmer`, 'DÉCLARER MORT'],
  };

  return (
    <div className="barre-equipage">
      <header>
        <button type="button" className="titre" onClick={() => (ouvert ? fermer() : setOuvert(true))} aria-expanded={ouvert}>
          <h1>SAS//</h1>
          <span className="equipage">{equipage ? equipage.nom : '— sans équipage'}</span>
          <span className="fleche">{ouvert ? '▴' : '▾'}</span>
        </button>
        {sousTitre && <small>{sousTitre}</small>}
      </header>
      {archive && <p className="perte">ÉQUIPAGE PERDU</p>}
      {ouvert && (
        <div className="menu-equipage">
          {equipage && (
            <>
              <ul className="membres">
                {membres.map((m) => <li key={m.id} className={m.id === p?.id ? 'moi' : ''}>{libelleMembre(m)}</li>)}
              </ul>
              {!archive && <p className="note">CODE : <b className="code">{equipage.code}</b></p>}
            </>
          )}
          {p && !archive && !action && (
            <div className="actions">
              <button type="button" onClick={() => ouvrir('nouvel')}>Nouvel équipage</button>
              <button type="button" onClick={() => ouvrir('rejoindre')}>Rejoindre un équipage</button>
              {equipage && <button type="button" onClick={() => ouvrir('renommer')}>Renommer l’équipage</button>}
              {equipage && <button type="button" className="rouge" onClick={() => ouvrir('mort')}>Déclarer l’équipage mort (Warden)</button>}
            </div>
          )}
          {p && archive && (
            <div className="actions">
              <button type="button" onClick={() => reactiverEquipage(equipage!.id).then(fermer).catch(() => setMessage('Action refusée'))}>
                Réactiver l’équipage (Warden)
              </button>
            </div>
          )}
          {action === 'rejoindre' && autres.length > 0 && (
            <div className="actions">
              {autres.map((e) => <button type="button" key={e.id} onClick={() => rejoindre(e.id).catch(() => setMessage('Action refusée'))}>{e.nom}</button>)}
            </div>
          )}
          {action && (
            <form className="action" onSubmit={(e) => { e.preventDefault(); valider(); }}>
              <label>{action === 'rejoindre' && autres.length ? 'ou code' : libelleAction[action][0]}
                <input autoFocus value={saisie} maxLength={40} onChange={(e) => { setSaisie(e.target.value); setMessage(''); }}
                  autoCapitalize={action === 'rejoindre' ? 'characters' : 'sentences'} />
              </label>
              <div className="ligne">
                <button className={`btn${action === 'mort' ? ' rouge-plein' : ''}`} type="submit">{libelleAction[action][1]}</button>
                <button className="btn discret" type="button" onClick={() => ouvrir(null)}>RETOUR</button>
              </div>
            </form>
          )}
          {message && <p className="refus">{message}</p>}
        </div>
      )}
    </div>
  );
}
