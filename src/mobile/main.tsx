import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { FicheComplete } from '../ui/FicheComplete';
import { Bandeau } from '../ui/Bandeau';
import { Creation } from '../ui/Creation';
import { abonnements, usePJ } from '../ui/usePJ';
import { lienBadge, nettoyerNom, nomListe, normaliserInitiale } from '../core/equipage';
import { chargerCatalogue, type Visage } from '../core/portraits';
import { firebaseConfigure } from '../data/firebase';
import { creerJoueur, lireJoueurParId, majPersonnage, suivreMesPJ, supprimerPJ, type Joueur, type ModifFiche, type Personnage } from '../data/equipage';
import '../ui/theme.css';
import '../ui/comlink.css';

// Téléphone (capacités « joueur » et « fiche-telephone ») :
//   mobile.html             accueil : créer mon badge, ou un PJ sans badge
//   mobile.html?j=<joueur>  le badge : mes PJ (+ &pj=<perso> pour ouvrir la fiche de l'un d'eux)
//   mobile.html?pj=<perso>  la fiche d'un PJ (lien privé)
const q = new URLSearchParams(location.search);
const joueurId = q.get('j') ?? '';
const persoId = q.get('pj') ?? '';
const nouveau = q.has('nouveau');

/** Dernier badge ouvert sur ce téléphone : simple raccourci, le badge reste le lien. */
const CLE_BADGE = 'sas.badge';
const badgeRetenu = (): string => { try { return localStorage.getItem(CLE_BADGE) ?? ''; } catch { return ''; } };
const retenirBadge = (id: string) => { try { localStorage.setItem(CLE_BADGE, id); } catch { /* navigation privée */ } };

const aller = (params: Record<string, string>) => {
  location.href = `mobile.html?${new URLSearchParams(params).toString()}`;
};
const ouvrirPJ = (id: string) => aller(joueurId ? { j: joueurId, pj: id } : { pj: id });

function SignalPerdu({ texte = 'Ce lien ne mène à aucun personnage.' }: { texte?: string }) {
  return <main className="perdu"><h1>SIGNAL PERDU</h1><p className="note">{texte}</p><a className="note" href="mobile.html">Accueil</a></main>;
}

/**
 * Lien du badge, replié par défaut (recette creation-guidee : pas de QR code sur le téléphone,
 * le lien sert à rouvrir ses PJ ailleurs ; la PWA, n° 54, viendra plus tard).
 */
function CarteBadge({ joueur }: { joueur: Joueur }) {
  const [copie, setCopie] = useState(false);
  const lien = lienBadge(joueur.id, location.href);
  const copier = () => navigator.clipboard?.writeText(lien).then(() => setCopie(true)).catch(() => undefined);
  return (
    <details className="lien badge-replie">
      <summary className="note">MON BADGE · {joueur.nom}</summary>
      <span className="note">Garde ce lien : il ouvre tous tes PJ, sur n’importe quel appareil.</span>
      <input readOnly value={lien} onFocus={(e) => e.currentTarget.select()} />
      <button type="button" className="btn discret" onClick={copier}>{copie ? 'LIEN COPIÉ' : 'COPIER LE LIEN'}</button>
    </details>
  );
}

function Fiche({ visages, joueur, mesPJ }: { visages: Map<string, Visage>; joueur: Joueur | null; mesPJ: Personnage[] }) {
  const { p, equipage, membres, table } = usePJ(persoId);
  const [message, setMessage] = useState('');

  if (p === undefined) return <main className="perdu"><p className="note">Connexion…</p></main>;
  if (p === null) return <SignalPerdu />;
  if (p.supprime) return <SignalPerdu texte="PJ supprimé." />;
  const v = visages.get(p.visage);
  const changer = (modif: ModifFiche) => majPersonnage(p.id, modif).catch(() => setMessage('Modification refusée'));

  return (
    <main className="comlink-panel">
      <Bandeau p={p} equipage={equipage} membres={membres} pjs={joueur ? mesPJ : [p]}
        titrePJs={joueur ? `MES PJ · ${joueur.nom} (${[...joueur.initiales].join('.')}.)` : 'PJ'} joueur={joueur}
        onChoisirPJ={ouvrirPJ} onNouveauPJ={joueur ? () => aller({ j: joueur.id, nouveau: '1' }) : undefined} />
      <FicheComplete f={p} table={table} portrait={v?.images[p.etat]} onModif={changer}
        onSupprimer={() => supprimerPJ(p.id).then(() => aller(joueur ? { j: joueur.id } : {}))} />
      {message && <p className="note">{message}</p>}
    </main>
  );
}

