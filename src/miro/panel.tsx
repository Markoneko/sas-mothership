import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import QRCode from 'qrcode';
import { Portrait } from '../ui/Portrait';
import { EtatPortrait } from '../ui/EtatPortrait';
import { FicheComplete } from '../ui/FicheComplete';
import { Bandeau } from '../ui/Bandeau';
import { NouveauPJ } from '../ui/NouveauPJ';
import { abonnements, usePJ } from '../ui/usePJ';
import { validerTable } from '../core/panique';
import { lienBadge, lienTelephone, nettoyerNom, type Equipage } from '../core/equipage';
import { chargerCatalogue, ETAT_LIBELLE, type Visage } from '../core/portraits';
import { firebaseConfigure } from '../data/firebase';
import {
  creerEquipage, lireJoueurParId, majPersonnage, majTablePanique, suivreEquipage, suivreMembres, suivreTablePanique,
  type Joueur, type ModifFiche, type Personnage,
} from '../data/equipage';
import { dansMiro, equipageDuTableau, lierEquipage, poserPion, surSelectionPion } from './pions';
import { suivreTableau } from './synchro';
import '../ui/comlink.css';

/** QR code d'un lien, aux couleurs du thème. */
function QR({ lien, alt }: { lien: string; alt: string }) {
  const [qr, setQr] = useState('');
  useEffect(() => {
    QRCode.toDataURL(lien, { margin: 1, width: 280, color: { dark: '#0b0d0a', light: '#f1e4c4' } }).then(setQr).catch(() => setQr(''));
  }, [lien]);
  return qr ? <img src={qr} alt={alt} /> : null;
}

/** Badges des joueurs de l'équipage, pour les redonner à qui les a perdus (Warden). */
function Badges({ membres }: { membres: Personnage[] }) {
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
      <summary className="note">BADGES DES JOUEURS (Warden)</summary>
      <div className="actions">
        {joueurs.map((x) => <button type="button" key={x.id} className={x.id === vu ? 'on' : ''} onClick={() => setVu(x.id)}>{x.nom}</button>)}
      </div>
      {j && (
        <div className="lien">
          <QR lien={lienBadge(j.id, location.href)} alt={`QR code du badge de ${j.nom}`} />
          <input readOnly value={lienBadge(j.id, location.href)} onFocus={(e) => e.currentTarget.select()} />
        </div>
      )}
    </details>
  );
}

