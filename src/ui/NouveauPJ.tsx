import { useEffect, useRef, useState } from 'react';
import { BATTEMENT_MS, manquesCreation, nettoyerNom, normaliserInitiale, visagesLibres, type Reservation } from '../core/equipage';
import { libelle, type Visage } from '../core/portraits';
import {
  creerPersonnage, libererVisage, nouvelIdPersonnage, reserverVisage, suivreVisages, type Joueur,
} from '../data/equipage';
import { abonnements } from './usePJ';

/**
 * Création d'un PJ (capacité « equipage »), commune au téléphone et au Comlink.
 * Le portrait choisi est réservé aussitôt pour tous les joueurs, et libéré dès qu'on annule,
 * qu'on change de portrait ou qu'on ferme la page. Le PJ naît toujours libre : il embarque ensuite
 * depuis le bandeau (décision de Marko, recette du 7 déc. 2026).
 */
export function NouveauPJ({ catalogue, joueur = null, onCree, onAnnuler }: {
  catalogue: Visage[];
  /** Joueur du badge : le PJ lui appartient et reprend ses initiales. Sans badge, on demande les initiales. */
  joueur?: Joueur | null;
  onCree: (persoId: string) => void;
  onAnnuler?: () => void;
}) {
  const [persoId, setPersoId] = useState('');
  const [nom, setNom] = useState('');
  const [initiale, setInitiale] = useState('');
  const [mot, setMot] = useState('');
  const [visage, setVisage] = useState('');
  const [reservations, setReservations] = useState<Map<string, Reservation>>(new Map());
  const [maintenant, setMaintenant] = useState(Date.now());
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

  async function creer() {
    const initiales = joueur ? joueur.initiales || 'X' : initiale;
    const manques = manquesCreation({ nom, initiale: initiales, visage, motSecurite: mot });
    if (manques.length) { setMessage(`Il manque : ${manques.join(', ')}`); return; }
    setEnCours(true);
    setMessage('');
    try {
      const ok = await creerPersonnage(persoId, {
        nom: nettoyerNom(nom), initiale: normaliserInitiale(initiales), visage, motSecurite: mot.trim(), equipage: '',
        joueur: joueur?.id ?? '',
      });
      if (!ok) { setVisage(''); reserve.current.visage = ''; setMessage('Ce portrait vient d’être pris, choisis-en un autre'); return; }
      reserve.current.cree = true;
      onCree(persoId);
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
      {!joueur && <label>Tes initiales<input value={initiale} maxLength={5} onChange={(e) => setInitiale(e.target.value)} placeholder="MP" className="court" /></label>}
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


      <button className="btn" type="submit" disabled={enCours || !persoId}>{enCours ? 'CRÉATION…' : 'CRÉER LE PJ'}</button>
      {onAnnuler && <button className="btn discret" type="button" onClick={annuler}>ANNULER</button>}
      {message && <p className="refus">{message}</p>}
    </form>
  );
}
