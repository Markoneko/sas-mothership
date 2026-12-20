import { useState } from 'react';
import { MOT_WARDEN_MIN, cleNomJoueur, normaliserInitiale } from '../core/mission';
import { connecterJoueur, creerJoueur, type Joueur } from '../data/mission';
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

/** Créer son badge : un pseudo unique, rien d'autre (décision de Marko, 20 déc., 17 h 45). */
export function FormCreerBadge({ onCree, onRetour }: { onCree: (id: string) => void; onRetour?: () => void }) {
  const l = useLangue();
  const [pseudo, setPseudo] = useState('');
  const [message, setMessage] = useState('');
  async function creer() {
    if (!cleNomJoueur(pseudo) || !normaliserInitiale(pseudo)) { setMessage(t(l, 'mbManqueNom')); return; }
    try {
      const r = await creerJoueur(pseudo);
      if (r === 'pris') { setMessage(t(l, 'rlNomPris')); return; }
      onCree(r);
    } catch { setMessage(t(l, 'npRefusee')); }
  }
  return (
    <form className="nouveau-pj" onSubmit={(e) => { e.preventDefault(); creer(); }}>
      <h2>{t(l, 'mbMonBadge')}</h2>
      <label>{t(l, 'mbTonNom')}<input value={pseudo} maxLength={40} autoComplete="nickname" onChange={(e) => { setPseudo(e.target.value); setMessage(''); }} placeholder="Marko" /></label>
      <p className="note">{t(l, 'rlNomAide')}</p>
      <button className="btn" type="submit">{t(l, 'mbCreerBadge')}</button>
      {onRetour && <button className="btn discret" type="button" onClick={onRetour}>{t(l, 'crRetour')}</button>}
      {message && <p className="refus">{message}</p>}
    </form>
  );
}

/** Retrouver son badge par son pseudo, sur le téléphone ou dans le Comlink. */
export function FormConnexion({ onBadge, onRetour }: { onBadge: (j: Joueur) => void; onRetour?: () => void }) {
  const l = useLangue();
  const [pseudo, setPseudo] = useState('');
  const [message, setMessage] = useState('');
  async function valider() {
    const r = await connecterJoueur(pseudo).catch(() => undefined);
    if (r === undefined) setMessage(t(l, 'npRefusee'));
    else if (r === null) setMessage(t(l, 'rlNomInconnu'));
    else onBadge(r);
  }
  return (
    <form className="nouveau-pj" onSubmit={(e) => { e.preventDefault(); valider(); }}>
      <h2>{t(l, 'rlConnexion')}</h2>
      <label>{t(l, 'mbTonNom')}<input value={pseudo} maxLength={40} autoComplete="nickname" onChange={(e) => { setPseudo(e.target.value); setMessage(''); }} /></label>
      <button className="btn" type="submit">{t(l, 'rlValider')}</button>
      {onRetour && <button className="btn discret" type="button" onClick={onRetour}>{t(l, 'crRetour')}</button>}
      {message && <p className="refus">{message}</p>}
    </form>
  );
}