// Comlink : l'équipage du tableau, ses PJ, la fiche du PJ choisi, son pion et son lien téléphone.
function Comlink() {
  const [visages, setVisages] = useState<Map<string, Visage>>(new Map());
  const [equipageId, setEquipageId] = useState<string | null | undefined>(undefined);
  const [equipageTableau, setEquipageTableau] = useState<Equipage | null>(null);
  const [pjs, setPjs] = useState<Personnage[]>([]);
  const [id, setId] = useState('');
  const [creation, setCreation] = useState(false);
  const [nomEquipage, setNomEquipage] = useState('');
  const [table, setTable] = useState<ReturnType<typeof validerTable> | null>(null);
  const [message, setMessage] = useState('');
  const miroOk = dansMiro();
  const fbOk = firebaseConfigure();
  const { p, equipage, membres } = usePJ(id);

  useEffect(() => {
    chargerCatalogue().then((c) => setVisages(new Map(c.visages.map((v) => [v.id, v])))).catch((e: Error) => setMessage(e.message));
    if (miroOk) {
      equipageDuTableau().then(setEquipageId);
      surSelectionPion((m) => { setCreation(false); setId(m.perso); });
    } else setEquipageId(null);
  }, [miroOk]);

  // L'équipage du tableau, ses PJ et sa table de panique.
  useEffect(() => {
    if (!fbOk || !equipageId) return;
    const ab = abonnements();
    suivreEquipage(equipageId, setEquipageTableau).then(ab.garder).catch(() => undefined);
    suivreMembres(equipageId, (ps) => { setPjs(ps); setId((cur) => cur || ps[0]?.id || ''); })
      .then(ab.garder).catch(() => setMessage('Connexion à la base impossible'));
    suivreTablePanique(equipageId, setTable).then(ab.garder).catch(() => undefined);
    if (miroOk) suivreTableau().catch(() => undefined);
    return ab.arreter;
  }, [equipageId, fbOk, miroOk]);

  const tablePanique = table && typeof table !== 'string' ? table : null;
  const v = p ? visages.get(p.visage) : undefined;
  const lien = useMemo(() => (p ? lienTelephone(p.id, location.href) : ''), [p?.id]);
  const disparu = equipageTableau?.statut === 'archive';

  async function creerEquipageTableau() {
    if (!nettoyerNom(nomEquipage)) { setMessage('Il manque le nom de l’équipage'); return; }
    try {
      const nouvel = await creerEquipage(nomEquipage);
      await lierEquipage(nouvel);
      setPjs([]); setId(''); setNomEquipage('');
      setEquipageId(nouvel);
      setMessage('Équipage créé');
    } catch {
      setMessage('Impossible de créer l’équipage');
    }
  }

  const changer = (modif: ModifFiche) => p && majPersonnage(p.id, modif).catch(() => setMessage('Modification refusée'));

  /** Import de la table de panique de l'équipage depuis un fichier JSON (Warden). */
  async function importerTable(fichier: File | undefined) {
    if (!fichier || !equipageTableau) return;
    try {
      const t = validerTable(JSON.parse(await fichier.text()));
      if (typeof t === 'string') { setMessage(`Import refusé : ${t}`); return; }
      await majTablePanique(equipageTableau.id, t);
      setMessage('Table de panique importée');
    } catch {
      setMessage('Import refusé : fichier illisible');
    }
  }

  async function poser() {
    if (!p || !v) return;
    try {
      setMessage((await poserPion(p, v)) === 'cree' ? 'Pion posé' : 'Pion déjà sur le tableau');
    } catch {
      setMessage('Impossible de poser le pion');
    }
  }

  // Le PJ choisi doit être de l'équipage du tableau (sinon, il l'a quitté).
  const pAffiche = p && pjs.some((x) => x.id === p.id) ? p : null;

  return (
    <main className="comlink-panel">
      <Bandeau p={creation ? null : pAffiche} equipage={pAffiche && !creation ? equipage : equipageTableau}
        membres={pAffiche ? membres : pjs} pjs={pjs} titrePJs={`PJ DE ${(equipageTableau?.nom ?? 'l’équipage').toUpperCase()}`}
        warden onChoisirPJ={(x) => { setCreation(false); setId(x); }}
        onNouveauPJ={equipageTableau && !disparu ? () => setCreation(true) : undefined} />
      {!miroOk && <p className="note">Aperçu hors Miro : ouvre le Comlink depuis un tableau.</p>}
      {miroOk && !fbOk && <p className="note">Base de données non configurée.</p>}

      {miroOk && fbOk && equipageId !== undefined && (!equipageId || disparu) && (
        <form className="nouveau-pj" onSubmit={(e) => { e.preventDefault(); creerEquipageTableau(); }}>
          <h2>{disparu ? 'ÉQUIPAGE DISPARU : EN CRÉER UN NOUVEAU ?' : 'CRÉER L’ÉQUIPAGE DU TABLEAU'}</h2>
          <label>Nom de l’équipage<input value={nomEquipage} maxLength={40} onChange={(e) => setNomEquipage(e.target.value)} placeholder="Nostromo" /></label>
          <button className="btn" type="submit">CRÉER L’ÉQUIPAGE</button>
          {disparu && <p className="note">Pour le réactiver plutôt, ouvre le menu du bandeau.</p>}
        </form>
      )}

      {creation && equipageTableau && (
        <NouveauPJ catalogue={[...visages.values()]} equipageParDefaut={equipageTableau.id}
          onCree={(nouveau) => { setCreation(false); setId(nouveau); }} onAnnuler={() => setCreation(false)} />
      )}

      {!creation && equipageTableau && !disparu && pjs.length === 0 && (
        <p className="note">Aucun PJ embarqué : « + NOUVEAU PJ » dans le menu du bandeau, ou les joueurs embarquent depuis leur téléphone.</p>
      )}

      {!creation && pAffiche && (
        <>
          <div className="portrait-zone">
            <Portrait src={v?.images[pAffiche.etat]} alt={`${pAffiche.nom}, ${ETAT_LIBELLE[pAffiche.etat]}`} />
          </div>
          <EtatPortrait etat={pAffiche.etat} stress={pAffiche.stress} stressMin={pAffiche.stressMin} motSecurite={pAffiche.motSecurite} onEtat={(etat) => changer({ etat })} />
          <FicheComplete f={pAffiche} table={tablePanique} onModif={changer} />
          <button className="btn" onClick={poser}>POSER LE PION</button>
          <div className="lien">
            <span className="note">Fiche téléphone de {pAffiche.nom}</span>
            <QR lien={lien} alt={`QR code de la fiche de ${pAffiche.nom}`} />
            <input readOnly value={lien} onFocus={(e) => e.currentTarget.select()} />
          </div>
        </>
      )}

      {!creation && equipageTableau && !disparu && (
        <>
          <label className="import note">
            TABLE DE PANIQUE : {tablePanique ? '20 entrées' : 'vide'} · <span className="lienimport">importer un fichier</span>
            <input type="file" accept="application/json,.json" hidden onChange={(e) => { importerTable(e.target.files?.[0]); e.target.value = ''; }} />
          </label>
          <Badges membres={pjs} />
        </>
      )}
      {message && <p className="note">{message}</p>}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Comlink />);
