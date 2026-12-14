import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fiche } from '../core/fiche';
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
/** Champs d'identité, gardés par la création guidée quand on revient en arrière (recette catalogue-equipement). */
export interface Identite { nom: string; titre: string; prenom: string; initiale: string; mot: string }
export const IDENTITE_VIDE: Identite = { nom: '', titre: '', prenom: '', initiale: '', mot: '' };

/**
 * Les téléphones proposent les nom et prénom du joueur dans un champ « Nom » : on coupe la saisie automatique
 * (autocomplete off et un nom de champ qui ne ressemble pas à un état civil).
 */
const sansAuto = (champ: string) => ({ autoComplete: 'off', name: `sas-pj-${champ}`, autoCorrect: 'off', spellCheck: false, 'data-lpignore': 'true', 'data-1p-ignore': 'true' });

export function NouveauPJ({ catalogue, joueur = null, extra, recap, identite, onIdentite, onCree, onAnnuler, onRetour }: {
  catalogue: Visage[];
  /** Création guidée : tout ce que les étapes 1 à 8 ont rempli. Ajoute titre et prénom (étape 9, identité). */
  extra?: Partial<Fiche>;
  /** Récapitulatif affiché avant CRÉER LE PJ. */
  recap?: ReactNode;
  /** Identité déjà saisie (création guidée), et où la garder à chaque frappe. */
  identite?: Identite;
  onIdentite?: (i: Identite) => void;
  /** Retour à l'étape précédente (création guidée). */
  onRetour?: () => void;
  /** Joueur du badge : le PJ lui appartient et reprend ses initiales. Sans badge, on demande les initiales. */
  joueur?: Joueur | null;
  onCree: (persoId: string) => void;
  onAnnuler?: () => void;
}) {
  const [persoId, setPersoId] = useState('');
  const [id, setId] = useState<Identite>(identite ?? IDENTITE_VIDE);
  const { nom, titre, prenom, initiale, mot } = id;
  const maj = (champ: keyof Identite) => (e: { target: { value: string } }) => {
    const n = { ...id, [champ]: e.target.value };
    setId(n);
    onIdentite?.(n);
  };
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
      }, extra ? { ...extra, titre: titre.trim(), prenom: prenom.trim() } : {});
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
      <h2>{extra ? 'ÉTAPE 9 / 9 · IDENTITÉ' : 'NOUVEAU PJ'}</h2>
      {extra && <label>Titre<input value={titre} maxLength={40} onChange={maj('titre')} placeholder="Caporal" {...sansAuto('grade')} /></label>}
      <label>Nom du PJ<input value={nom} maxLength={40} onChange={maj('nom')} placeholder="Cpl. Davis" {...sansAuto('indicatif')} /></label>
      {extra && <label>Prénom du PJ<input value={prenom} maxLength={40} onChange={maj('prenom')} placeholder="Ivo" {...sansAuto('appel')} /></label>}
      {!joueur && <label>Initiales du joueur (les tiennes, pas celles du PJ)<input value={initiale} maxLength={5} onChange={maj('initiale')} placeholder="MP" className="court" {...sansAuto('joueur')} /></label>}
      <label>Mot de sécurité<input value={mot} maxLength={40} onChange={maj('mot')} {...sansAuto('mot')} /></label>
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

      {recap}
      <button className="btn" type="submit" disabled={enCours || !persoId}>{enCours ? 'CRÉATION…' : 'CRÉER LE PJ'}</button>
      {onRetour && <button className="btn discret" type="button" onClick={() => { if (visage) libererVisage(visage, persoId).catch(() => undefined); reserve.current.visage = ''; onRetour(); }}>RETOUR</button>}
      {onAnnuler && <button className="btn discret" type="button" onClick={annuler}>ANNULER</button>}
      {message && <p className="refus">{message}</p>}
    </form>
  );
}
