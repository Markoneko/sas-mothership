import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import QRCode from 'qrcode';
import { DerniersMots, FicheComplete, dateMort } from '../ui/FicheComplete';
import { t, useLangue } from '../ui/langue';
import { Bandeau } from '../ui/Bandeau';
import { Creation } from '../ui/Creation';
import { abonnements, usePJ } from '../ui/usePJ';
import { validerTable } from '../core/panique';
import { validerTablesLivre } from '../core/creation';
import { importerCatalogue, importerTablesLivre, lireCatalogue, lireTablesLivre } from '../data/tables';
import { validerCatalogue } from '../core/equipement';
import { lienBadge, lienTelephone, nettoyerNom, type Equipage } from '../core/equipage';
import { chargerCatalogue, type Visage } from '../core/portraits';
import { firebaseConfigure } from '../data/firebase';
import {
  creerEquipage, lireJoueurParId, majPersonnage, majTablePanique, suivreEquipage, suivreMembres, suivrePersonnage, suivreTablePanique, supprimerPJ,
  type Joueur, type ModifFiche, type Personnage,
} from '../data/equipage';
import { ajouterPJTableau, dansMiro, equipageDuTableau, lierEquipage, pjsDuTableau, poserPion, surSelectionPion } from './pions';
import { suivreTableau } from './synchro';
import '../ui/theme.css';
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

