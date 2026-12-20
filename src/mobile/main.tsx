import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { FicheComplete } from '../ui/FicheComplete';
import { Bandeau, BoutonLangue } from '../ui/Bandeau';
import { t, useLangue, type CleTexte } from '../ui/langue';
import { Creation } from '../ui/Creation';
import { abonnements, usePJ } from '../ui/usePJ';
import { lienBadge, lienTelephone, nomListe, recuperable } from '../core/mission';
import { chargerCatalogue, type Visage } from '../core/portraits';
import { firebaseConfigure } from '../data/firebase';
import { lireJoueurParId, majPersonnage, rattacherPJ, suivreMesPJ, supprimerPJ, type Joueur, type ModifFiche, type Personnage } from '../data/mission';
import { badgeRetenu, retenirBadge, useWarden } from '../ui/roles';
import { FormCreerBadge, FormWarden } from '../ui/Roles';
import { PageWarden } from '../ui/PageWarden';
import '../ui/theme.css';
import '../ui/comlink.css';

// Téléphone (capacités « joueur » et « fiche-telephone ») :
//   mobile.html             accueil : créer mon badge, ou un PJ sans badge
//   mobile.html?j=<joueur>  le badge : mes PJ (+ &pj=<perso> pour ouvrir la fiche de l'un d'eux)
//   mobile.html?pj=<perso>  la fiche d'un PJ (lien privé) ; avec un badge retenu, ouverte dans ce badge
//   mobile.html?w=1         mode Warden (option W de mission-et-warden)
//   &nouveau=1 : créer un PJ ; &pretire=1 : créer un PJ prétiré ; ?prendre=<perso> : créer son badge pour prendre ce prétiré
const q = new URLSearchParams(location.search);
const joueurId = q.get('j') ?? '';
const persoId = q.get('pj') ?? '';
const nouveau = q.has('nouveau');
const pretireDemande = q.has('pretire');
const prendre = q.get('prendre') ?? '';
const modeWarden = q.has('w');

// Le lien d'un PJ ouvert sur un téléphone qui a un badge : on l'ouvre dans ce badge (un prétiré y est pris).
if (persoId && !joueurId && badgeRetenu()) location.replace(`mobile.html?${new URLSearchParams({ j: badgeRetenu(), pj: persoId })}`);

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
  const { p, mission, membres, table } = usePJ(persoId);
  const [message, setMessage] = useState('');

  // PJ prétiré ouvert avec un badge : il revient à ce joueur (proposition mission-et-warden).
  useEffect(() => {
    if (p && joueur && recuperable(p, joueur.id)) rattacherPJ(p.id, joueur.id).catch(() => undefined);
  }, [p?.id, p?.joueur, joueur?.id]);

  if (p === undefined) return <Connexion />;
  if (p === null) return <SignalPerdu />;
  if (p.supprime) return <SignalPerdu cle="mbPJSupprime" />;
  const v = visages.get(p.visage);
  const changer = (modif: ModifFiche) => majPersonnage(p.id, modif).catch(() => setMessage(t(l, 'mbModifRefusee')));

  return (
    <main className="comlink-panel">
      <Bandeau p={p} mission={mission} membres={membres} pjs={joueur ? mesPJ : [p]}
        titrePJs={joueur ? `${t(l, 'mbMesPJ')} · ${joueur.nom} (${[...joueur.initiales].join('.')}.)` : t(l, 'mbPJ')} joueur={joueur}
        onChoisirPJ={ouvrirPJ} onNouveauPJ={() => aller(joueur ? { j: joueur.id, nouveau: '1' } : {})}
        onPretire={joueur ? () => aller({ j: joueur.id, pretire: '1' }) : undefined} />
      {!joueur && !p.joueur && (
        <div className="actions">
          <p className="note">{t(l, 'rlPrendreBadge')}</p>
          <button type="button" className="btn" onClick={() => aller({ prendre: p.id })}>{t(l, 'mbCreerBadge')}</button>
        </div>
      )}
      <FicheComplete f={p} table={table} portrait={v?.images[p.etat]} onModif={changer}
        onSupprimer={() => supprimerPJ(p.id).then(() => aller(joueur ? { j: joueur.id } : {}))} />
      {message && <p className="refus alerte-fixe" role="alert" onClick={() => setMessage('')}>{message}</p>}
    </main>
  );
}

