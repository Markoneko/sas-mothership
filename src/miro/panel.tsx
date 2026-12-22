import { useEffect, useMemo, useRef, useState } from 'react';
import { BoutonLangue } from '../ui/Bandeau';
import { createRoot } from 'react-dom/client';
import QRCode from 'qrcode';
import { DerniersMots, FicheComplete, dateMort } from '../ui/FicheComplete';
import { t, useLangue } from '../ui/langue';
import { Bandeau } from '../ui/Bandeau';
import { Creation } from '../ui/Creation';
import { Ecran } from '../ui/Ecran';
import { abonnements, useJetMort, usePJ } from '../ui/usePJ';
import { validerFichierPanique, type TablesBlessures } from '../core/blessures';
import type { TablePanique } from '../core/panique';
import { validerTablesLivre } from '../core/creation';
import { importerCatalogue, importerTablesLivre, lireCatalogue, lireTablesLivre } from '../data/tables';
import { validerCatalogue } from '../core/equipement';
import { confirmationFin, etatMissionTableau, lienBadge, lienTelephone, nettoyerNom, pjsDuComlink, type Mission } from '../core/mission';
import { chargerCatalogue, type Visage } from '../core/portraits';
import { firebaseConfigure } from '../data/firebase';
import {
  creerMission, importerTablePanique, lireJoueurParId, majPersonnage, reactiverMission, renommerMission, suivreMission, terminerMission, suivreMembres, suivreMissionsActives, suivreTablePanique, supprimerPJ,
  type Joueur, type ModifFiche, type Personnage,
} from '../data/mission';
import { dansMiro, missionDuTableau, lierMission, poserPion, surSelectionPion } from './pions';
import { badgeRetenu, retenirBadge, useWarden } from '../ui/roles';
import { FormConnexion, FormCreerBadge, FormWarden } from '../ui/Roles';
import { ListePJ } from '../ui/PageWarden';
import { OngletsMission, type Onglet } from '../ui/Scenario';
import { suivreTableau } from './synchro';
import '../ui/theme.css';
import '../ui/comlink.css';
import '../ui/habillage.css';

/** QR code d'un lien, aux couleurs du thème. */
function QR({ lien, alt }: { lien: string; alt: string }) {
  const [qr, setQr] = useState('');
  useEffect(() => {
    QRCode.toDataURL(lien, { margin: 1, width: 280, color: { dark: '#0b0d0a', light: '#f1e4c4' } }).then(setQr).catch(() => setQr(''));
  }, [lien]);
  return qr ? <img src={qr} alt={alt} /> : null;
}

/** Badges des joueurs de la mission, pour les redonner à qui les a perdus (Warden). */
function Badges({ membres }: { membres: Personnage[] }) {
  const l = useLangue();
  const [joueurs, setJoueurs] = useState<Joueur[]>([]);
  const [vu, setVu] = useState('');
  const ids = [...new Set(membres.map((m) => m.joueur).filter(Boolean))].sort().join(',');
  useEffect(() => {
    if (!ids) { setJoueurs([]); return; }
    Promise.all(ids.split(',').map((id) => lireJoueurParId(id).catch(() => null)))
      .then((l) => setJoueurs(l.filter((j): j is Joueur => !!j)));
  }, [ids]);
  if (!joueurs.length) return null;
  const j = joueurs.find((x) => x.id === vu);
  return (
    <details className="badges">
      <summary className="note">{t(l, 'wdBadges')}</summary>
      <div className="actions">
        {joueurs.map((x) => <button type="button" key={x.id} className={x.id === vu ? 'on' : ''} onClick={() => setVu(x.id)}>{x.nom}</button>)}
      </div>
      {j && (
        <div className="lien">
          <QR lien={lienBadge(j.id, location.href)} alt={t(l, 'wdQrBadge', { n: j.nom })} />
          <input readOnly value={lienBadge(j.id, location.href)} onFocus={(e) => e.currentTarget.select()} />
        </div>
      )}
    </details>
  );
}

