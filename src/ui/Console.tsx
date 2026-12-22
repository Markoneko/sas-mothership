// Mode console de la fiche (capacité « jets ») : touches qui s'enfoncent, tubes nixie, pupitre.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { gravite } from '../core/blessures';
import type { Jet } from '../core/rules';
import { t, type Langue } from './langue';

/** Touche de console : en relief, enfoncée (`on`) ou éteinte (`disabled`). */
export function Touche({ on = false, disabled = false, rouge = false, className = '', onClick, children, label }: {
  on?: boolean; disabled?: boolean; rouge?: boolean; className?: string; onClick: () => void; children: ReactNode; label?: string;
}) {
  return (
    <button type="button" className={`touche${on ? ' on' : ''}${rouge ? ' rouge' : ''} ${className}`} disabled={disabled}
      aria-pressed={on} aria-label={label} title={label} onClick={onClick}>
      {children}
    </button>
  );
}

const ORDRE = ['1', '0', '2', '9', '3', '8', '4', '7', '5', '6'];

/** Un tube nixie : les dix chiffres superposés derrière une grille hexagonale, un seul allumé. */
export function TubeNixie({ chiffre, force = 1 }: { chiffre: string; force?: number }) {
  return (
    <span className="tube" aria-hidden="true">
      {ORDRE.map((c) => (
        <span key={c} className={c === chiffre ? 'allume' : ''} style={c === chiffre ? { opacity: force } : undefined}>{c}</span>
      ))}
      <svg width="100%" height="100%"><rect width="100%" height="100%" fill="url(#sas-hex)" /></svg>
    </span>
  );
}

/** Motif de la grille hexagonale, à poser une fois dans la page. */
export const MotifHex = () => (
  <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
    <defs>
      <pattern id="sas-hex" width="9" height="15.6" patternUnits="userSpaceOnUse">
        <path d="M4.5 0 L9 2.6 L9 7.8 L4.5 10.4 L0 7.8 L0 2.6 Z M4.5 10.4 L4.5 15.6" fill="none" stroke="#6b4a22" strokeWidth="0.6" opacity="0.8" />
      </pattern>
    </defs>
  </svg>
);

const GRESILLEMENT = 1000;
const PAR_TUBE = 180;
/** Tubes par dé : le total d'une main (3 au-delà de 99), un seul pour le d10 d'une blessure, deux pour un d100. */
const parTotal = (j: Jet) => j.type === 'degats' || j.type === 'des';
const tubesParDe = (j: Jet): number => (parTotal(j) ? Math.max(2, String(j.valeur).length) : j.type === 'blessure' ? 1 : 2);
const mouvementReduit = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Durée de la révélation d'un jet (ms) : le reste de la fiche attend la fin pour changer. */
export const dureeJet = (j: Jet): number =>
  (mouvementReduit() ? 0 : GRESILLEMENT + (parTotal(j) ? 1 : j.des.length) * tubesParDe(j) * PAR_TUBE + 80);

/** Verdict d'un jet déjà tiré, dans la langue choisie. */
export function verdict(l: Langue, j: Jet): string {
  if (j.type === 'panique') return t(l, j.ok ? 'sangFroid' : 'panique');
  if (j.type === 'degats') return t(l, 'degatsResultat', { n: j.valeur });
  if (j.type === 'des') return t(l, 'desResultat', { n: j.valeur });
  if (j.type === 'blessure') return t(l, `blGravite_${gravite(j.n)}`);
  return t(l, j.ok ? (j.crit ? 'reussiteCrit' : 'reussite') : j.crit ? 'echecCrit' : 'echec');
}

/**
 * Pupitre : les tubes, le calcul et le verdict. Le jet est déjà tiré et enregistré quand il arrive ici :
 * l'animation ne fait que le révéler (fermer la page pendant le grésillement ne change rien).
 */