/** Le badge sans PJ ouvert : mes PJ, nouveau PJ, lien du badge. */
function Badge({ catalogue, joueur, mesPJ }: { catalogue: Visage[]; joueur: Joueur; mesPJ: Personnage[] }) {
  const creation = nouveau || mesPJ.length === 0;
  return (
    <main className="comlink-panel">
      <header><h1>SAS//</h1><small>{joueur.nom}</small></header>
      {!creation && (
        <div className="actions">
          <p className="note">MES PJ</p>
          {mesPJ.map((x) => <button type="button" key={x.id} onClick={() => ouvrirPJ(x.id)}>{nomListe(x)}</button>)}
          <button type="button" className="btn" onClick={() => aller({ j: joueur.id, nouveau: '1' })}>+ NOUVEAU PJ</button>
        </div>
      )}
      {creation && (
        <Creation catalogue={catalogue} joueur={joueur} onCree={ouvrirPJ}
          onAnnuler={mesPJ.length ? () => aller({ j: joueur.id }) : undefined} />
      )}
      <CarteBadge joueur={joueur} />
    </main>
  );
}

/** Sans rien dans l'adresse : créer mon badge (recommandé) ou un PJ sans badge. */
function Accueil({ catalogue }: { catalogue: Visage[] }) {
  const [mode, setMode] = useState<'choix' | 'badge' | 'sans'>(nouveau ? 'sans' : 'choix');
  const [nom, setNom] = useState('');
  const [initiales, setInitiales] = useState('');
  const [message, setMessage] = useState('');
  const retenu = badgeRetenu();

  async function creerBadge() {
    if (!nettoyerNom(nom) || !normaliserInitiale(initiales)) { setMessage('Il manque ton nom ou tes initiales'); return; }
    try {
      aller({ j: await creerJoueur(nom, initiales), nouveau: '1' });
    } catch {
      setMessage('Création refusée');
    }
  }

  return (
    <main className="comlink-panel">
      <header><h1>SAS//</h1><small>Accueil</small></header>
      {mode === 'choix' && (
        <div className="actions">
          {retenu && <button type="button" className="btn" onClick={() => aller({ j: retenu })}>REPRENDRE MON BADGE</button>}
          <button type="button" className="btn" onClick={() => setMode('badge')}>CRÉER MON BADGE</button>
          <button type="button" className="btn discret" onClick={() => setMode('sans')}>PJ SANS BADGE</button>
          <p className="note">Le badge est ton lien personnel : il ouvre tous tes PJ, sur n’importe quel appareil. Un PJ sans badge pourra y être rattaché plus tard.</p>
        </div>
      )}
      {mode === 'badge' && (
        <form className="nouveau-pj" onSubmit={(e) => { e.preventDefault(); creerBadge(); }}>
          <h2>MON BADGE</h2>
          <label>Ton nom<input value={nom} maxLength={40} onChange={(e) => setNom(e.target.value)} placeholder="Marko" /></label>
          <label>Tes initiales<input value={initiales} maxLength={5} onChange={(e) => setInitiales(e.target.value)} placeholder="MP" className="court" /></label>
          <button className="btn" type="submit">CRÉER MON BADGE</button>
          <button className="btn discret" type="button" onClick={() => setMode('choix')}>RETOUR</button>
          {message && <p className="refus">{message}</p>}
        </form>
      )}
      {mode === 'sans' && <Creation catalogue={catalogue} onCree={(id) => aller({ pj: id })} onAnnuler={() => setMode('choix')} />}
    </main>
  );
}

function App() {
  const [visages, setVisages] = useState<Map<string, Visage>>(new Map());
  const [joueur, setJoueur] = useState<Joueur | null | undefined>(joueurId ? undefined : null);
  const [mesPJ, setMesPJ] = useState<Personnage[] | undefined>(joueurId ? undefined : []);

  useEffect(() => {
    chargerCatalogue().then((c) => setVisages(new Map(c.visages.map((v) => [v.id, v])))).catch(() => undefined);
    if (!joueurId || !firebaseConfigure()) return;
    lireJoueurParId(joueurId).then((j) => { setJoueur(j); if (j) retenirBadge(j.id); }).catch(() => setJoueur(null));
    const ab = abonnements();
    suivreMesPJ(joueurId, setMesPJ).then(ab.garder).catch(() => setMesPJ([]));
    return ab.arreter;
  }, []);

  if (!firebaseConfigure()) return <main className="perdu"><p className="note">Base de données non configurée.</p></main>;
  if (joueur === undefined || mesPJ === undefined) return <main className="perdu"><p className="note">Connexion…</p></main>;
  if (joueurId && !joueur) return <SignalPerdu texte="Ce badge ne mène à aucun joueur." />;
  if (persoId) return <Fiche visages={visages} joueur={joueur} mesPJ={mesPJ} />;
  if (joueur) return <Badge catalogue={[...visages.values()]} joueur={joueur} mesPJ={mesPJ} />;
  return <Accueil catalogue={[...visages.values()]} />;
}

createRoot(document.getElementById('root')!).render(<App />);