/** IN MEMORIAM : les morts de la mission du tableau (proposition derniers-mots, option A). */
function Memorial({ membres }: { membres: Personnage[] }) {
  const l = useLangue();
  const morts = membres.filter((m) => m.mort > 0).sort((a, b) => b.mort - a.mort);
  if (!morts.length) return null;
  return (
    <details className="memorial" open>
      <summary className="note">† {t(l, 'memorial')} ({morts.length})</summary>
      {morts.map((m) => (
        <div key={m.id} className="mort-memorial">
          <div><b>† {m.nom}</b> · {dateMort(l, m)}</div>
          <DerniersMots f={m} />
        </div>
      ))}
    </details>
  );
}

/** Accueil du Comlink sans badge ni mode Warden (proposition mission-et-warden). */
function AccueilComlink({ w, onBadge }: { w: ReturnType<typeof useWarden>; onBadge: (j: Joueur) => void }) {
  const l = useLangue();
  const [mode, setMode] = useState<'choix' | 'connexion' | 'creer' | 'warden'>('choix');
  return (
    <main className="comlink-panel">
      <header className="entete-simple"><h1>SAS//</h1><small>Comlink</small><BoutonLangue /></header>
      {mode === 'choix' && (
        <div className="actions">
          <button type="button" className="btn" onClick={() => setMode('connexion')}>{t(l, 'rlConnexion')}</button>
          <button type="button" className="btn" onClick={() => setMode('creer')}>{t(l, 'mbCreerBadge')}</button>
          <button type="button" className="btn discret" onClick={() => setMode('warden')}>{t(l, 'rlJeSuisWarden')}</button>
          <p className="note">{t(l, 'mbBadgeAide')}</p>
        </div>
      )}
      {mode === 'connexion' && <FormConnexion onBadge={onBadge} onRetour={() => setMode('choix')} />}
      {mode === 'creer' && <FormCreerBadge onCree={(id) => lireJoueurParId(id).then((j) => j && onBadge(j))} onRetour={() => setMode('choix')} />}
      {mode === 'warden' && <FormWarden w={w} onRetour={() => setMode('choix')} />}
    </main>
  );
}

/**
 * Comlink (capacité « comlink ») : sans badge ni mode Warden, l'accueil ; un joueur voit ses PJ de la mission
 * du tableau ; le Warden voit toute la mission, la gère et importe les tables.
 */
function Comlink() {
  const l = useLangue();
  const w = useWarden();
  const fbOk = firebaseConfigure();
  const [joueur, setJoueur] = useState<Joueur | null | undefined>(badgeRetenu() ? undefined : null);

  useEffect(() => {
    const b = badgeRetenu();
    if (!b || !fbOk) { setJoueur(null); return; }
    lireJoueurParId(b).then(setJoueur).catch(() => setJoueur(null));
  }, [fbOk]);

  if (!fbOk) return <main className="perdu"><p className="note">{t(l, 'mbSansBase')}</p></main>;
  if (joueur === undefined || w.config === undefined) return <main className="perdu"><p className="note">{t(l, 'mbConnexion')}</p></main>;
  if (!w.warden && !joueur) return <AccueilComlink w={w} onBadge={(j) => { retenirBadge(j.id); setJoueur(j); }} />;
  return <ComlinkMission w={w} joueur={joueur} onChangerBadge={() => { retenirBadge(''); setJoueur(null); }} />;
}

