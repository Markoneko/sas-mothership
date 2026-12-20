import { useEffect, useState } from 'react';
import { confirmationFin, lienBadge, lienTelephone, nettoyerNom, nomListe, type Mission } from '../core/mission';
import {
  creerMission, lireJoueurParId, majPersonnage, suivreMembres, supprimerPJ, suivreMissionsActives, terminerMission,
  type Joueur, type Personnage,
} from '../data/mission';
import { abonnements, usePJ } from './usePJ';
import { FicheComplete } from './FicheComplete';
import { Creation } from './Creation';
import { chargerCatalogue, type Visage } from '../core/portraits';
import { t, useLangue } from './langue';

/**
 * Page Warden hors Miro (option W de mission-et-warden) : missions en cours, nouvelle mission,
 * vue d'ensemble des PJ d'une mission (PV, stress, panique), fiche de chaque PJ (modifiable), PJ prétiré, badges, terminer la mission.
 */
export function PageWarden() {
  const l = useLangue();
  const [missions, setMissions] = useState<Mission[] | undefined>(undefined);
  const [choisie, setChoisie] = useState('');
  const [nom, setNom] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const ab = abonnements();
    suivreMissionsActives(setMissions).then(ab.garder).catch(() => setMissions([]));
    return ab.arreter;
  }, []);

  async function nouvelle() {
    if (!nettoyerNom(nom)) { setMessage(t(l, 'wdManqueMission')); return; }
    try { setChoisie(await creerMission(nom)); setNom(''); setMessage(t(l, 'wdMissionCree')); } catch { setMessage(t(l, 'wdMissionImpossible')); }
  }

  const m = missions?.find((x) => x.id === choisie);
  return (
    <>
      <h2>{t(l, 'rlMissions')}</h2>
      {missions === undefined && <p className="note">{t(l, 'mbConnexion')}</p>}
      {missions?.length === 0 && <p className="note">{t(l, 'rlAucuneMission')}</p>}
      <div className="actions">
        {missions?.map((x) => <button type="button" key={x.id} className={x.id === choisie ? 'on' : ''} onClick={() => setChoisie(x.id)}>{x.nom}</button>)}
      </div>
      {m && <VueMission m={m} onFin={() => setChoisie('')} />}
      <form className="nouveau-pj" onSubmit={(e) => { e.preventDefault(); nouvelle(); }}>
        <h2>{t(l, 'rlNouvelleMission')}</h2>
        <label>{t(l, 'wdNomMission')}<input value={nom} maxLength={40} onChange={(e) => setNom(e.target.value)} placeholder="Another Bug Hunt" /></label>
        <button className="btn" type="submit">{t(l, 'wdCreerMission')}</button>
      </form>
      {message && <p className="note">{message}</p>}
    </>
  );
}

/** Fiche d'un PJ ouverte par le Warden : il peut la modifier, comme dans le Comlink (décision de Marko, 20 déc.). */
function FichePJ({ id, onRetour }: { id: string; onRetour: () => void }) {
  const l = useLangue();
  const { p, table } = usePJ(id);
  const [visages, setVisages] = useState<Map<string, Visage>>(new Map());
  useEffect(() => { chargerCatalogue().then((c) => setVisages(new Map(c.visages.map((v) => [v.id, v])))).catch(() => undefined); }, []);
  if (!p) return <p className="note">{t(l, 'mbConnexion')}</p>;
  return (
    <section>
      <button type="button" className="btn discret" onClick={onRetour}>{t(l, 'crRetour')}</button>
      <FicheComplete f={p} table={table} portrait={visages.get(p.visage)?.images[p.etat]}
        onModif={(modif) => { majPersonnage(p.id, modif).catch(() => undefined); }}
        onSupprimer={() => supprimerPJ(p.id).then(onRetour)} />
      {!p.joueur && (
        <div className="lien">
          <span className="note">{t(l, 'rlPretireLien')}</span>
          <input readOnly value={lienTelephone(p.id, location.href)} onFocus={(e) => e.currentTarget.select()} />
        </div>
      )}
    </section>
  );
}

