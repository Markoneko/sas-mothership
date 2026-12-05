import { useEffect, useRef, useState } from 'react';
import { BATTEMENT_MS, manquesCreation, nettoyerNom, normaliserInitiale, visagesLibres, type Equipage, type Reservation } from '../core/equipage';
import { libelle, type Visage } from '../core/portraits';
import {
  creerEquipage, creerPersonnage, libererVisage, nouvelIdPersonnage, reserverVisage, suivreVisages, trouverParCode,
} from '../data/equipage';
import { abonnements } from './usePJ';

type Choix = 'creer' | 'rejoindre' | 'sans';

/**
 * Création d'un PJ (capacité « equipage »), commune au téléphone et au Comlink.
 * Le portrait choisi est réservé aussitôt pour tous les joueurs, et libéré dès qu'on annule,
 * qu'on change de portrait ou qu'on ferme la page.
 */
export function NouveauPJ({ catalogue, equipagesTableau = [], onCree, onAnnuler }: {
  catalogue: Visage[];
  /** Dans Miro : les équipages du tableau, proposés en liste. */
  equipagesTableau?: Equipage[];
  onCree: (persoId: string, equipageId: string) => void;
  onAnnuler?: () => void;
}) {
  const [persoId, setPersoId] = useState('');
  const [nom, setNom] = useState('');
  const [initiale, setInitiale] = useState('');
  const [mot, setMot] = useState('');
  const [visage, setVisage] = useState('');
  const [reservations, setReservations] = useState<Map<string, Reservation>>(new Map());
  const [maintenant, setMaintenant] = useState(Date.now());
  const actifs = equipagesTableau.filter((e) => e.statut === 'actif');
  const [choix, setChoix] = useState<Choix>(actifs.length ? 'rejoindre' : 'creer');
  const [nomEquipage, setNomEquipage] = useState('');
  const [code, setCode] = useState('');
  const [equipageListe, setEquipageListe] = useState(actifs[0]?.id ?? '');
  const [message, setMessage] = useState('');
  const [enCours, setEnCours] = useState(false);
  // Le visage réservé et le PJ, lus par les nettoyages (fermeture de page, démontage).
  const reserve = useRef({ visage: '', persoId: '', cree: false });

  useEffect(() => {
    nouvelIdPersonnage().then((id) => { setPersoId(id); reserve.current.persoId = id; }).catch(() => setMessage('Connexion à la base impossible'));
    const ab = abonnements();
    suivreVisages(setReservations).then(ab.garder).catch(() => undefined);
    const horloge = setInterval(() => setMaintenant(Date.now()), 5_000);
    const liberer = () => {
      const r = reserve.current;
      if (r.visage && !r.cree) libererVisage(r.visage, r.persoId).catch(() => undefined);
    };
    window.addEventListener('pagehide', liberer);
    return () => { ab.arreter(); clearInterval(horloge); window.removeEventListener('pagehide', liberer); liberer(); };
  }, []);

  // Tant que la page est ouverte, la réservation est renouvelée (une page fermée brutalement la perd en 1 minute).
  useEffect(() => {
    if (!visage || !persoId) return;
    const t = setInterval(() => reserverVisage(visage, persoId).catch(() => undefined), BATTEMENT_MS);
    return () => clearInterval(t);
  }, [visage, persoId]);

  const libres = visagesLibres(catalogue, reservations, maintenant, persoId);

  async function choisir(id: string) {
    if (!persoId || id === visage) return;
    setMessage('');
    const ancien = visage;
    if (!(await reserverVisage(id, persoId).catch(() => false))) { setMessage('Ce portrait vient d’être pris'); return; }
    setVisage(id);
    reserve.current.visage = id;
    if (ancien) libererVisage(ancien, persoId).catch(() => undefined);
  }

  async function equipageChoisi(): Promise<string | null> {
    if (choix === 'sans') return '';
    if (choix === 'creer') return creerEquipage(nettoyerNom(nomEquipage));
    if (equipageListe && !code.trim()) return equipageListe;
    const e = await trouverParCode(code);
    if (!e) { setMessage('Équipage introuvable'); return null; }
    return e.id;
  }

  async function creer() {
    const manques = manquesCreation({ nom, initiale, visage, motSecurite: mot, ...(choix === 'creer' ? { nomEquipage } : {}) });
    if (manques.length) { setMessage(`Il manque : ${manques.join(', ')}`); return; }
    setEnCours(true);
    setMessage('');
    try {
      const equipage = await equipageChoisi();
      if (equipage === null) return;
      const ok = await creerPersonnage(persoId, {
        nom: nettoyerNom(nom), initiale: normaliserInitiale(initiale), visage, motSecurite: mot.trim(), equipage,
      });
      if (!ok) { setVisage(''); reserve.current.visage = ''; setMessage('Ce portrait vient d’être pris, choisis-en un autre'); return; }
      reserve.current.cree = true;
      onCree(persoId, equipage);
    } catch {
      setMessage('Création refusée');
    } finally {
      setEnCours(false);
    }
  }

  function annuler() {
    if (visage) libererVisage(visage, persoId).catch(() => undefined);
    reserve.current.visage = '';
    setVisage('');
    onAnnuler?.();
  }

  return (
    <form className="nouveau-pj" onSubmit={(e) => { e.preventDefault(); creer(); }}>
      <h2>NOUVEAU PJ</h2>
      <label>Nom du PJ<input value={nom} maxLength={40} onChange={(e) => setNom(e.target.value)} placeholder="Cpl. Davis" /></label>
      <label>Tes initiales<input value={initiale} maxLength={5} onChange={(e) => setInitiale(e.target.value)} placeholder="MP" className="court" /></label>
      <label>Mot de sécurité<input value={mot} maxLength={40} onChange={(e) => setMot(e.target.value)} autoComplete="off" /></label>
      <p className="note">Le mot de sécurité te sortira de la panique. Garde-le pour toi.</p>

      <h2>PORTRAIT</h2>
      {libres.length === 0 && <p className="note">Aucun portrait libre : demande au Warden d’en ajouter.</p>}
      <div className="visages">
        {libres.map((v) => (
          <button type="button" key={v.id} className={v.id === visage ? 'on' : ''} onClick={() => choisir(v.id)}
            aria-pressed={v.id === visage} title={libelle(v)}>
            <img src={v.images.normal} alt={libelle(v)} />
          </button>
        ))}
      </div>

      <h2>ÉQUIPAGE</h2>
      <div className="options">
        {([['creer', 'CRÉER'], ['rejoindre', 'REJOINDRE'], ['sans', 'SANS']] as const).map(([c, t]) => (
          <button type="button" key={c} className={choix === c ? 'on' : ''} onClick={() => setChoix(c)}>{t}</button>
        ))}
      </div>
      {choix === 'creer' && (
        <label>Nom de l’équipage<input value={nomEquipage} maxLength={40} onChange={(e) => setNomEquipage(e.target.value)} placeholder="Nostromo" /></label>
      )}
      {choix === 'rejoindre' && (
        <>
          {actifs.length > 0 && (
            <select value={equipageListe} onChange={(e) => { setEquipageListe(e.target.value); setCode(''); }} aria-label="Équipages du tableau">
              {actifs.map((e) => <option key={e.id} value={e.id}>{e.nom}</option>)}
            </select>
          )}
          <label>{actifs.length ? 'ou code' : 'Code de l’équipage'}
            <input value={code} maxLength={8} onChange={(e) => setCode(e.target.value)} placeholder="KXVTQA" autoCapitalize="characters" className="code" />
          </label>
        </>
      )}
      {choix === 'sans' && <p className="note">Tu pourras rejoindre un équipage plus tard depuis la barre du haut.</p>}

      <button className="btn" type="submit" disabled={enCours || !persoId}>{enCours ? 'CRÉATION…' : 'CRÉER LE PJ'}</button>
      {onAnnuler && <button className="btn discret" type="button" onClick={annuler}>ANNULER</button>}
      {message && <p className="refus">{message}</p>}
    </form>
  );
}
