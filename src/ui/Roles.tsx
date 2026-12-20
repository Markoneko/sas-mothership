import { useState } from 'react';
import { MOT_WARDEN_MIN, idBadgeDepuisLien, nettoyerNom, normaliserInitiale } from '../core/mission';
import { creerJoueur, lireJoueurParId, type Joueur } from '../data/mission';
import { t, useLangue } from './langue';
import type { useWarden } from './roles';

/** Entrer en mode Warden : le mot de passe, ou le choisir s'il n'existe pas encore (une seule fois). */
export function FormWarden({ w, onRetour }: { w: ReturnType<typeof useWarden>; onRetour?: () => void }) {
  const l = useLangue();
  const [mot, setMot] = useState('');
  const [mot2, setMot2] = useState('');
  const [message, setMessage] = useState('');
  const choix = w.config === null;

  async function valider() {
    if (choix && mot !== mot2) { setMessage(t(l, 'rlMotsDifferents')); return; }
    const r = choix ? await w.choisir(mot) : await w.entrer(mot);
    if (r === 'court') setMessage(t(l, 'rlMotCourt', { n: MOT_WARDEN_MIN }));
    else if (r === 'refuse') setMessage(t(l, 'rlMotRefuse'));
    else if (r === 'erreur') setMessage(t(l, 'npRefusee'));
  }

  if (w.config === undefined) return <p className="note">{t(l, 'mbConnexion')}</p>;
  return (
    <form className="nouveau-pj" onSubmit={(e) => { e.preventDefault(); valider(); }}>
      <h2>{t(l, choix ? 'rlChoisirMot' : 'rlJeSuisWarden')}</h2>
      {choix && <p className="note">{t(l, 'rlChoisirAide', { n: MOT_WARDEN_MIN })}</p>}
      <label>{t(l, 'rlMotWarden')}<input type="password" autoComplete={choix ? 'new-password' : 'current-password'} value={mot} onChange={(e) => { setMot(e.target.value); setMessage(''); }} /></label>
      {choix && <label>{t(l, 'rlMotConfirme')}<input type="password" autoComplete="new-password" value={mot2} onChange={(e) => { setMot2(e.target.value); setMessage(''); }} /></label>}
      <button className="btn" type="submit">{t(l, 'rlValider')}</button>
      {onRetour && <button className="btn discret" type="button" onClick={onRetour}>{t(l, 'crRetour')}</button>}
      {message && <p className="refus">{message}</p>}
    </form>
  );
}

/** Créer son badge : nom et initiales, une fois. */
export function FormCreerBadge({ onCree, onRetour }: { onCree: (id: string) => void; onRetour?: () => void }) {
  const l = useLangue();
  const [nom, setNom] = useState('');
  const [initiales, setInitiales] = useState('');
  const [message, setMessage] = useState('');
  async function creer() {
    if (!nettoyerNom(nom) || !normaliserInitiale(initiales)) { setMessage(t(l, 'mbManqueNom')); return; }
    try { onCree(await creerJoueur(nom, initiales)); } catch { setMessage(t(l, 'npRefusee')); }
  }
  return (
    <form className="nouveau-pj" onSubmit={(e) => { e.preventDefault(); creer(); }}>
      <h2>{t(l, 'mbMonBadge')}</h2>
      <label>{t(l, 'mbTonNom')}<input value={nom} maxLength={40} onChange={(e) => setNom(e.target.value)} placeholder="Marko" /></label>
      <label>{t(l, 'mbTesInitiales')}<input value={initiales} maxLength={5} onChange={(e) => setInitiales(e.target.value)} placeholder="MP" className="court" /></label>
      <button className="btn" type="submit">{t(l, 'mbCreerBadge')}</button>
      {onRetour && <button className="btn discret" type="button" onClick={onRetour}>{t(l, 'crRetour')}</button>}
      {message && <p className="refus">{message}</p>}
    </form>
  );
}

/** Coller le lien de son badge (Comlink). */
export function FormColleBadge({ onBadge, onRetour }: { onBadge: (j: Joueur) => void; onRetour?: () => void }) {
  const l = useLangue();
  const [saisie, setSaisie] = useState('');
  const [message, setMessage] = useState('');
  async function valider() {
    const id = idBadgeDepuisLien(saisie);
    const j = id ? await lireJoueurParId(id).catch(() => null) : null;
    if (!j) { setMessage(t(l, 'rlBadgeInconnu')); return; }
    onBadge(j);
  }
  return (
    <form className="nouveau-pj" onSubmit={(e) => { e.preventDefault(); valider(); }}>
      <h2>{t(l, 'rlColleBadge')}</h2>
      <label>{t(l, 'rlColleAide')}<input value={saisie} onChange={(e) => { setSaisie(e.target.value); setMessage(''); }} /></label>
      <button className="btn" type="submit">{t(l, 'rlValider')}</button>
      {onRetour && <button className="btn discret" type="button" onClick={onRetour}>{t(l, 'crRetour')}</button>}
      {message && <p className="refus">{message}</p>}
    </form>
  );
}
