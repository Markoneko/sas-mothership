import { useEffect, useState } from 'react';
import { confirmationDisparition, idDepuisLien, libelleMembre, type Equipage } from '../core/equipage';
import {
  embarquer, faireDisparaitre, rattacherPJ, reactiverEquipage, renommerEquipage, suivreEquipagesActifs,
  type Joueur, type Personnage,
} from '../data/equipage';
import { abonnements } from './usePJ';

type Action = 'rattacher' | 'renommer' | 'disparaitre' | null;

/**
 * Bandeau (capacité « equipage ») : « SAS// <PJ> // <équipage> ▾ », même forme sur le téléphone et dans Miro.
 * Le menu : la liste des PJ (mes PJ, ou ceux de l'équipage dans Miro), puis l'équipage du PJ (membres, quitter)
 * ou « embarquer » s'il est libre. Dans Miro, `warden` ajoute renommer, faire disparaître et réactiver.
 */
export function Bandeau({ p, equipage, membres, pjs, titrePJs, joueur, warden = false, onChoisirPJ, onNouveauPJ }: {
  p: Personnage | null;
  equipage: Equipage | null;
  membres: Personnage[];
  /** PJ proposés dans le menu. */
  pjs: Personnage[];
  titrePJs: string;
  /** Joueur du badge ouvert : permet de rattacher un PJ. */
  joueur?: Joueur | null;
  warden?: boolean;
  onChoisirPJ: (id: string) => void;
  onNouveauPJ?: () => void;
}) {
  const [ouvert, setOuvert] = useState(false);
  const [action, setAction] = useState<Action>(null);
  const [saisie, setSaisie] = useState('');
  const [message, setMessage] = useState('');
  const [actifs, setActifs] = useState<Equipage[]>([]);
  const actif = equipage?.statut === 'actif' ? equipage : null;
  const libre = !!p && !actif;

  // La liste des équipages actifs n'est lue que menu ouvert, pour un PJ libre.
  useEffect(() => {
    if (!ouvert || !libre) return;
    const ab = abonnements();
    suivreEquipagesActifs(setActifs).then(ab.garder).catch(() => undefined);
    return ab.arreter;
  }, [ouvert, libre]);

  const fermer = () => { setOuvert(false); setAction(null); setSaisie(''); setMessage(''); };
  const ouvrir = (a: Action) => { setAction(a); setSaisie(''); setMessage(''); };
  const agir = (f: () => Promise<unknown>) => f().then(fermer).catch(() => setMessage('Action refusée'));

  async function valider() {
    try {
      if (action === 'rattacher' && joueur) {
        const id = idDepuisLien(saisie);
        if (!id) { setMessage('Ce n’est pas un lien de PJ'); return; }
        const r = await rattacherPJ(id, joueur.id);
        if (r === 'introuvable') { setMessage('PJ introuvable'); return; }
        if (r === 'deja') { setMessage('Ce PJ a déjà un joueur'); return; }
        onChoisirPJ(id);
        fermer();
      } else if (action === 'renommer' && equipage) {
        await renommerEquipage(equipage.id, saisie);
        fermer();
      } else if (action === 'disparaitre' && equipage) {
        if (!confirmationDisparition(saisie, equipage.nom)) { setMessage('Nom différent : l’équipage reste actif'); return; }
        await faireDisparaitre(equipage.id);
        fermer();
      }
    } catch {
      setMessage('Action refusée');
    }
  }

  const libelles: Record<Exclude<Action, null>, [string, string]> = {
    rattacher: ['Colle le lien du PJ', 'RATTACHER'],
    renommer: ['Nouveau nom de l’équipage', 'RENOMMER'],
    disparaitre: [`Tape « ${equipage?.nom ?? ''} » pour confirmer`, 'FAIRE DISPARAÎTRE'],
  };

  return (
    <div className="bandeau">
      <header>
        <button type="button" className="titre" onClick={() => (ouvert ? fermer() : setOuvert(true))} aria-expanded={ouvert}>
          <h1>SAS//</h1>
          <span className="pj">{p ? p.nom : '—'}</span>
          <span className="sep">//</span>
          <span className="equipage">{actif ? actif.nom : p ? 'libre' : (equipage?.nom ?? '')}</span>
          <span className="fleche">{ouvert ? '▴' : '▾'}</span>
        </button>
      </header>
      {ouvert && (
        <div className="menu-bandeau">
          <section>
            <h2>{titrePJs}</h2>
            <div className="actions">
              {pjs.map((x) => (
                <button type="button" key={x.id} className={x.id === p?.id ? 'on' : ''} onClick={() => { onChoisirPJ(x.id); fermer(); }}>
                  {x.nom}<small>{x.equipage ? (x.id === p?.id && actif ? actif.nom : 'embarqué') : 'libre'}</small>
                </button>
              ))}
            </div>
            {(onNouveauPJ || joueur) && !action && (
              <div className="deux">
                {onNouveauPJ && <button type="button" className="btn" onClick={() => { onNouveauPJ(); fermer(); }}>+ NOUVEAU PJ</button>}
                {joueur && <button type="button" className="btn discret" onClick={() => ouvrir('rattacher')}>RATTACHER UN PJ</button>}
              </div>
            )}
          </section>

          {p && actif && (
            <section>
              <h2>ÉQUIPAGE · {actif.nom.toUpperCase()}</h2>
              <ul className="membres">
                {membres.map((m) => <li key={m.id} className={m.id === p.id ? 'moi' : ''}>{libelleMembre(m)}</li>)}
              </ul>
              {!action && (
                <div className="actions">
                  <button type="button" onClick={() => agir(() => embarquer(p.id, ''))}>Quitter l’équipage ({p.nom} redevient libre)</button>
                  {warden && <button type="button" onClick={() => ouvrir('renommer')}>Renommer l’équipage (Warden)</button>}
                  {warden && <button type="button" className="rouge" onClick={() => ouvrir('disparaitre')}>Faire disparaître l’équipage (Warden)</button>}
                </div>
              )}
            </section>
          )}

          {libre && !action && (
            <section>
              <h2>EMBARQUER {p.nom.toUpperCase()}</h2>
              {actifs.length === 0 && <p className="note">Aucun équipage actif : le Warden le crée depuis Miro.</p>}
              <div className="actions">
                {actifs.map((e) => <button type="button" key={e.id} onClick={() => agir(() => embarquer(p.id, e.id))}>{e.nom}</button>)}
              </div>
            </section>
          )}

          {warden && equipage?.statut === 'archive' && !action && (
            <div className="actions">
              <button type="button" onClick={() => agir(() => reactiverEquipage(equipage.id))}>Réactiver « {equipage.nom} » (Warden)</button>
            </div>
          )}

          {action && (
            <form className="action" onSubmit={(e) => { e.preventDefault(); valider(); }}>
              <label>{libelles[action][0]}
                <input autoFocus value={saisie} onChange={(e) => { setSaisie(e.target.value); setMessage(''); }} />
              </label>
              <div className="ligne">
                <button className={`btn${action === 'disparaitre' ? ' rouge-plein' : ''}`} type="submit">{libelles[action][1]}</button>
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
