import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Portrait } from '../ui/Portrait';
import { chargerCatalogue, ETATS, ETAT_LIBELLE, libelle, type Etat, type Visage } from '../core/portraits';
import { dansMiro, majPion, poserPion, surSelectionPion } from './pions';
import '../ui/comlink.css';

// Comlink : portrait du PJ, choix de l'état, pion sur le tableau (capacités « comlink » et « pions »).
function Comlink() {
  const [visages, setVisages] = useState<Visage[]>([]);
  const [id, setId] = useState<string>('');
  const [etats, setEtats] = useState<Record<string, Etat>>({});
  const [message, setMessage] = useState<string>('');
  const miroOk = dansMiro();

  useEffect(() => {
    chargerCatalogue()
      .then((c) => { setVisages(c.visages); setId(c.visages[0]?.id ?? ''); })
      .catch((e: Error) => setMessage(e.message));
    if (miroOk) {
      surSelectionPion((m) => {
        setId(m.visage);
        setEtats((s) => ({ ...s, [m.visage]: m.etat }));
      });
    }
  }, [miroOk]);

  const v = visages.find((x) => x.id === id);
  const etat: Etat = etats[id] ?? 'normal';

  async function changerEtat(e: Etat) {
    if (!v) return;
    setEtats((s) => ({ ...s, [v.id]: e }));
    if (miroOk) {
      try { await majPion(v, e); } catch { setMessage('Pion non mis à jour'); }
    }
  }

  async function poser() {
    if (!v) return;
    try {
      const r = await poserPion(v, etat);
      setMessage(r === 'cree' ? 'Pion posé' : 'Pion déjà sur le tableau');
    } catch {
      setMessage('Impossible de poser le pion');
    }
  }

  return (
    <main className="comlink-panel">
      <header>
        <h1>SAS//</h1>
        <small>Comlink</small>
      </header>
      <select value={id} onChange={(e) => setId(e.target.value)}>
        {visages.map((x) => <option key={x.id} value={x.id}>{libelle(x)}</option>)}
      </select>
      <div className="portrait-zone">
        <Portrait src={v?.images[etat]} alt={v ? `${libelle(v)}, ${ETAT_LIBELLE[etat]}` : 'Portrait'} />
      </div>
      <div className="etats">
        {ETATS.map((e) => (
          <button key={e} className={e === etat ? 'on' + (e === 'panique' ? ' rouge' : '') : ''} onClick={() => changerEtat(e)}>
            {ETAT_LIBELLE[e].toUpperCase()}
          </button>
        ))}
      </div>
      <button className="btn" onClick={poser} disabled={!miroOk || !v}>POSER LE PION</button>
      {!miroOk && <p className="note">Aperçu hors Miro : le pion n'est disponible que dans un tableau.</p>}
      {message && <p className="note">{message}</p>}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Comlink />);
