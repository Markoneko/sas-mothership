import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { FicheComplete } from '../ui/FicheComplete';
import { Bandeau, BoutonLangue } from '../ui/Bandeau';
import { t, useLangue, type CleTexte } from '../ui/langue';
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

function SignalPerdu({ cle = 'mbLienPerdu' }: { cle?: CleTexte }) {
  const l = useLangue();
  return <main className="perdu"><h1>{t(l, 'mbSignalPerdu')}</h1><p className="note">{t(l, cle)}</p><a className="note" href="mobile.html">{t(l, 'mbAccueil')}</a></main>;
}

/** En-tête des écrans sans bandeau, avec le bouton FR / EN. */
function EnTete({ sous }: { sous: string }) {
  return <header className="entete-simple"><h1>SAS//</h1><small>{sous}</small><BoutonLangue /></header>;
}

function Connexion() {
  return <main className="perdu"><p className="note">{t(useLangue(), 'mbConnexion')}</p></main>;
}

/**
 * Lien du badge, replié par défaut (recette creation-guidee : pas de QR code sur le téléphone,
 * le lien sert à rouvrir ses PJ ailleurs ; la PWA, n° 54, viendra plus tard).
 */
function CarteBadge({ joueur }: { joueur: Joueur }) {
  const l = useLangue();
  const [copie, setCopie] = useState(false);
  const lien = lienBadge(joueur.id, location.href);
  const copier = () => navigator.clipboard?.writeText(lien).then(() => setCopie(true)).catch(() => undefined);
  return (
    <details className="lien badge-replie">
      <summary className="note">{t(l, 'mbMonBadge')} · {joueur.nom}</summary>
      <span className="note">{t(l, 'mbGardeLien')}</span>
      <input readOnly value={lien} onFocus={(e) => e.currentTarget.select()} />
      <button type="button" className="btn discret" onClick={copier}>{t(l, copie ? 'mbLienCopie' : 'mbCopierLien')}</button>
    </details>
  );
}

function Fiche({ visages, joueur, mesPJ }: { visages: Map<string, Visage>; joueur: Joueur | null; mesPJ: Personnage[] }) {
  const l = useLangue();
  const { p, equipage, membres, table } = usePJ(persoId);
  const [message, setMessage] = useState('');

  if (p === undefined) return <Connexion />;
  if (p === null) return <SignalPerdu />;
  if (p.supprime) return <SignalPerdu cle="mbPJSupprime" />;
  const v = visages.get(p.visage);
  const changer = (modif: ModifFiche) => majPersonnage(p.id, modif).catch(() => setMessage(t(l, 'mbModifRefusee')));

  return (
    <main className="comlink-panel">
      <Bandeau p={p} equipage={equipage} membres={membres} pjs={joueur ? mesPJ : [p]}
        titrePJs={joueur ? `${t(l, 'mbMesPJ')} · ${joueur.nom} (${[...joueur.initiales].join('.')}.)` : t(l, 'mbPJ')} joueur={joueur}
        onChoisirPJ={ouvrirPJ} onNouveauPJ={joueur ? () => aller({ j: joueur.id, nouveau: '1' }) : undefined} />
      <FicheComplete f={p} table={table} portrait={v?.images[p.etat]} onModif={changer}
        onSupprimer={() => supprimerPJ(p.id).then(() => aller(joueur ? { j: joueur.id } : {}))} />
      {message && <p className="refus alerte-fixe" role="alert" onClick={() => setMessage('')}>{message}</p>}
    </main>
  );
}

/** Le badge sans PJ ouvert : mes PJ, nouveau PJ, lien du badge. */
function Badge({ catalogue, joueur, mesPJ }: { catalogue: Visage[]; joueur: Joueur; mesPJ: Personnage[] }) {
  const l = useLangue();
  const creation = nouveau || mesPJ.length === 0;
  return (
    <main className="comlink-panel">
      <EnTete sous={joueur.nom} />
      {!creation && (
        <div className="actions">
          <p className="note">{t(l, 'mbMesPJ')}</p>
          {mesPJ.map((x) => <button type="button" key={x.id} onClick={() => ouvrirPJ(x.id)}>{nomListe(x)}</button>)}
          <button type="button" className="btn" onClick={() => aller({ j: joueur.id, nouveau: '1' })}>{t(l, 'mbNouveauPJ')}</button>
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
  const l = useLangue();
  const [mode, setMode] = useState<'choix' | 'badge' | 'sans'>(nouveau ? 'sans' : 'choix');
  const [nom, setNom] = useState('');
  const [initiales, setInitiales] = useState('');
  const [message, setMessage] = useState('');
  const retenu = badgeRetenu();

  async function creerBadge() {
    if (!nettoyerNom(nom) || !normaliserInitiale(initiales)) { setMessage(t(l, 'mbManqueNom')); return; }
    try {
      aller({ j: await creerJoueur(nom, initiales), nouveau: '1' });
    } catch {
      setMessage(t(l, 'npRefusee'));
    }
  }

  return (
    <main className="comlink-panel">
      <EnTete sous={t(l, 'mbAccueil')} />
      {mode === 'choix' && (
        <div className="actions">
          {retenu && <button type="button" className="btn" onClick={() => aller({ j: retenu })}>{t(l, 'mbReprendre')}</button>}
          <button type="button" className="btn" onClick={() => setMode('badge')}>{t(l, 'mbCreerBadge')}</button>
          <button type="button" className="btn discret" onClick={() => setMode('sans')}>{t(l, 'mbSansBadge')}</button>
          <p className="note">{t(l, 'mbBadgeAide')}</p>
        </div>
      )}
      {mode === 'badge' && (
        <form className="nouveau-pj" onSubmit={(e) => { e.preventDefault(); creerBadge(); }}>
          <h2>{t(l, 'mbMonBadge')}</h2>
          <label>{t(l, 'mbTonNom')}<input value={nom} maxLength={40} onChange={(e) => setNom(e.target.value)} placeholder="Marko" /></label>
          <label>{t(l, 'mbTesInitiales')}<input value={initiales} maxLength={5} onChange={(e) => setInitiales(e.target.value)} placeholder="MP" className="court" /></label>
          <button className="btn" type="submit">{t(l, 'mbCreerBadge')}</button>
          <button className="btn discret" type="button" onClick={() => setMode('choix')}>{t(l, 'crRetour')}</button>
          {message && <p className="refus">{message}</p>}
        </form>
      )}
      {mode === 'sans' && <Creation catalogue={catalogue} onCree={(id) => aller({ pj: id })} onAnnuler={() => setMode('choix')} />}
    </main>
  );
}

function App() {
  const l = useLangue();
  useEffect(() => { document.title = t(l, 'mbTitrePage'); }, [l]);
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

  if (!firebaseConfigure()) return <main className="perdu"><p className="note">{t(l, 'mbSansBase')}</p></main>;
  if (joueur === undefined || mesPJ === undefined) return <Connexion />;
  if (joueurId && !joueur) return <SignalPerdu cle="mbBadgePerdu" />;
  if (persoId) return <Fiche visages={visages} joueur={joueur} mesPJ={mesPJ} />;
  if (joueur) return <Badge catalogue={[...visages.values()]} joueur={joueur} mesPJ={mesPJ} />;
  return <Accueil catalogue={[...visages.values()]} />;
}

createRoot(document.getElementById('root')!).render(<App />);