export function Pupitre({ lance, ligne, pret, l }: {
  /** Jet à révéler ; `id` change à chaque ENTRÉE. */
  lance: { jet: Jet; id: number } | null;
  ligne: string;
  pret: boolean;
  l: Langue;
}) {
  const [, setTic] = useState(0);
  const jet = lance?.jet;
  // Dégâts : les tubes montrent le total (3 tubes au-delà de 99) ; un jet d100 : une paire par dé.
  const total = !!jet && parTotal(jet);
  const valeurs = jet ? (total ? [jet.valeur] : jet.des) : [0];
  const largeur = jet ? tubesParDe(jet) : 2;
  const n = valeurs.length;
  const fin = GRESILLEMENT + n * largeur * PAR_TUBE;
  // Heure de début de l'animation, fixée à chaque nouveau jet.
  const debut = useMemo(() => Date.now(), [lance?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const ecoule = mouvementReduit() ? Infinity : Date.now() - debut;

  useEffect(() => {
    if (!lance || mouvementReduit()) return;
    const minuteur = setInterval(() => {
      setTic((x) => x + 1);
      if (Date.now() - debut >= fin) clearInterval(minuteur);
    }, 70);
    return () => clearInterval(minuteur);
  }, [lance?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const fini = !!jet && ecoule >= fin;
  const figes = Math.max(0, Math.floor((ecoule - GRESILLEMENT) / PAR_TUBE) + 1);
  const garde = jet && jet.des.length > 1 ? Math.max(0, jet.des.indexOf(jet.n)) : 0;

  const paires = Array.from({ length: n }, (_, i) => {
    const txt = jet ? String(valeurs[i]).padStart(largeur, '0') : '';
    const tube = (k: number) => {
      if (!jet) return { c: '', f: 1 };
      if (fini || figes > i * largeur + k) return { c: txt[k], f: 1 };
      return { c: String(Math.floor(Math.random() * 10)), f: 0.4 + Math.random() * 0.6 };
    };
    return (
      <span key={i} className={`paire${fini && n > 1 && i !== garde ? ' ecartee' : ''}`}>
        {Array.from({ length: largeur }, (_, k) => { const x = tube(k); return <TubeNixie key={k} chiffre={x.c} force={x.f} />; })}
      </span>
    );
  });

  const texte = !jet ? (pret ? t(l, 'pret') : '—') : fini ? verdict(l, jet) : '· · ·';
  const couleur = jet && fini ? (total ? 'degats' : jet.ok ? 'ok' : 'ko') : '';
  return (
    <div className="pupitre" aria-live="polite">
      <div className="tubes">{paires}</div>
      <div className="calcul">
        <div className="ligne-calcul">{ligne}</div>
        <div className={`verdict ${couleur}`}>{texte}</div>
      </div>
    </div>
  );
}

// Pictos (traits blancs ou couleur du texte).
export const PictoCerveau = () => (
  <svg aria-hidden="true" width="30" height="30" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 6c-1.5-2-5-2.2-6.5 0-2.6-.3-4.4 2-3.8 4.3C3.6 11.6 3.4 15 5.3 16.5c-1 2.3.6 5 3 5.2.6 2.4 3.6 3.6 5.7 2.1.6.6 1.3.9 2 .9" />
    <path d="M16 6c1.5-2 5-2.2 6.5 0 2.6-.3 4.4 2 3.8 4.3 2.1 1.3 2.3 4.7.4 6.2 1 2.3-.6 5-3 5.2-.6 2.4-3.6 3.6-5.7 2.1-.6.6-1.3.9-2 .9" />
    <path d="M5 15.5h5l1.6-3.5 2.4 7 2.2-9 2.2 8 1.6-2.5H27" strokeWidth="1.4" />
  </svg>
);

export const PictoTablette = () => (
  <svg aria-hidden="true" width="26" height="30" viewBox="0 0 26 30" fill="none" stroke="#f1e4c4" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="22" height="24" rx="2" /><rect x="8" y="1.5" width="10" height="5" rx="1" /><path d="M6.5 12h13M6.5 16.5h13M6.5 21h8" />
  </svg>
);

export const PictoArbre = () => (
  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
    <circle cx="5" cy="6" r="2" /><circle cx="5" cy="18" r="2" /><circle cx="19" cy="12" r="2" /><circle cx="12" cy="12" r="2" />
    <path d="M7 6h2l2 5M7 18h2l2-5M14 12h3" />
  </svg>
);
