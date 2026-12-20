import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { Fiche } from '../core/fiche';
import { BATTEMENT_MS, manquesCreation, nettoyerNom, normaliserInitiale, visagesLibres, type Reservation } from '../core/mission';
import { libelle, type Visage } from '../core/portraits';
import {
  creerPersonnage, libererVisage, nouvelIdPersonnage, reserverVisage, suivreVisages, type Joueur,
} from '../data/mission';
import { abonnements } from './usePJ';
import { t, useLangue, type CleTexte } from './langue';

/** Champs manquants (texte du cœur, en français) → clé du dictionnaire. */
const MANQUE: Record<string, CleTexte> = {
  'nom du PJ': 'npManqueNom', 'initiale du joueur': 'npManqueInitiale', portrait: 'npManquePortrait', 'mot de sécurité': 'npManqueMot',
};

/**
 * Création d'un PJ (capacité « mission »), commune au téléphone et au Comlink.
 * Le portrait choisi est réservé aussitôt pour tous les joueurs, et libéré dès qu'on annule,
 * qu'on change de portrait ou qu'on ferme la page. Sur le téléphone, le PJ naît libre et embarque ensuite
 * depuis le bandeau ; dans le Comlink, il embarque dans la mission du tableau (mission-et-warden).
 */
/** Champs d'identité, gardés par la création guidée quand on revient en arrière (recette catalogue-equipement). */
export interface Identite { nom: string; titre: string; prenom: string; initiale: string; mot: string }
export const IDENTITE_VIDE: Identite = { nom: '', titre: '', prenom: '', initiale: '', mot: '' };

/**
 * Les téléphones proposent les nom et prénom du joueur dans un champ « Nom » : on coupe la saisie automatique
 * (autocomplete off et un nom de champ qui ne ressemble pas à un état civil).
 */
const sansAuto = (champ: string) => ({ autoComplete: 'off', name: `sas-pj-${champ}`, autoCorrect: 'off', spellCheck: false, 'data-lpignore': 'true', 'data-1p-ignore': 'true' });

export function NouveauPJ({ catalogue, joueur = null, mission = '', extra, recap, identite, onIdentite, onCree, onAnnuler, onRetour }: {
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
  /** Joueur du badge : le PJ lui appartient et reprend ses initiales. Sans badge : PJ prétiré, on demande les initiales. */
  joueur?: Joueur | null;
  /** Mission où le PJ embarque dès sa création ; '' : libre. */
  mission?: string;
  onCree: (persoId: string) => void;
  onAnnuler?: () => void;
}) {
  const l = useLangue();
  const [persoId, setPersoId] = useState('');
  const [id, setId] = useState<Identite>(identite ?? IDENTITE_VIDE);
  const { nom, titre, prenom, mot } = id;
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
    nouvelIdPersonnage().then((id) => { setPersoId(id); reserve.current.persoId = id; }).catch(() => setMessage(t(l, 'npConnexion')));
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
    if (!(await reserverVisage(id, persoId).catch(() => false))) { setMessage(t(l, 'npPris')); return; }
    setVisage(id);
    reserve.current.visage = id;
    if (ancien) libererVisage(ancien, persoId).catch(() => undefined);
  }

  async function creer() {
    // PJ prétiré : « X » jusqu'à ce qu'un joueur le prenne (ses initiales le remplacent alors).
    const initiales = joueur ? joueur.initiales || 'X' : 'X';
    const manques = manquesCreation({ nom, initiale: initiales, visage, motSecurite: mot });
    if (manques.length) { setMessage(t(l, 'npIlManque', { m: manques.map((m) => (MANQUE[m] ? t(l, MANQUE[m]) : m)).join(', ') })); return; }
    setEnCours(true);
    setMessage('');
    try {
      const ok = await creerPersonnage(persoId, {
        nom: nettoyerNom(nom), initiale: normaliserInitiale(initiales), visage, motSecurite: mot.trim(), mission,
        joueur: joueur?.id ?? '',
      }, extra ? { ...extra, titre: titre.trim(), prenom: prenom.trim() } : {});
      if (!ok) { setVisage(''); reserve.current.visage = ''; setMessage(t(l, 'npPrisAutre')); return; }
      reserve.current.cree = true;
      onCree(persoId);
    } catch {
      setMessage(t(l, 'npRefusee'));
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
      <h2>{extra ? `${t(l, 'crEtape', { n: 9 })} · ${t(l, 'crIdentite')}` : t(l, 'npTitre')}</h2>
      {extra && <label>{t(l, 'npTitreGrade')}<input value={titre} maxLength={40} onChange={maj('titre')} placeholder={t(l, 'npExGrade')} {...sansAuto('grade')} /></label>}
      <label>{t(l, 'npNom')}<input value={nom} maxLength={40} onChange={maj('nom')} placeholder="Cpl. Davis" {...sansAuto('indicatif')} /></label>
      {extra && <label>{t(l, 'npPrenom')}<input value={prenom} maxLength={40} onChange={maj('prenom')} placeholder="Ivo" {...sansAuto('appel')} /></label>}
      {!joueur && <p className="note">{t(l, 'rlPretireAide')}</p>}
      <label>{t(l, 'npMot')}<input value={mot} maxLength={40} onChange={maj('mot')} {...sansAuto('mot')} /></label>
      <p className="note">{t(l, 'npMotAide')}</p>

      <h2>PORTRAIT</h2>
      {libres.length === 0 && <p className="note">{t(l, 'npAucunPortrait')}</p>}
      <div className="visages">
        {libres.map((v) => (
          <button type="button" key={v.id} className={v.id === visage ? 'on' : ''} onClick={() => choisir(v.id)}
            aria-pressed={v.id === visage} title={libelle(v)}>
            <img src={v.images.normal} alt={libelle(v)} />
          </button>
        ))}
      </div>

      {recap}
      <button className="btn" type="submit" disabled={enCours || !persoId}>{t(l, enCours ? 'npCreation' : 'npCreer')}</button>
      {onRetour && <button className="btn discret" type="button" onClick={() => { if (visage) libererVisage(visage, persoId).catch(() => undefined); reserve.current.visage = ''; onRetour(); }}>{t(l, 'crRetour')}</button>}
      {onAnnuler && <button className="btn discret" type="button" onClick={annuler}>{t(l, 'crAnnuler')}</button>}
      {message && <p className="refus">{message}</p>}
    </form>
  );
}