/** Le badge sans PJ ouvert : mes PJ, nouveau PJ, PJ prétiré, lien du badge. */
function Badge({ catalogue, joueur, mesPJ }: { catalogue: Visage[]; joueur: Joueur; mesPJ: Personnage[] }) {
  const l = useLangue();
  const [pretireCree, setPretireCree] = useState('');
  const creation = nouveau || (mesPJ.length === 0 && !pretireDemande);
  return (
    <main className="comlink-panel">
      <EnTete sous={joueur.nom} />
      {!creation && !pretireDemande && (
        <div className="actions">
          <p className="note">{t(l, 'mbMesPJ')}</p>
          {mesPJ.map((x) => <button type="button" key={x.id} onClick={() => ouvrirPJ(x.id)}>{nomListe(x)}</button>)}
          <button type="button" className="btn" onClick={() => aller({ j: joueur.id, nouveau: '1' })}>{t(l, 'mbNouveauPJ')}</button>
          <button type="button" className="btn discret" onClick={() => aller({ j: joueur.id, pretire: '1' })}>{t(l, 'rlPretire')}</button>
        </div>
      )}
      {creation && (
        <Creation catalogue={catalogue} joueur={joueur} onCree={ouvrirPJ}
          onAnnuler={mesPJ.length ? () => aller({ j: joueur.id }) : undefined} />
      )}
      {pretireDemande && !pretireCree && (
        <Creation catalogue={catalogue} onCree={setPretireCree} onAnnuler={() => aller({ j: joueur.id })} />
      )}
      {pretireCree && (
        <div className="lien">
          <span className="note">{t(l, 'rlPretireLien')}</span>
          <input readOnly value={lienTelephone(pretireCree, location.href)} onFocus={(e) => e.currentTarget.select()} />
          <button type="button" className="btn discret" onClick={() => aller({ j: joueur.id })}>{t(l, 'crRetour')}</button>
        </div>
      )}
      <CarteBadge joueur={joueur} />
      <a className="note" href="mobile.html?w=1">{t(l, 'rlModeWarden')}</a>
    </main>
  );
}

/** Sans rien dans l'adresse : reprendre ou créer mon badge, ou le mode Warden. Tout PJ a un joueur (mission-et-warden). */
function Accueil() {
  const l = useLangue();
  const [mode, setMode] = useState<'choix' | 'badge'>(prendre ? 'badge' : 'choix');
  const retenu = badgeRetenu();
  return (
    <main className="comlink-panel">
      <EnTete sous={t(l, 'mbAccueil')} />
      {mode === 'choix' && (
        <div className="actions">
          {retenu && <button type="button" className="btn" onClick={() => aller({ j: retenu })}>{t(l, 'mbReprendre')}</button>}
          <button type="button" className="btn" onClick={() => setMode('badge')}>{t(l, 'mbCreerBadge')}</button>
          <button type="button" className="btn discret" onClick={() => aller({ w: '1' })}>{t(l, 'rlJeSuisWarden')}</button>
          <p className="note">{t(l, 'mbBadgeAide')}</p>
        </div>
      )}
      {mode === 'badge' && (
        <FormCreerBadge onCree={(id) => { retenirBadge(id); aller(prendre ? { j: id, pj: prendre } : { j: id, nouveau: '1' }); }}
          onRetour={() => setMode('choix')} />
      )}
    </main>
  );
}

/** Mode Warden sur le téléphone ou la tablette (option W). */
function Warden() {
  const l = useLangue();
  const w = useWarden();
  return (
    <main className="comlink-panel">
      <EnTete sous={t(l, 'rlModeWarden')} />
      {w.warden ? <PageWarden /> : <FormWarden w={w} onRetour={() => aller({})} />}
      {w.warden && <button type="button" className="btn discret" onClick={w.quitter}>{t(l, 'rlQuitterWarden')}</button>}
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
  if (modeWarden) return <Warden />;
  if (persoId) return <Fiche visages={visages} joueur={joueur} mesPJ={mesPJ} />;
  if (joueur) return <Badge catalogue={[...visages.values()]} joueur={joueur} mesPJ={mesPJ} />;
  return <Accueil />;
}

createRoot(document.getElementById('root')!).render(<App />);