/** IN MEMORIAM : les morts de l'équipage du tableau (proposition derniers-mots, option A). */
function Memorial({ membres }: { membres: Personnage[] }) {
  const l = useLangue();
  const morts = membres.filter((m) => m.mort > 0).sort((a, b) => b.mort - a.mort);
  if (!morts.length) return null;
  return (
    <details className="memorial">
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

// Comlink : les PJ du tableau (ceux de l'équipage du tableau et les PJ libres créés ici), la fiche du PJ choisi, son pion et son lien téléphone.
function Comlink() {
  const [visages, setVisages] = useState<Map<string, Visage>>(new Map());
  const [equipageId, setEquipageId] = useState<string | null | undefined>(undefined);
  const [equipageTableau, setEquipageTableau] = useState<Equipage | null>(null);
  const [pjs, setPjs] = useState<Personnage[]>([]);
  const [idsTableau, setIdsTableau] = useState<string[]>([]);
  const [pjsTableau, setPjsTableau] = useState<Map<string, Personnage>>(new Map());
  const [id, setId] = useState('');
  const [creation, setCreation] = useState(false);
  const [nomEquipage, setNomEquipage] = useState('');
  const [table, setTable] = useState<ReturnType<typeof validerTable> | null>(null);
  const [message, setMessage] = useState('');
  const [tablesLivre, setTablesLivre] = useState<boolean | null>(null);
  const [catalogue, setCatalogue] = useState<string>('');
  const miroOk = dansMiro();
  const fbOk = firebaseConfigure();
  const { p, equipage, membres } = usePJ(id);

  useEffect(() => {
    chargerCatalogue().then((c) => setVisages(new Map(c.visages.map((v) => [v.id, v])))).catch((e: Error) => setMessage(e.message));
    if (miroOk) {
      equipageDuTableau().then(setEquipageId);
      pjsDuTableau().then(setIdsTableau);
      surSelectionPion((m) => { setCreation(false); setId(m.perso); });
    } else setEquipageId(null);
  }, [miroOk]);

  // L'équipage du tableau, ses PJ et sa table de panique.
  useEffect(() => {
    if (!fbOk || !equipageId) return;
    const ab = abonnements();
    suivreEquipage(equipageId, setEquipageTableau).then(ab.garder).catch(() => undefined);
    suivreMembres(equipageId, setPjs)
      .then(ab.garder).catch(() => setMessage('Connexion à la base impossible'));
    suivreTablePanique(equipageId, setTable).then(ab.garder).catch(() => undefined);
    if (miroOk) suivreTableau().catch(() => undefined);
    return ab.arreter;
  }, [equipageId, fbOk, miroOk]);

  // Les PJ gardés par le tableau (libres ou non), suivis un par un.
  useEffect(() => {
    if (!fbOk || !idsTableau.length) return;
    const ab = abonnements();
    for (const x of idsTableau) {
      suivrePersonnage(x, (pj) => setPjsTableau((m) => {
        const n = new Map(m);
        if (pj) n.set(x, pj); else n.delete(x);
        return n;
      }), () => undefined).then(ab.garder).catch(() => undefined);
    }
    if (miroOk) suivreTableau().catch(() => undefined);
    return ab.arreter;
  }, [idsTableau.join(','), fbOk, miroOk]);

  // Liste du Comlink : l'équipage du tableau, puis les autres PJ du tableau.
  const liste = [...pjs, ...[...pjsTableau.values()].filter((x) => !x.supprime && !pjs.some((m) => m.id === x.id)).sort((a, b) => a.nom.localeCompare(b.nom))];
  useEffect(() => { setId((cur) => cur || liste[0]?.id || ''); }, [liste[0]?.id, id]);

  const tablePanique = table && typeof table !== 'string' ? table : null;
  const v = p ? visages.get(p.visage) : undefined;
  const lien = useMemo(() => (p ? lienTelephone(p.id, location.href) : ''), [p?.id]);
  const disparu = equipageTableau?.statut === 'archive';

  async function creerEquipageTableau() {
    if (!nettoyerNom(nomEquipage)) { setMessage('Il manque le nom de l’équipage'); return; }
    try {
      const nouvel = await creerEquipage(nomEquipage);
      await lierEquipage(nouvel);
      setPjs([]); setNomEquipage('');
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

  // Tables du livre : importées une fois pour toute la table, utilisées par la création guidée.
  useEffect(() => {
    if (!fbOk) return;
    lireTablesLivre().then((t) => setTablesLivre(!!t)).catch(() => setTablesLivre(null));
    lireCatalogue().then((c) => setCatalogue(c ? `${c.armes.length} armes, ${c.armures.length} armures, ${c.objets.length} objets` : ''));
  }, [fbOk]);

  /** Catalogue d'équipement du livre : importé une fois pour toute la table (proposition catalogue-equipement). */
  async function importerEquipement(fichier: File | undefined) {
    if (!fichier) return;
    try {
      const c = validerCatalogue(JSON.parse(await fichier.text()));
      if (typeof c === 'string') { setMessage(`Import refusé : ${c}`); return; }
      await importerCatalogue(c);
      const n = `${c.armes.length} armes, ${c.armures.length} armures, ${c.objets.length} objets`;
      setCatalogue(n);
      setMessage(`Catalogue importé : ${n}`);
    } catch {
      setMessage('Import refusé : fichier illisible');
    }
  }

  async function importerLivre(fichier: File | undefined) {
    if (!fichier) return;
    try {
      const t = validerTablesLivre(JSON.parse(await fichier.text()));
      if (typeof t === 'string') { setMessage(`Import refusé : ${t}`); return; }
      await importerTablesLivre(t);
      setTablesLivre(true);
      setMessage('Tables du livre importées');
    } catch {
      setMessage('Import refusé : fichier illisible');
    }
  }

  async function poser(ou?: { x: number; y: number }) {
    if (!p || !v) return;
    try {
      const r = await poserPion(p, v, ou);
      setMessage(r === 'cree' ? 'Pion posé' : ou ? 'Pion déplacé' : 'Pion déjà sur le tableau');
    } catch {
      setMessage('Impossible de poser le pion');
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

  // Le PJ choisi doit être un PJ du tableau.
  const pAffiche = p && liste.some((x) => x.id === p.id) ? p : null;

  async function cree(nouveau: string) {
    setCreation(false);
    setId(nouveau);
    setIdsTableau(await ajouterPJTableau(nouveau).catch(() => idsTableau.concat(nouveau)));
  }

  return (
    <main className="comlink-panel">
      <Bandeau p={creation ? null : pAffiche} equipage={pAffiche && !creation ? equipage : equipageTableau}
        membres={pAffiche ? membres : pjs} pjs={liste} titrePJs="PJ DU TABLEAU"
        warden onChoisirPJ={(x) => { setCreation(false); setId(x); }}
        onNouveauPJ={miroOk && fbOk ? () => setCreation(true) : undefined} />
      {!miroOk && <p className="note">Aperçu hors Miro : ouvre le Comlink depuis un tableau.</p>}
      {miroOk && !fbOk && <p className="note">Base de données non configurée.</p>}

      {creation && (
        <Creation catalogue={[...visages.values()]}
          onCree={cree} onAnnuler={() => setCreation(false)} />
      )}

      {!creation && miroOk && fbOk && liste.length === 0 && (
        <>
          <button className="btn" onClick={() => setCreation(true)} disabled={!visages.size}>+ NOUVEAU PJ</button>
          <p className="note">Les joueurs peuvent aussi créer leur PJ sur leur téléphone et embarquer dans l’équipage du tableau.</p>
        </>
      )}

      {!creation && pAffiche && (
        <>
          <FicheComplete f={pAffiche} table={tablePanique} portrait={v?.images[pAffiche.etat]} glisser onModif={changer}
            onSupprimer={() => supprimerPJ(pAffiche.id).then(() => { setId(''); setMessage(`${pAffiche.nom} supprimé`); })} />
          <button className="btn discret" onClick={() => poser()}>POSER LE PION (ou glisse le portrait sur le tableau)</button>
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
          <Memorial membres={pjs} />
        </>
      )}
      {miroOk && fbOk && !creation && (
        <label className="import note">
          TABLES DU LIVRE (création) : {tablesLivre ? 'importées' : 'absentes'} · <span className="lienimport">importer un fichier</span>
          <input type="file" accept="application/json,.json" hidden onChange={(e) => { importerLivre(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
      )}
      {miroOk && fbOk && !creation && (
        <label className="import note">
          CATALOGUE D’ÉQUIPEMENT : {catalogue || 'absent'} · <span className="lienimport">importer un fichier</span>
          <input type="file" accept="application/json,.json" hidden onChange={(e) => { importerEquipement(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
      )}
      {miroOk && fbOk && equipageId !== undefined && !creation && (!equipageId || disparu) && (
        <form className="nouveau-pj" onSubmit={(e) => { e.preventDefault(); creerEquipageTableau(); }}>
          <h2>{disparu ? `ÉQUIPAGE DU TABLEAU : ${equipageTableau?.nom} A DISPARU` : 'ÉQUIPAGE DU TABLEAU : AUCUN'}</h2>
          <label>Nom de l’équipage<input value={nomEquipage} maxLength={40} onChange={(e) => setNomEquipage(e.target.value)} placeholder="Nostromo" /></label>
          <button className="btn" type="submit">CRÉER L’ÉQUIPAGE (Warden)</button>
          <p className="note">Facultatif : les PJ peuvent rester libres. Un équipage regroupe ceux qui jouent ensemble sur ce tableau.</p>
          {disparu && <p className="note">Pour le réactiver plutôt, ouvre le menu du bandeau.</p>}
        </form>
      )}

      {message && <p className="note">{message}</p>}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Comlink />);
