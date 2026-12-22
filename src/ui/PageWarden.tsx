import { useEffect, useState } from 'react';
import { confirmationFin, lienBadge, nettoyerNom, nomListe, type Mission } from '../core/mission';
import {
  creerMission, lireJoueurParId, majPersonnage, suivreMembres, supprimerPJ, suivreMissionsActives, terminerMission,
  type Joueur, type Personnage,
} from '../data/mission';
import { abonnements, useJetMort, usePJ } from './usePJ';
import { FicheComplete } from './FicheComplete';
import { OngletsMission, type Onglet } from './Scenario';
import { chargerCatalogue, type Visage } from '../core/portraits';
import { t, useLangue } from './langue';

/**
 * Page Warden hors Miro (option W de mission-et-warden) : missions en cours, nouvelle mission,
 * vue d'ensemble des PJ d'une mission (PV, stress, panique), fiche de chaque PJ (modifiable), badges, terminer la mission.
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
      {m && <VueMission key={m.id} m={m} onFin={() => setChoisie('')} />}
      <details className="replie">
        <summary>+ {t(l, 'rlNouvelleMission')}</summary>
        <form className="nouveau-pj" onSubmit={(e) => { e.preventDefault(); nouvelle(); }}>
          <label>{t(l, 'wdNomMission')}<input value={nom} maxLength={40} onChange={(e) => setNom(e.target.value)} placeholder="Another Bug Hunt" /></label>
          <button className="btn" type="submit">{t(l, 'wdCreerMission')}</button>
        </form>
      </details>
      {message && <p className="note">{message}</p>}
    </>
  );
}

/** Fiche d'un PJ ouverte par le Warden : il peut la modifier, comme dans le Comlink (décision de Marko, 20 déc.). */
function FichePJ({ id, onRetour }: { id: string; onRetour: () => void }) {
  const l = useLangue();
  const { p, table, blessures } = usePJ(id);
  const jetMort = useJetMort(p?.mission ?? '', id);
  const [visages, setVisages] = useState<Map<string, Visage>>(new Map());
  useEffect(() => { chargerCatalogue().then((c) => setVisages(new Map(c.visages.map((v) => [v.id, v])))).catch(() => undefined); }, []);
  if (!p) return <p className="note">{t(l, 'mbConnexion')}</p>;
  return (
    <section>
      <button type="button" className="btn discret retour-pj" onClick={onRetour}>{t(l, 'crRetour')}</button>
      <FicheComplete key={p.id} f={p} table={table} blessures={blessures} jetMort={jetMort} portrait={visages.get(p.visage)?.images[p.etat]}
        onModif={(modif) => { majPersonnage(p.id, modif).catch(() => undefined); }}
        onSupprimer={() => supprimerPJ(p.id).then(onRetour)} />
    </section>
  );
}

/**
 * Les PJ d'une mission, un bouton par PJ (nom, initiales, PV, stress, panique ou mort) : page Warden du téléphone
 * et OUTILS WARDEN du Comlink (recette T17, T18).
 */
export function ListePJ({ pjs, choisi = '', onChoisir }: { pjs: Personnage[]; choisi?: string; onChoisir: (id: string) => void }) {
  const l = useLangue();
  return (
    <div className="vue-ensemble">
      {pjs.map((p) => (
        <button type="button" key={p.id} onClick={() => onChoisir(p.id)}
          className={`${p.mort ? 'mort' : p.etat === 'panique' ? 'panique' : ''}${p.id === choisi ? ' on' : ''}`}>
          <b>{p.mort ? '† ' : ''}{nomListe(p)}</b> {p.initiale && <small>({[...p.initiale].join('.')}.)</small>}
          <small className="etat">{p.mort ? t(l, 'rlMort') : t(l, 'rlEtatPJ', { pv: p.pv, max: p.pvMax, s: p.stress })}{p.etat === 'panique' && !p.mort ? ` · ${t(l, 'rlPanique')}` : ''}</small>
        </button>
      ))}
    </div>
  );
}

function VueMission({ m, onFin }: { m: Mission; onFin: () => void }) {
  const l = useLangue();
  const [ouvert, setOuvert] = useState('');
  const [pjs, setPjs] = useState<Personnage[]>([]);
  const [joueurs, setJoueurs] = useState<Joueur[]>([]);
  const [saisie, setSaisie] = useState('');
  const [fin, setFin] = useState(false);
  const [onglet, setOnglet] = useState<Onglet>('pj');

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

  return (
    <section>
      <h2>{m.nom.toUpperCase()}</h2>
      <OngletsMission missionId={m.id} pjs={pjs} onglet={onglet} onOnglet={setOnglet}>
      <ListePJ pjs={pjs} onChoisir={setOuvert} />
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
      </OngletsMission>
    </section>
  );
}

