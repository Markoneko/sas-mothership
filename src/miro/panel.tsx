import { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import QRCode from 'qrcode';
import { Portrait } from '../ui/Portrait';
import { EtatPortrait } from '../ui/EtatPortrait';
import { FicheComplete } from '../ui/FicheComplete';
import { BarreEquipage } from '../ui/BarreEquipage';
import { NouveauPJ } from '../ui/NouveauPJ';
import { abonnements, usePJ } from '../ui/usePJ';
import { validerTable } from '../core/panique';
import { lienTelephone, type Equipage } from '../core/equipage';
import { chargerCatalogue, ETAT_LIBELLE, type Visage } from '../core/portraits';
import { firebaseConfigure } from '../data/firebase';
import {
  majPersonnage, majTablePanique, suivreEquipage, suivreMembres, trouverParCode, type ModifFiche, type Personnage,
} from '../data/equipage';
import { ajouterEquipageTableau, dansMiro, equipagesDuTableau, poserPion, surSelectionPion } from './pions';
import { suivreTableau } from './synchro';
import '../ui/comlink.css';

// Comlink : les PJ des équipages du tableau, regroupés par équipage ; fiche, pion et lien téléphone du PJ choisi.
function Comlink() {
  const [visages, setVisages] = useState<Map<string, Visage>>(new Map());
  const [ids, setIds] = useState<string[]>([]);
  const [equipages, setEquipages] = useState<Map<string, Equipage>>(new Map());
  const [persos, setPersos] = useState<Map<string, Personnage[]>>(new Map());
  const [id, setId] = useState('');
  const [creation, setCreation] = useState(false);
  const [code, setCode] = useState('');
  const [qr, setQr] = useState('');
  const [message, setMessage] = useState('');
  const miroOk = dansMiro();
  const fbOk = firebaseConfigure();
  const { p, equipage, membres, table } = usePJ(id);

  useEffect(() => {
    chargerCatalogue().then((c) => setVisages(new Map(c.visages.map((v) => [v.id, v])))).catch((e: Error) => setMessage(e.message));
    if (miroOk) {
      equipagesDuTableau().then(setIds);
      surSelectionPion((m) => { setCreation(false); setId(m.perso); });
    }
  }, [miroOk]);

  // Chaque équipage du tableau et ses PJ.
  useEffect(() => {
    if (!fbOk || !ids.length) return;
    const ab = abonnements();
    for (const eq of ids) {
      suivreEquipage(eq, (e) => setEquipages((m) => {
        const n = new Map(m);
        if (e) n.set(eq, e); else n.delete(eq);
        return n;
      })).then(ab.garder).catch(() => undefined);
      suivreMembres(eq, (ps) => {
        setPersos((m) => new Map(m).set(eq, ps));
        setId((cur) => cur || ps[0]?.id || '');
      }).then(ab.garder).catch(() => setMessage('Connexion à la base impossible'));
    }
    if (miroOk) suivreTableau().catch(() => undefined);
    return ab.arreter;
  }, [ids.join(','), fbOk, miroOk]);

  const v = p ? visages.get(p.visage) : undefined;
  const lien = useMemo(() => (p ? lienTelephone(p.id, location.href) : ''), [p?.id]);
  const archive = equipage?.statut === 'archive';
  const listeEquipages = ids.map((x) => equipages.get(x)).filter((e): e is Equipage => !!e);

  useEffect(() => {
    if (!lien) { setQr(''); return; }
    QRCode.toDataURL(lien, { margin: 1, width: 280, color: { dark: '#0b0d0a', light: '#f1e4c4' } }).then(setQr).catch(() => setQr(''));
  }, [lien]);

  async function ajouterAuTableau(equipageId: string) {
    if (!miroOk || !equipageId) return;
    setIds(await ajouterEquipageTableau(equipageId));
  }

  async function ajouterParCode() {
    const e = await trouverParCode(code).catch(() => null);
    if (!e) { setMessage('Équipage introuvable'); return; }
    await ajouterAuTableau(e.id);
    setCode('');
    setMessage(`${e.nom} ajouté au tableau`);
  }

  const changer = (modif: ModifFiche) => p && majPersonnage(p.id, modif).catch(() => setMessage('Modification refusée'));

  /** Import de la table de panique de l'équipage depuis un fichier JSON (Warden). */
  async function importerTable(fichier: File | undefined) {
    if (!fichier || !equipage) return;
    try {
      const t = validerTable(JSON.parse(await fichier.text()));
      if (typeof t === 'string') { setMessage(`Import refusé : ${t}`); return; }
      await majTablePanique(equipage.id, t);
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

  const choixPJ = (
    <div className="ligne choix-pj">
      <select value={p ? p.id : ''} onChange={(e) => { setCreation(false); setId(e.target.value); }} aria-label="PJ">
        {!p && <option value="">— choisir un PJ —</option>}
        {listeEquipages.map((e) => (
          <optgroup key={e.id} label={e.statut === 'archive' ? `${e.nom} (perdu)` : e.nom}>
            {(persos.get(e.id) ?? []).map((x) => <option key={x.id} value={x.id}>{x.nom}</option>)}
          </optgroup>
        ))}
        {p && !p.equipage && <option value={p.id}>{p.nom} (sans équipage)</option>}
      </select>
      <button className="btn" onClick={() => setCreation(true)} disabled={!visages.size}>+ PJ</button>
    </div>
  );

  return (
    <main className="comlink-panel">
      {p && !creation
        ? <BarreEquipage p={p} equipage={equipage} membres={membres} equipagesTableau={listeEquipages} sousTitre="Comlink" onEquipage={ajouterAuTableau} />
        : <header><h1>SAS//</h1><small>Comlink</small></header>}
      {!miroOk && <p className="note">Aperçu hors Miro : ouvre le Comlink depuis un tableau.</p>}
      {miroOk && !fbOk && <p className="note">Base de données non configurée.</p>}
      {miroOk && fbOk && choixPJ}
      {creation && (
        <NouveauPJ
          catalogue={[...visages.values()]}
          equipagesTableau={listeEquipages}
          onCree={(nouveau, eq) => { setCreation(false); setId(nouveau); ajouterAuTableau(eq).catch(() => undefined); }}
          onAnnuler={() => setCreation(false)}
        />
      )}
      {!creation && p && (
        <>
          <div className="portrait-zone">
            <Portrait src={v?.images[p.etat]} alt={`${p.nom}, ${ETAT_LIBELLE[p.etat]}`} />
          </div>
          <fieldset className="lecture" disabled={archive}>
            <EtatPortrait etat={p.etat} stress={p.stress} stressMin={p.stressMin} motSecurite={p.motSecurite} onEtat={(etat) => changer({ etat })} />
            <FicheComplete f={p} table={table} onModif={changer} />
          </fieldset>
          <button className="btn" onClick={poser}>POSER LE PION</button>
          {equipage && !archive ? (
            <label className="import note">
              TABLE DE PANIQUE DE {equipage.nom.toUpperCase()} : {table ? '20 entrées' : 'vide'} · <span className="lienimport">importer un fichier</span>
              <input type="file" accept="application/json,.json" hidden onChange={(e) => { importerTable(e.target.files?.[0]); e.target.value = ''; }} />
            </label>
          ) : !equipage && <p className="note">Sans équipage, pas de table de panique.</p>}
          <div className="lien">
            <span className="note">Fiche téléphone de {p.nom}</span>
            {qr && <img src={qr} alt={`QR code de la fiche de ${p.nom}`} />}
            <input readOnly value={lien} onFocus={(e) => e.currentTarget.select()} />
          </div>
        </>
      )}
      {miroOk && fbOk && !creation && (
        <form className="ligne" onSubmit={(e) => { e.preventDefault(); ajouterParCode(); }}>
          <input className="code" value={code} maxLength={8} onChange={(e) => setCode(e.target.value)} placeholder="CODE" aria-label="Code d’un équipage à ajouter au tableau" />
          <button className="btn" type="submit" disabled={!code.trim()}>AJOUTER L’ÉQUIPAGE AU TABLEAU</button>
        </form>
      )}
      {message && <p className="note">{message}</p>}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Comlink />);
