import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import QRCode from 'qrcode';
import { Portrait } from '../ui/Portrait';
import { EtatStress } from '../ui/EtatStress';
import { FicheComplete } from '../ui/FicheComplete';
import { stressBorne } from '../core/fiche';
import { chargerCatalogue, ETAT_LIBELLE, type Visage } from '../core/portraits';
import { firebaseConfigure } from '../data/firebase';
import { creerPartieTest, lienTelephone, majPersonnage, suivrePartie, type ModifFiche, type Personnage } from '../data/partie';
import { dansMiro, lierPartie, partieDuTableau, poserPion, surSelectionPion } from './pions';
import { suivreTableau } from './synchro';
import '../ui/comlink.css';

// Comlink : personnages de la partie liée au tableau, portrait, état, stress, pion et lien téléphone.
function Comlink() {
  const [visages, setVisages] = useState<Map<string, Visage>>(new Map());
  const [partie, setPartie] = useState<string | null>(null);
  const [persos, setPersos] = useState<Personnage[]>([]);
  const [id, setId] = useState('');
  const [qr, setQr] = useState('');
  const [message, setMessage] = useState('');
  const miroOk = dansMiro();
  const fbOk = firebaseConfigure();

  useEffect(() => {
    chargerCatalogue().then((c) => setVisages(new Map(c.visages.map((v) => [v.id, v])))).catch((e: Error) => setMessage(e.message));
    if (miroOk) {
      partieDuTableau().then(setPartie);
      surSelectionPion((m) => setId(m.perso));
    }
  }, [miroOk]);

  useEffect(() => {
    if (!partie || !fbOk) return;
    let stop: (() => void) | undefined;
    suivrePartie(partie, (ps) => {
      setPersos(ps);
      setId((cur) => cur || ps[0]?.id || '');
    }).then((u) => { stop = u; }).catch(() => setMessage('Connexion à la base impossible'));
    if (miroOk) suivreTableau().catch(() => undefined);
    return () => stop?.();
  }, [partie, fbOk, miroOk]);

  const p = persos.find((x) => x.id === id);
  const v = p ? visages.get(p.visage) : undefined;
  const lien = useMemo(() => (partie && p ? lienTelephone(partie, p.id) : ''), [partie, p?.id]);

  useEffect(() => {
    if (!lien) { setQr(''); return; }
    QRCode.toDataURL(lien, { margin: 1, width: 280, color: { dark: '#0b0d0a', light: '#f1e4c4' } }).then(setQr).catch(() => setQr(''));
  }, [lien]);

  async function creerPartie() {
    try {
      setMessage('Création de la partie…');
      const nouvelle = await creerPartieTest([...visages.values()]);
      await lierPartie(nouvelle);
      setPartie(nouvelle);
      setMessage('Partie de test créée');
    } catch {
      setMessage('Impossible de créer la partie');
    }
  }

  const changer = (modif: ModifFiche) =>
    partie && p && majPersonnage(partie, p.id, modif).catch(() => setMessage('Modification refusée'));

  async function poser() {
    if (!partie || !p || !v) return;
    try {
      setMessage((await poserPion(partie, p, v)) === 'cree' ? 'Pion posé' : 'Pion déjà sur le tableau');
    } catch {
      setMessage('Impossible de poser le pion');
    }
  }

  return (
    <main className="comlink-panel">
      <header><h1>SAS//</h1><small>Comlink</small></header>
      {!miroOk && <p className="note">Aperçu hors Miro : ouvre le Comlink depuis un tableau.</p>}
      {miroOk && !fbOk && <p className="note">Base de données non configurée.</p>}
      {miroOk && fbOk && !partie && (
        <button className="btn" onClick={creerPartie} disabled={!visages.size}>CRÉER UNE PARTIE DE TEST</button>
      )}
      {p && (
        <>
          <select value={id} onChange={(e) => setId(e.target.value)}>
            {persos.map((x) => <option key={x.id} value={x.id}>{x.nom}</option>)}
          </select>
          <div className="portrait-zone">
            <Portrait src={v?.images[p.etat]} alt={`${p.nom}, ${ETAT_LIBELLE[p.etat]}`} />
          </div>
          <EtatStress
            etat={p.etat}
            stress={p.stress}
            onEtat={(etat) => changer({ etat })}
            onStress={(d) => changer({ stress: stressBorne(p.stress, d) })}
          />
          <FicheComplete f={p} onModif={changer} />
          <button className="btn" onClick={poser}>POSER LE PION</button>
          <div className="lien">
            <span className="note">Fiche téléphone de {p.nom}</span>
            {qr && <img src={qr} alt={`QR code de la fiche de ${p.nom}`} />}
            <input readOnly value={lien} onFocus={(e) => e.currentTarget.select()} />
          </div>
        </>
      )}
      {message && <p className="note">{message}</p>}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Comlink />);
