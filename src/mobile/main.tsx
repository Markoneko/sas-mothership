import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Portrait } from '../ui/Portrait';
import { EtatPortrait } from '../ui/EtatPortrait';
import { FicheComplete } from '../ui/FicheComplete';
import { BarreEquipage } from '../ui/BarreEquipage';
import { NouveauPJ } from '../ui/NouveauPJ';
import { ChoixPJ } from '../ui/ChoixPJ';
import { usePJ } from '../ui/usePJ';
import { chargerCatalogue, ETAT_LIBELLE, type Visage } from '../core/portraits';
import { firebaseConfigure } from '../data/firebase';
import { majPersonnage, type ModifFiche } from '../data/equipage';
import '../ui/comlink.css';

// Fiche téléphone : `mobile.html?pj=<perso>` ouvre la fiche (lien privé) ; sans `pj`, création d'un PJ.

/** PJ créés sur ce téléphone, pour les retrouver (simple confort : rien d'important n'est gardé ici). */
type MonPJ = { id: string; nom: string };
const CLE_MES_PJ = 'sas.mesPJ';
function mesPJ(): MonPJ[] {
  try { return JSON.parse(localStorage.getItem(CLE_MES_PJ) ?? '[]'); } catch { return []; }
}
function retenirPJ(pj: MonPJ) {
  try { localStorage.setItem(CLE_MES_PJ, JSON.stringify([pj, ...mesPJ().filter((x) => x.id !== pj.id)].slice(0, 10))); } catch { /* navigation privée */ }
}

const ouvrirPJ = (id: string) => { location.href = `mobile.html?pj=${encodeURIComponent(id)}`; };
const nouveauPJ = () => { location.href = 'mobile.html?nouveau=1'; };

/** Même navigation que dans Miro : liste des PJ (ceux créés sur ce téléphone) et « + PJ ». */
const NavPJ = ({ choisi }: { choisi: string }) => (
  <ChoixPJ groupes={[{ pjs: mesPJ() }]} choisi={choisi} onChoisir={ouvrirPJ} onNouveau={nouveauPJ} />
);

function SignalPerdu() {
  return <main className="perdu"><h1>SIGNAL PERDU</h1><p className="note">Ce lien ne mène à aucun personnage.</p><a className="note" href="mobile.html">Créer un PJ</a></main>;
}

function Fiche({ persoId, visages }: { persoId: string; visages: Map<string, Visage> }) {
  const { p, equipage, membres, table } = usePJ(persoId);
  const [message, setMessage] = useState('');

  useEffect(() => { if (p) retenirPJ({ id: p.id, nom: p.nom }); }, [p?.id, p?.nom]);

  if (p === undefined) return <main className="perdu"><p className="note">Connexion…</p></main>;
  if (p === null) return <SignalPerdu />;
  const v = visages.get(p.visage);
  const archive = equipage?.statut === 'archive';
  const changer = (modif: ModifFiche) => majPersonnage(p.id, modif).catch(() => setMessage('Modification refusée'));

  return (
    <main className="comlink-panel">
      <BarreEquipage p={p} equipage={equipage} membres={membres} sousTitre={p.nom} />
      <NavPJ choisi={p.id} />
      <div className="portrait-zone"><Portrait src={v?.images[p.etat]} alt={`${p.nom}, ${ETAT_LIBELLE[p.etat]}`} /></div>
      <fieldset className="lecture" disabled={archive}>
        <EtatPortrait etat={p.etat} stress={p.stress} stressMin={p.stressMin} motSecurite={p.motSecurite} onEtat={(etat) => changer({ etat })} />
        <FicheComplete f={p} table={table} onModif={changer} />
      </fieldset>
      {message && <p className="note">{message}</p>}
    </main>
  );
}

/** Sans PJ dans l'adresse : création (ou choix d'un PJ déjà créé sur ce téléphone). */
function Accueil({ catalogue }: { catalogue: Visage[] }) {
  const deja = mesPJ();
  const creation = deja.length === 0 || new URLSearchParams(location.search).has('nouveau');
  return (
    <main className="comlink-panel">
      <header><h1>SAS//</h1><small>— sans équipage</small></header>
      {deja.length > 0 && <NavPJ choisi="" />}
      {creation && <NouveauPJ catalogue={catalogue} onCree={ouvrirPJ} onAnnuler={deja.length ? () => ouvrirPJ(deja[0].id) : undefined} />}
    </main>
  );
}

function App() {
  const [visages, setVisages] = useState<Map<string, Visage>>(new Map());
  const persoId = new URLSearchParams(location.search).get('pj') ?? '';

  useEffect(() => {
    chargerCatalogue().then((c) => setVisages(new Map(c.visages.map((v) => [v.id, v])))).catch(() => undefined);
  }, []);

  if (!firebaseConfigure()) return <main className="perdu"><p className="note">Base de données non configurée.</p></main>;
  return persoId ? <Fiche persoId={persoId} visages={visages} /> : <Accueil catalogue={[...visages.values()]} />;
}

createRoot(document.getElementById('root')!).render(<App />);
