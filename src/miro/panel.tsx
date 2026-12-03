import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import QRCode from 'qrcode';
import { Portrait } from '../ui/Portrait';
import { EtatPortrait } from '../ui/EtatPortrait';
import type { TablePanique } from '../core/panique';
import { FicheComplete } from '../ui/FicheComplete';
import { chargerCatalogue, ETAT_LIBELLE, visagesManquants, type Visage } from '../core/portraits';
import { firebaseConfigure } from '../data/firebase';
import { ajouterPersonnages, creerPartieTest, lienTelephone, majPersonnage, majTablePanique, suivrePartie, suivreTablePanique, type ModifFiche, type Personnage } from '../data/partie';
import { validerTable } from '../core/panique';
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
  const [table, setTable] = useState<TablePanique | null>(null);
  const [persosCharges, setPersosCharges] = useState(false);
  const partieCompletee = useRef<string | null>(null);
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
      setPersosCharges(true);
      setId((cur) => cur || ps[0]?.id || '');
    }).then((u) => { stop = u; }).catch(() => setMessage('Connexion à la base impossible'));
    let stopTable: (() => void) | undefined;
    suivreTablePanique(partie, setTable).then((u) => { stopTable = u; }).catch(() => undefined);
    if (miroOk) suivreTableau().catch(() => undefined);
    return () => { stop?.(); stopTable?.(); };
  }, [partie, fbOk, miroOk]);

  // À l'ouverture : un personnage de test pour chaque visage ajouté au catalogue depuis la création de la partie.
  useEffect(() => {
    if (!partie || !persosCharges || !visages.size || partieCompletee.current === partie) return;
    partieCompletee.current = partie;
    const manquants = visagesManquants([...visages.values()], persos);
    if (!manquants.length) return;
    ajouterPersonnages(partie, manquants)
      .then(() => setMessage(`${manquants.length} visage${manquants.length > 1 ? 's' : ''} ajouté${manquants.length > 1 ? 's' : ''} à la partie`))
      .catch(() => setMessage('Impossible d’ajouter les nouveaux visages'));
  }, [partie, persosCharges, visages, persos]);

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

  /** Import de la table de panique depuis un fichier JSON (Warden). */
  async function importerTable(fichier: File | undefined) {
    if (!fichier || !partie) return;
    try {
      const t = validerTable(JSON.parse(await fichier.text()));
      if (typeof t === 'string') { setMessage(`Import refusé : ${t}`); return; }
      await majTablePanique(partie, t);
      setMessage('Table de panique importée');
    } catch {
      setMessage('Import refusé : fichier illisible');
    }
  }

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
          <EtatPortrait
            etat={p.etat}
            stress={p.stress}
            stressMin={p.stressMin}
            motSecurite={p.motSecurite}
            onEtat={(etat) => changer({ etat })}
          />
          <FicheComplete f={p} table={table} onModif={changer} />
          <button className="btn" onClick={poser}>POSER LE PION</button>
          <label className="import note">
            TABLE DE PANIQUE : {table ? '20 entrées' : 'vide'} · <span className="lienimport">importer un fichier</span>
            <input type="file" accept="application/json,.json" hidden onChange={(e) => { importerTable(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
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
