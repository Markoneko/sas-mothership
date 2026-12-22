import { useEffect, useState } from 'react';
import { libelleMembre, nomListe, type Mission } from '../core/mission';
import { embarquer, suivreMissionsActives, type Personnage } from '../data/mission';
import { abonnements } from './usePJ';
import { changerLangue, useLangue, t } from './langue';

/**
 * Bandeau (capacité « mission ») : « SAS// <PJ> // <mission> ▾ », même forme sur le téléphone et dans Miro.
 * Le menu : la liste des PJ (mes PJ, ou ceux de la mission dans Miro), puis la mission du PJ (membres, quitter)
 * ou « embarquer » s'il est libre. Les gestes du Warden sur la mission sont dans ses OUTILS WARDEN (Comlink)
 * ou sur sa page du téléphone, plus dans ce menu (recette mission-et-warden, R22-R23).
 */
export function Bandeau({ p, mission, membres, pjs, titrePJs, onChoisirPJ, onNouveauPJ, onRetour }: {
  /** Téléphone : flèche vers « mes PJ ». */
  onRetour?: () => void;
  p: Personnage | null;
  mission: Mission | null;
  membres: Personnage[];
  /** PJ proposés dans le menu. */
  pjs: Personnage[];
  titrePJs: string;
  onChoisirPJ: (id: string) => void;
  onNouveauPJ?: () => void;
}) {
  const l = useLangue();
  const en = l === 'en';
  const tr = (fr: string, anglais: string) => (en ? anglais : fr);
  const [ouvert, setOuvert] = useState(false);
  const [message, setMessage] = useState('');
  const [actifs, setActifs] = useState<Mission[]>([]);
  const actif = mission?.statut === 'actif' ? mission : null;
  const libre = !!p && !actif;

  // La liste des missions en cours n'est lue que menu ouvert, pour un PJ libre.
  useEffect(() => {
    if (!ouvert || !libre) return;
    const ab = abonnements();
    suivreMissionsActives(setActifs).then(ab.garder).catch(() => undefined);
    return ab.arreter;
  }, [ouvert, libre]);

  const fermer = () => { setOuvert(false); setMessage(''); };
  const agir = (f: () => Promise<unknown>) => f().then(fermer).catch(() => setMessage(tr('Action refusée', 'Action refused')));

  return (
    <div className="bandeau">
      <header>
        {onRetour && <button type="button" className="retour-bandeau" onClick={onRetour} aria-label={t(l, 'mbMesPJ')}>←</button>}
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
                  {nomListe(x)}<small>{x.mission ? (x.id === p?.id && actif ? actif.nom : tr('embarqué', 'aboard')) : tr('libre', 'free')}</small>
                </button>
              ))}
            </div>
            {onNouveauPJ && <button type="button" className="btn" onClick={() => { onNouveauPJ(); fermer(); }}>{tr('+ NOUVEAU PJ', '+ NEW PC')}</button>}
          </section>

          {p && actif && (
            <section>
              <h2>{tr('MISSION', 'MISSION')} · {actif.nom.toUpperCase()}</h2>
              <ul className="membres">
                {membres.map((m) => <li key={m.id} className={m.id === p.id ? 'moi' : ''}>{libelleMembre(m)}</li>)}
              </ul>
              {/* Un mort reste dans sa mission : il ne disparaît pas du Comlink ni d'IN MEMORIAM (recette C6). */}
              {!(p.mort > 0) && <div className="actions">
                <button type="button" onClick={() => agir(() => embarquer(p.id, ''))}>{tr(`Quitter la mission (${p.nom} redevient libre)`, `Leave the mission (${p.nom} becomes free)`)}</button>
              </div>}
            </section>
          )}

          {libre && (
            <section>
              <h2>{tr('EMBARQUER', 'BOARD')} {p.nom.toUpperCase()}</h2>
              {actifs.length === 0 && <p className="note">{tr('Aucune mission en cours : le Warden la crée.', 'No ongoing mission: the Warden creates it.')}</p>}
              <div className="actions">
                {actifs.map((e) => <button type="button" key={e.id} onClick={() => agir(() => embarquer(p.id, e.id))}>{e.nom}</button>)}
              </div>
            </section>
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