function VueMission({ m, onFin }: { m: Mission; onFin: () => void }) {
  const l = useLangue();
  const [ouvert, setOuvert] = useState('');
  const [pretire, setPretire] = useState(false);
  const [catalogue, setCatalogue] = useState<Visage[]>([]);
  useEffect(() => { if (pretire) chargerCatalogue().then((c) => setCatalogue(c.visages)).catch(() => undefined); }, [pretire]);
  const [pjs, setPjs] = useState<Personnage[]>([]);
  const [joueurs, setJoueurs] = useState<Joueur[]>([]);
  const [saisie, setSaisie] = useState('');
  const [fin, setFin] = useState(false);

  useEffect(() => {
    const ab = abonnements();
    suivreMembres(m.id, setPjs).then(ab.garder).catch(() => undefined);
    return ab.arreter;
  }, [m.id]);

  const ids = [...new Set(pjs.map((p) => p.joueur).filter(Boolean))].sort().join(',');
  useEffect(() => {
    if (!ids) { setJoueurs([]); return; }
    Promise.all(ids.split(',').map((id) => lireJoueurParId(id).catch(() => null)))
      .then((x) => setJoueurs(x.filter((j): j is Joueur => !!j)));
  }, [ids]);

  async function terminer() {
    if (!confirmationFin(saisie, m.nom)) return;
    await terminerMission(m.id).catch(() => undefined);
    onFin();
  }

  if (ouvert) return <FichePJ id={ouvert} onRetour={() => setOuvert('')} />;
  if (pretire) return (
    <Creation catalogue={catalogue} mission={m.id} onCree={(id) => { setPretire(false); setOuvert(id); }} onAnnuler={() => setPretire(false)} />
  );

  return (
    <section>
      <h2>{t(l, 'rlVueEnsemble')} · {m.nom.toUpperCase()}</h2>
      <ul className="membres vue-ensemble">
        {pjs.map((p) => (
          <li key={p.id} className={p.mort ? 'mort' : p.etat === 'panique' ? 'panique' : ''} onClick={() => setOuvert(p.id)} role="button" tabIndex={0}>
            <b>{nomListe(p)}</b> {p.initiale && `(${[...p.initiale].join('.')}.)`}
            <small> · {p.mort ? t(l, 'rlMort') : t(l, 'rlEtatPJ', { pv: p.pv, max: p.pvMax, s: p.stress })}{p.etat === 'panique' && !p.mort ? ` · ${t(l, 'rlPanique')}` : ''}</small>
          </li>
        ))}
      </ul>
      {joueurs.length > 0 && (
        <details className="badges">
          <summary className="note">{t(l, 'wdBadges')}</summary>
          {joueurs.map((j) => (
            <div key={j.id} className="lien">
              <span className="note">{j.nom}</span>
              <input readOnly value={lienBadge(j.id, location.href)} onFocus={(e) => e.currentTarget.select()} />
            </div>
          ))}
        </details>
      )}
      <p className="note">{t(l, 'rlToucherPJ')}</p>
      <button type="button" className="btn discret" onClick={() => setPretire(true)}>{t(l, 'rlPretire')}</button>
      {!fin && <button type="button" className="btn discret" onClick={() => setFin(true)}>{t(l, 'rlTerminer')}</button>}
      {fin && (
        <form className="action" onSubmit={(e) => { e.preventDefault(); terminer(); }}>
          <label>{t(l, 'rlTerminerAide', { n: m.nom })}<input autoFocus value={saisie} onChange={(e) => setSaisie(e.target.value)} /></label>
          <div className="ligne">
            <button className="btn rouge-plein" type="submit" disabled={!confirmationFin(saisie, m.nom)}>{t(l, 'rlTerminer')}</button>
            <button className="btn discret" type="button" onClick={() => { setFin(false); setSaisie(''); }}>{t(l, 'crRetour')}</button>
          </div>
        </form>
      )}
    </section>
  );
}

