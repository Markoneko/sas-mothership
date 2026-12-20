import { useState } from 'react';
import { MOT_JOUEUR_MIN, MOT_WARDEN_MIN, cleNomJoueur, normaliserInitiale } from '../core/mission';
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

/** Créer son badge : nom de joueur unique, initiales et mot de passe (décision de Marko, 20 déc.). */
export function FormCreerBadge({ onCree, onRetour }: { onCree: (id: string) => void; onRetour?: () => void }) {
  const l = useLangue();
  const [nom, setNom] = useState('');
  const [initiales, setInitiales] = useState('');
  const [mot, setMot] = useState('');
  const [mot2, setMot2] = useState('');
  const [message, setMessage] = useState('');
  async function creer() {
    if (!cleNomJoueur(nom) || !normaliserInitiale(initiales)) { setMessage(t(l, 'mbManqueNom')); return; }
    if (mot.trim().length < MOT_JOUEUR_MIN) { setMessage(t(l, 'rlMotCourt', { n: MOT_JOUEUR_MIN })); return; }
    if (mot !== mot2) { setMessage(t(l, 'rlMotsDifferents')); return; }
    try {
      const r = await creerJoueur(nom, initiales, mot);
      if (r === 'pris') { setMessage(t(l, 'rlNomPris')); return; }
      onCree(r);
    } catch { setMessage(t(l, 'npRefusee')); }
  }
  return (
    <form className="nouveau-pj" onSubmit={(e) => { e.preventDefault(); creer(); }}>
      <h2>{t(l, 'mbMonBadge')}</h2>
      <label>{t(l, 'mbTonNom')}<input value={nom} maxLength={40} autoComplete="username" onChange={(e) => { setNom(e.target.value); setMessage(''); }} placeholder="Marko" /></label>
      <label>{t(l, 'mbTesInitiales')}<input value={initiales} maxLength={5} onChange={(e) => setInitiales(e.target.value)} placeholder="MP" className="court" /></label>
      <label>{t(l, 'rlMotJoueur')}<input type="password" autoComplete="new-password" value={mot} onChange={(e) => { setMot(e.target.value); setMessage(''); }} /></label>
      <label>{t(l, 'rlMotConfirme')}<input type="password" autoComplete="new-password" value={mot2} onChange={(e) => { setMot2(e.target.value); setMessage(''); }} /></label>
      <p className="note">{t(l, 'rlNomAide')}</p>
      <button className="btn" type="submit">{t(l, 'mbCreerBadge')}</button>
      {onRetour && <button className="btn discret" type="button" onClick={onRetour}>{t(l, 'crRetour')}</button>}
      {message && <p className="refus">{message}</p>}
    </form>
  );
}

/** Se connecter, sur le téléphone ou dans le Comlink : nom de joueur et mot de passe. */
export function FormConnexion({ onBadge, onRetour }: { onBadge: (j: Joueur) => void; onRetour?: () => void }) {
  const l = useLangue();
  const [nom, setNom] = useState('');
  const [mot, setMot] = useState('');
  const [message, setMessage] = useState('');
  async function valider() {
    const r = await connecterJoueur(nom, mot).catch(() => 'erreur' as const);
    if (r === 'inconnu') setMessage(t(l, 'rlNomInconnu'));
    else if (r === 'refuse') setMessage(t(l, 'rlMotRefuse'));
    else if (r === 'erreur') setMessage(t(l, 'npRefusee'));
    else onBadge(r);
  }
  return (
    <form className="nouveau-pj" onSubmit={(e) => { e.preventDefault(); valider(); }}>
      <h2>{t(l, 'rlConnexion')}</h2>
      <label>{t(l, 'mbTonNom')}<input value={nom} maxLength={40} autoComplete="username" onChange={(e) => { setNom(e.target.value); setMessage(''); }} /></label>
      <label>{t(l, 'rlMotJoueur')}<input type="password" autoComplete="current-password" value={mot} onChange={(e) => { setMot(e.target.value); setMessage(''); }} /></label>
      <button className="btn" type="submit">{t(l, 'rlValider')}</button>
      {onRetour && <button className="btn discret" type="button" onClick={onRetour}>{t(l, 'crRetour')}</button>}
      {message && <p className="refus">{message}</p>}
      <p className="note">{t(l, 'rlOubli')}</p>
    </form>
  );
}
