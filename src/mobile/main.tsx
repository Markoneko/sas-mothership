import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Portrait } from '../ui/Portrait';
import { EtatStress } from '../ui/EtatStress';
import { FicheComplete } from '../ui/FicheComplete';
import { stressBorne } from '../core/fiche';
import { chargerCatalogue, ETAT_LIBELLE, type Visage } from '../core/portraits';
import { firebaseConfigure } from '../data/firebase';
import { majPersonnage, type ModifFiche, suivrePersonnage, type Personnage } from '../data/partie';
import '../ui/comlink.css';

// Fiche téléphone (capacité « fiche-telephone ») : ouverte par le lien privé ?p=<partie>&pj=<perso>.
const q = new URLSearchParams(location.search);
const partie = q.get('p') ?? '';
const persoId = q.get('pj') ?? '';

function SignalPerdu() {
  return <main className="perdu"><h1>SIGNAL PERDU</h1><p className="note">Ce lien ne mène à aucun personnage.</p></main>;
}

function Fiche() {
  const [p, setP] = useState<Personnage | null | undefined>(undefined);
  const [visages, setVisages] = useState<Map<string, Visage>>(new Map());
  const [message, setMessage] = useState('');

  useEffect(() => {
    chargerCatalogue().then((c) => setVisages(new Map(c.visages.map((v) => [v.id, v])))).catch(() => undefined);
    if (!partie || !persoId) { setP(null); return; }
    let stop: (() => void) | undefined;
    suivrePersonnage(partie, persoId, setP, () => setP(null))
      .then((u) => { stop = u; })
      .catch(() => setP(null));
    return () => stop?.();
  }, []);

  if (!firebaseConfigure()) return <main className="perdu"><p className="note">Base de données non configurée.</p></main>;
  if (p === undefined) return <main className="perdu"><p className="note">Connexion…</p></main>;
  if (p === null) return <SignalPerdu />;
  const v = visages.get(p.visage);
  const changer = (modif: ModifFiche) =>
    majPersonnage(partie, p.id, modif).catch(() => setMessage('Modification refusée'));

  return (
    <main className="comlink-panel">
      <header><h1>SAS//</h1><small>{p.nom}</small></header>
      <div className="portrait-zone"><Portrait src={v?.images[p.etat]} alt={`${p.nom}, ${ETAT_LIBELLE[p.etat]}`} /></div>
      <EtatStress
        etat={p.etat}
        stress={p.stress}
        onEtat={(etat) => changer({ etat })}
        onStress={(d) => changer({ stress: stressBorne(p.stress, d) })}
      />
      <FicheComplete f={p} onModif={changer} />
      {message && <p className="note">{message}</p>}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Fiche />);