function ComlinkMission({ w, joueur, onChangerBadge }: { w: ReturnType<typeof useWarden>; joueur: Joueur | null; onChangerBadge: () => void }) {
  const l = useLangue();
  const warden = w.warden;
  const [visages, setVisages] = useState<Map<string, Visage>>(new Map());
  const [missionId, setMissionId] = useState<string | null | undefined>(undefined);
  const [missionTableau, setMissionTableau] = useState<Mission | null | undefined>(undefined);
  const [pjs, setPjs] = useState<Personnage[]>([]);
  const [id, setId] = useState('');
  const [creation, setCreation] = useState(false);
  const [onglet, setOnglet] = useState<Onglet>('pj');
  const [nomMission, setNomMission] = useState('');
  const [table, setTable] = useState<{ panique: TablePanique | null; blessures: TablesBlessures | null }>({ panique: null, blessures: null });
  const [message, setMessage] = useState('');
  const [tablesLivre, setTablesLivre] = useState<boolean | null>(null);
  const [catalogue, setCatalogue] = useState<{ a: number; r: number; o: number } | null>(null);
  const miroOk = dansMiro();
  const { p, mission, membres } = usePJ(id);
  const jetMort = useJetMort(warden ? p?.mission ?? '' : '', id);

  useEffect(() => {
    chargerCatalogue().then((c) => setVisages(new Map(c.visages.map((v) => [v.id, v])))).catch((e: Error) => setMessage(e.message));
    if (miroOk) {
      missionDuTableau().then(setMissionId);
      surSelectionPion((m) => { setCreation(false); setOnglet('pj'); setId(m.perso); });
    } else setMissionId(null);
  }, [miroOk]);

  // La mission du tableau et ses PJ ; `null` si elle n'existe plus (base vidée) : le tableau redevient sans mission.
  useEffect(() => {
    setMissionTableau(undefined); setPjs([]);
    if (!missionId) return;
    const ab = abonnements();
    suivreMission(missionId, setMissionTableau).then(ab.garder).catch(() => setMissionTableau(null));
    suivreMembres(missionId, setPjs).then(ab.garder).catch(() => setMessage(t(l, 'npConnexion')));
    if (miroOk) suivreTableau().catch(() => undefined);
    return ab.arreter;
  }, [missionId, miroOk]);

  // Une seule table de panique pour toute la table.
  useEffect(() => {
    const ab = abonnements();
    suivreTablePanique((panique, blessures) => setTable({ panique, blessures })).then(ab.garder).catch(() => undefined);
    return ab.arreter;
  }, []);

  const etat = etatMissionTableau(missionId, missionTableau);
  const enCours = etat === 'en-cours' && missionTableau ? missionTableau : null;
  const liste = pjsDuComlink(etat === 'aucune' ? [] : pjs, joueur?.id ?? '', warden);
  useEffect(() => { setId((cur) => (cur && liste.some((x) => x.id === cur) ? cur : liste[0]?.id || '')); }, [liste.map((x) => x.id).join(',')]);

  const v = p ? visages.get(p.visage) : undefined;
  const lien = useMemo(() => (p ? lienTelephone(p.id, location.href) : ''), [p?.id]);

  async function creerMissionTableau() {
    if (!nettoyerNom(nomMission)) { setMessage(t(l, 'wdManqueMission')); return; }
    try {
      const nouvelle = await creerMission(nomMission);
      setNomMission('');
      // Un tableau sans mission prend la nouvelle ; sinon elle attend, dans la liste des autres missions.
      if (etat !== 'en-cours') { await lierMission(nouvelle); setMissionId(nouvelle); }
      setMessage(t(l, 'wdMissionCree'));
    } catch {
      setMessage(t(l, 'wdMissionImpossible'));
    }
  }

  // Missions en cours, pour relier au tableau une mission créée ailleurs (page Warden du téléphone).
  const [enCoursAilleurs, setEnCoursAilleurs] = useState<Mission[]>([]);
  const sansMission = etat === 'aucune' || etat === 'terminee';
  useEffect(() => {
    if (!warden) return;
    const ab = abonnements();
    suivreMissionsActives(setEnCoursAilleurs).then(ab.garder).catch(() => undefined);
    return ab.arreter;
  }, [warden]);
  // Les autres missions en cours : le Warden peut en gérer plusieurs et changer celle du tableau (recette C1, C5).
  const autres = enCoursAilleurs.filter((m) => m.id !== missionId);

  async function relier(m: Mission) {
    try {
      await lierMission(m.id);
      setMissionId(m.id);
      setMessage(t(l, 'wdMissionReliee', { n: m.nom }));
    } catch {
      setMessage(t(l, 'wdMissionImpossible'));
    }
  }

  const changer = (modif: ModifFiche) => p && majPersonnage(p.id, modif).catch(() => setMessage(t(l, 'mbModifRefusee')));

  async function importer(fichier: File | undefined, quoi: 'panique' | 'livre' | 'equipement') {
    if (!fichier) return;
    try {
      const brut = JSON.parse(await fichier.text());
      if (quoi === 'panique') {
        const tab = validerFichierPanique(brut);
        if (typeof tab === 'string') { setMessage(t(l, 'wdImportRefuse', { r: tab })); return; }
        await importerTablePanique(tab.panique, tab.blessures);
        setMessage(t(l, tab.blessures ? 'wdPaniqueBlessures' : 'wdPaniqueImportee'));
      } else if (quoi === 'livre') {
        const tab = validerTablesLivre(brut);
        if (typeof tab === 'string') { setMessage(t(l, 'wdImportRefuse', { r: tab })); return; }
        await importerTablesLivre(tab);
        setTablesLivre(true);
        setMessage(t(l, 'wdLivreImporte'));
      } else {
        const c = validerCatalogue(brut);
        if (typeof c === 'string') { setMessage(t(l, 'wdImportRefuse', { r: c })); return; }
        await importerCatalogue(c);
        const n = { a: c.armes.length, r: c.armures.length, o: c.objets.length };
        setCatalogue(n);
        setMessage(`${t(l, 'wdCatalogueImporte')} : ${t(l, 'wdCompteCatalogue', n)}`);
      }
    } catch {
      setMessage(t(l, 'wdImportRefuse', { r: t(l, 'wdIllisible') }));
    }
  }

  // Tables du livre et catalogue : importés une fois pour toute la table (Warden).
  useEffect(() => {
    if (!warden) return;
    lireTablesLivre().then((x) => setTablesLivre(!!x)).catch(() => setTablesLivre(null));
    lireCatalogue().then((c) => setCatalogue(c ? { a: c.armes.length, r: c.armures.length, o: c.objets.length } : null));
  }, [warden]);

  async function poser(ou?: { x: number; y: number }) {
    if (!p || !v) return;
    try {
      const r = await poserPion(p, v, ou);
      setMessage(t(l, r === 'cree' ? 'wdPionPose' : ou ? 'wdPionDeplace' : 'wdPionDeja'));
    } catch {
      setMessage(t(l, 'wdPionImpossible'));
    }
  }

  // Glisser le portrait de la fiche sur le tableau pose (ou déplace) le pion (recette fiche-console, R2).
  const poserRef = useRef(poser);
  poserRef.current = poser;
  useEffect(() => {
    if (!miroOk) return;
    const lacher = ({ x, y }: { x: number; y: number }) => { poserRef.current({ x, y }); };
    miro.board.ui.on('drop', lacher);
    return () => { miro.board.ui.off('drop', lacher); };
  }, [miroOk]);

  // Le PJ choisi doit être dans la liste de ce Comlink.
  const pAffiche = p && liste.some((x) => x.id === p.id) ? p : null;
  const aMoi = !!pAffiche && (warden || (!!joueur && pAffiche.joueur === joueur.id));
  const peutCreer = miroOk && !!enCours && !!joueur && !warden;

  // Gestes du Warden sur la mission du tableau (toujours visibles, sans choisir de PJ : recette R22-R23).
  const [geste, setGeste] = useState<'renommer' | 'terminer' | null>(null);
  const [saisie, setSaisie] = useState('');
  const fermerGeste = () => { setGeste(null); setSaisie(''); };
  async function validerGeste() {
    if (!missionTableau) return;
    try {
      if (geste === 'renommer') {
        if (!nettoyerNom(saisie)) { setMessage(t(l, 'wdManqueMission')); return; }
        await renommerMission(missionTableau.id, saisie);
      } else if (geste === 'terminer') {
        if (!confirmationFin(saisie, missionTableau.nom)) return;
        await terminerMission(missionTableau.id);
      }
      fermerGeste();
    } catch {
      setMessage(t(l, 'wdActionRefusee'));
    }
  }

  function cree(nouveau: string) {
    setCreation(false);
    setId(nouveau);
  }

  return (
    <main className="comlink-panel">
      <Bandeau p={creation ? null : pAffiche} mission={pAffiche && !creation ? mission : (missionTableau ?? null)}
        membres={pAffiche ? membres : pjs} pjs={liste} titrePJs={t(l, warden ? 'wdPJTableau' : 'mbMesPJ')}
        onChoisirPJ={(x) => { setCreation(false); setOnglet('pj'); setId(x); }}
        onNouveauPJ={peutCreer ? () => setCreation(true) : undefined} />
      {!miroOk && <p className="note">{t(l, 'wdHorsMiro')}</p>}

      {warden && !creation && (
        <details className="outils-warden" open>
          <summary>{t(l, 'wdOutils')}</summary>
          {enCours && (
            <section>
              <h2>{t(l, 'wdMissionDuTableau', { n: enCours.nom })}</h2>
              {!geste && (
                <div className="actions">
                  <button type="button" onClick={() => setGeste('renommer')}>{t(l, 'wdRenommer')}</button>
                  <button type="button" className="rouge" onClick={() => setGeste('terminer')}>{t(l, 'rlTerminer')}</button>
                </div>
              )}
              {geste && (
                <form className="action" onSubmit={(e) => { e.preventDefault(); validerGeste(); }}>
                  <label>{geste === 'terminer' ? t(l, 'rlTerminerAide', { n: enCours.nom }) : t(l, 'wdNomMission')}
                    <input autoFocus value={saisie} maxLength={40} onChange={(e) => setSaisie(e.target.value)} />
                  </label>
                  <div className="ligne">
                    <button className={`btn${geste === 'terminer' ? ' rouge-plein' : ''}`} type="submit"
                      disabled={geste === 'terminer' && !confirmationFin(saisie, enCours.nom)}>
                      {t(l, geste === 'terminer' ? 'rlTerminer' : 'wdRenommer')}
                    </button>
                    <button className="btn discret" type="button" onClick={fermerGeste}>{t(l, 'crRetour')}</button>
                  </div>
                </form>
              )}
              <OngletsMission missionId={enCours.id} pjs={liste} onglet={onglet} onOnglet={setOnglet}>
                <ListePJ pjs={liste} choisi={pAffiche?.id} onChoisir={(x) => { setCreation(false); setId(x); }} />
              </OngletsMission>
              <Badges membres={pjs} />
            </section>
          )}

          {etat === 'terminee' && missionTableau && (
            <section>
              <h2>{t(l, 'wdMissionDisparu', { n: missionTableau.nom })}</h2>
              <button type="button" className="btn" onClick={() => reactiverMission(missionTableau.id).catch(() => setMessage(t(l, 'wdActionRefusee')))}>
                {t(l, 'wdReactiverBouton', { n: missionTableau.nom })}
              </button>
            </section>
          )}

          {!enCours && etat !== 'terminee' && <h2>{t(l, 'wdMissionAucun')}</h2>}

          {miroOk && autres.length > 0 && (
            <section>
              <h2>{t(l, sansMission ? 'wdRelier' : 'wdChangerMission')}</h2>
              <div className="actions">
                {autres.map((m) => <button type="button" key={m.id} onClick={() => relier(m)}>{m.nom}</button>)}
              </div>
            </section>
          )}

          {miroOk && (
            <form className="nouveau-pj" onSubmit={(e) => { e.preventDefault(); creerMissionTableau(); }}>
              <h2>{t(l, 'rlNouvelleMission')}</h2>
              <label>{t(l, 'wdNomMission')}<input value={nomMission} maxLength={40} onChange={(e) => setNomMission(e.target.value)} placeholder="Another Bug Hunt" /></label>
              <button className="btn" type="submit">{t(l, 'wdCreerMission')}</button>
              <p className="note">{t(l, 'wdFacultatif')}</p>
            </form>
          )}

          <label className="import note">
            {t(l, 'wdTablePanique')} : {t(l, !table.panique ? 'wdVide' : table.blessures ? 'wdAvecBlessures' : 'wdSansBlessures')} · <span className="lienimport">{t(l, 'wdImporter')}</span>
            <input type="file" accept="application/json,.json" hidden onChange={(e) => { importer(e.target.files?.[0], 'panique'); e.target.value = ''; }} />
          </label>
          <label className="import note">
            {t(l, 'wdTablesLivre')} : {t(l, tablesLivre ? 'wdImportees' : 'wdAbsentes')} · <span className="lienimport">{t(l, 'wdImporter')}</span>
            <input type="file" accept="application/json,.json" hidden onChange={(e) => { importer(e.target.files?.[0], 'livre'); e.target.value = ''; }} />
          </label>
          <label className="import note">
            {t(l, 'wdCatalogue')} : {catalogue ? t(l, 'wdCompteCatalogue', catalogue) : t(l, 'wdAbsent')} · <span className="lienimport">{t(l, 'wdImporter')}</span>
            <input type="file" accept="application/json,.json" hidden onChange={(e) => { importer(e.target.files?.[0], 'equipement'); e.target.value = ''; }} />
          </label>
        </details>
      )}

      {!creation && missionTableau && <Memorial membres={pjs} />}

      {creation && joueur && (
        <Creation catalogue={[...visages.values()]} joueur={joueur} mission={enCours?.id ?? ''}
          onCree={cree} onAnnuler={() => setCreation(false)} />
      )}

      {!creation && peutCreer && liste.length === 0 && (
        <>
          <button className="btn" onClick={() => setCreation(true)} disabled={!visages.size}>{t(l, 'mbNouveauPJ')}</button>
          <p className="note">{t(l, 'wdAussiTelephone')}</p>
        </>
      )}

      {!creation && !warden && etat === 'aucune' && <p className="note">{t(l, 'rlAttenteMission')}</p>}
      {!creation && !warden && etat === 'terminee' && <p className="note">{t(l, 'rlMissionTerminee', { n: missionTableau?.nom ?? '' })}</p>}

      {!creation && pAffiche && (onglet === 'pj' || !enCours) && (
        <>
          <FicheComplete key={pAffiche.id} f={pAffiche} table={table.panique} blessures={table.blessures} jetMort={jetMort} portrait={v?.images[pAffiche.etat]} glisser onModif={changer}
            onSupprimer={aMoi ? () => supprimerPJ(pAffiche.id).then(() => { setId(''); setMessage(t(l, 'wdSupprime', { n: pAffiche.nom })); }) : undefined} />
          <button className="btn discret" onClick={() => poser()}>{t(l, 'wdPoser')}</button>
          <details className="lien-replie">
            <summary className="note">{t(l, 'wdOuvrirTelephone')} · {pAffiche.nom}</summary>
            <div className="lien">
              <QR lien={lien} alt={t(l, 'wdQrFiche', { n: pAffiche.nom })} />
              <input readOnly value={lien} onFocus={(e) => e.currentTarget.select()} />
            </div>
          </details>
        </>
      )}

      {message && <p className="note">{message}</p>}
      <p className="note qui">
        {warden ? t(l, 'rlConnecteWarden') : joueur ? t(l, 'rlConnecteJoueur', { n: joueur.nom }) : ''} ·{' '}
        <button type="button" className="lienimport" onClick={warden ? w.quitter : onChangerBadge}>
          {t(l, warden ? 'rlQuitterWarden' : 'rlChangerBadge')}
        </button>
      </p>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<><Ecran /><Comlink /></>);
