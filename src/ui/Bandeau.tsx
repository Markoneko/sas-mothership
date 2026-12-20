import { useEffect, useState } from 'react';
import { confirmationFin, idDepuisLien, libelleMembre, nomListe, type Mission } from '../core/mission';
import {
  embarquer, terminerMission, rattacherPJ, reactiverMission, renommerMission, suivreMissionsActives,
  type Joueur, type Personnage,
} from '../data/mission';
import { abonnements } from './usePJ';
import { changerLangue, useLangue } from './langue';

type Action = 'rattacher' | 'renommer' | 'terminer' | null;

/**
 * Bandeau (capacité « mission ») : « SAS// <PJ> // <mission> ▾ », même forme sur le téléphone et dans Miro.
 * Le menu : la liste des PJ (mes PJ, ou ceux de la mission dans Miro), puis la mission du PJ (membres, quitter)
 * ou « embarquer » s'il est libre. En mode Warden, `warden` ajoute renommer, terminer et réactiver.
 */
export function Bandeau({ p, mission, membres, pjs, titrePJs, joueur, warden = false, onChoisirPJ, onNouveauPJ, onPretire }: {
  p: Personnage | null;
  mission: Mission | null;
  membres: Personnage[];
  /** PJ proposés dans le menu. */
  pjs: Personnage[];
  titrePJs: string;
  /** Joueur du badge ouvert : permet de rattacher un PJ. */
  joueur?: Joueur | null;
  warden?: boolean;
  onChoisirPJ: (id: string) => void;
  onNouveauPJ?: () => void;
  /** Créer un PJ prétiré (sans joueur), à donner à un joueur. */
  onPretire?: () => void;
}) {
  const l = useLangue();
  const en = l === 'en';
  const tr = (fr: string, anglais: string) => (en ? anglais : fr);
  const [ouvert, setOuvert] = useState(false);
  const [action, setAction] = useState<Action>(null);
  const [saisie, setSaisie] = useState('');
  const [message, setMessage] = useState('');
  const [actifs, setActifs] = useState<Mission[]>([]);
  const actif = mission?.statut === 'actif' ? mission : null;
  const libre = !!p && !actif;

  // La liste des missions actifs n'est lue que menu ouvert, pour un PJ libre.
  useEffect(() => {
    if (!ouvert || !libre) return;
    const ab = abonnements();
    suivreMissionsActives(setActifs).then(ab.garder).catch(() => undefined);
    return ab.arreter;
  }, [ouvert, libre]);

  const fermer = () => { setOuvert(false); setAction(null); setSaisie(''); setMessage(''); };
  const ouvrir = (a: Action) => { setAction(a); setSaisie(''); setMessage(''); };
  const agir = (f: () => Promise<unknown>) => f().then(fermer).catch(() => setMessage(tr('Action refusée', 'Action refused')));

  async function valider() {
    try {
      if (action === 'rattacher' && joueur) {
        const id = idDepuisLien(saisie);
        if (!id) { setMessage(tr('Ce n’est pas un lien de PJ', 'This is not a PC link')); return; }
        const r = await rattacherPJ(id, joueur.id);
        if (r === 'introuvable') { setMessage(tr('PJ introuvable', 'PC not found')); return; }
        if (r === 'deja') { setMessage(tr('Ce PJ a déjà un joueur', 'This PC already has a player')); return; }
        onChoisirPJ(id);
        fermer();
      } else if (action === 'renommer' && mission) {
        await renommerMission(mission.id, saisie);
        fermer();
      } else if (action === 'terminer' && mission) {
        if (!confirmationFin(saisie, mission.nom)) { setMessage(tr('Nom différent : la mission continue', 'Different name: the mission goes on')); return; }
        await terminerMission(mission.id);
        fermer();
      }
    } catch {
      setMessage(tr('Action refusée', 'Action refused'));
    }
  }

  const libelles: Record<Exclude<Action, null>, [string, string]> = {
    rattacher: [tr('Colle le lien du PJ', 'Paste the PC link'), tr('RATTACHER', 'LINK')],
    renommer: [tr('Nouveau nom de la mission', 'New mission name'), tr('RENOMMER', 'RENAME')],
    terminer: [tr(`Tape « ${mission?.nom ?? ''} » pour confirmer`, `Type “${mission?.nom ?? ''}” to confirm`), tr('TERMINER', 'END')],
  };

  return (
    <div className="bandeau">
      <header>
        <button type="button" className="titre" onClick={() => (ouvert ? fermer() : setOuvert(true))} aria-expanded={ouvert}>
          <h1>SAS//</h1>
          <span className="pj">{p ? p.nom : '—'}</span>
          <span className="sep">//</span>
          <span className="mission">{actif ? actif.nom : p ? tr('libre', 'free') : (mission?.nom ?? '')}</span>
          <span className="fleche">{ouvert ? '▴' : '▾'}</span>
        </button>
        <BoutonLangue />
      </header>
      {ouvert && (
        <div className="menu-bandeau">
          <section>
            <h2>{titrePJs}</h2>
            <div className="actions">
              {pjs.map((x) => (
                <button type="button" key={x.id} className={x.id === p?.id ? 'on' : ''} onClick={() => { onChoisirPJ(x.id); fermer(); }}>
                  {nomListe(x)}<small>{!x.joueur ? tr('prétiré', 'pregen') : x.mission ? (x.id === p?.id && actif ? actif.nom : tr('embarqué', 'aboard')) : tr('libre', 'free')}</small>
                </button>
              ))}
            </div>
            {(onNouveauPJ || onPretire || joueur) && !action && (
              <div className="deux">
                {onNouveauPJ && <button type="button" className="btn" onClick={() => { onNouveauPJ(); fermer(); }}>{tr('+ NOUVEAU PJ', '+ NEW PC')}</button>}
                {onPretire && <button type="button" className="btn discret" onClick={() => { onPretire(); fermer(); }}>{tr('+ PJ PRÉTIRÉ', '+ PREGEN PC')}</button>}
                {joueur && <button type="button" className="btn discret" onClick={() => ouvrir('rattacher')}>{tr('RATTACHER UN PJ', 'LINK A PC')}</button>}
              </div>
            )}
          </section>

          {p && actif && (
            <section>
              <h2>{tr('MISSION', 'MISSION')} · {actif.nom.toUpperCase()}</h2>
              <ul className="membres">
                {membres.map((m) => <li key={m.id} className={m.id === p.id ? 'moi' : ''}>{libelleMembre(m)}</li>)}
              </ul>
              {!action && (
                <div className="actions">
                  <button type="button" onClick={() => agir(() => embarquer(p.id, ''))}>{tr(`Quitter la mission (${p.nom} redevient libre)`, `Leave the mission (${p.nom} becomes free)`)}</button>
                  {warden && <button type="button" onClick={() => ouvrir('renommer')}>{tr('Renommer la mission (Warden)', 'Rename the mission (Warden)')}</button>}
                  {warden && <button type="button" className="rouge" onClick={() => ouvrir('terminer')}>{tr('Terminer la mission (Warden)', 'End the mission (Warden)')}</button>}
                </div>
              )}
            </section>
          )}

          {libre && !action && (
            <section>
              <h2>{tr('EMBARQUER', 'BOARD')} {p.nom.toUpperCase()}</h2>
              {actifs.length === 0 && <p className="note">{tr('Aucune mission en cours : le Warden la crée.', 'No ongoing mission: the Warden creates it.')}</p>}
              <div className="actions">
                {actifs.map((e) => <button type="button" key={e.id} onClick={() => agir(() => embarquer(p.id, e.id))}>{e.nom}</button>)}
              </div>
            </section>
          )}

          {warden && mission?.statut === 'archive' && !action && (
            <div className="actions">
              <button type="button" onClick={() => agir(() => reactiverMission(mission.id))}>{tr(`Réactiver « ${mission.nom} » (Warden)`, `Reactivate “${mission.nom}” (Warden)`)}</button>
            </div>
          )}

          {action && (
            <form className="action" onSubmit={(e) => { e.preventDefault(); valider(); }}>
              <label>{libelles[action][0]}
                <input autoFocus value={saisie} onChange={(e) => { setSaisie(e.target.value); setMessage(''); }} />
              </label>
              <div className="ligne">
                <button className={`btn${action === 'terminer' ? ' rouge-plein' : ''}`} type="submit">{libelles[action][1]}</button>
                <button className="btn discret" type="button" onClick={() => ouvrir(null)}>{tr('RETOUR', 'BACK')}</button>
              </div>
            </form>
          )}
          {message && <p className="refus">{message}</p>}
        </div>
      )}
    </div>
  );
}

/** Petit bouton FR / EN : dans le bandeau, et en haut des écrans sans bandeau (badge, accueil, Comlink). */
export function BoutonLangue() {
  const en = useLangue() === 'en';
  return (
    <button type="button" className="langue" onClick={() => changerLangue(en ? 'fr' : 'en')}
      aria-label={en ? 'Switch to French' : 'Passer en anglais'} title={en ? 'Switch to French' : 'Passer en anglais'}>
      {en ? 'EN' : 'FR'}
    </button>
  );
}
