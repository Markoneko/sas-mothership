// Dégâts, soins, blessures, saignement et jet de mort sur la fiche (capacité « blessures »).
import { useState } from 'react';
import {
  blessureAffichee, encaisser, gravite, guerirBlessure, lancerMort, protection, saigner, soigner, texteMort, tirerBlessure,
  type JetDeMort, type ModeBlessure, type TablesBlessures, type TypeBlessure,
} from '../core/blessures';
import type { Fiche } from '../core/fiche';
import type { Jet } from '../core/rules';
import type { ModifFiche } from '../data/mission';
import { Pupitre, Touche } from './Console';
import { t, type Langue } from './langue';

/** Ce que seul le Warden a sur la fiche d'un PJ : son jet de mort secret. */
export interface OutilsMort { jet?: JetDeMort; noter: (j: JetDeMort | null) => void }

/** Une blessure tirée, en toutes lettres : gravité, texte de la table, ce qu'elle a coûté. */
export function decrireBlessure(l: Langue, tables: TablesBlessures | null, j: Jet): { gravite: string; texte: string; notes: string[] } {
  const b = j.blessure;
  return {
    gravite: t(l, `blGravite_${gravite(j.n)}`),
    texte: blessureAffichee(tables, j.effets?.[0] ?? '', l === 'en'),
    notes: !b ? [] : [
      b.saignement && t(l, 'blNoteSaigne', { n: b.saignement }),
      b.stress && t(l, 'blNoteStress', { n: b.stress }),
      b.stressMin && t(l, 'blNoteStressMin', { n: b.stressMin }),
      b.force && t(l, 'blNoteForce', { n: b.force }),
      b.corps && t(l, 'blNoteCorps', { n: b.corps }),
      b.rounds && t(l, 'blNoteRounds', { n: b.rounds }),
      gravite(j.n) === 'fatale' && !b.mortImmediate && t(l, 'blNoteMort'),
    ].filter((x): x is string => !!x),
  };
}

/** Panneau à la place du pupitre : noter un coup ou un soin, puis tirer la blessure. */
export function PanneauDegats({ f, l, tables, fige, mort, onModif, onFermer }: {
  f: Fiche; l: Langue; tables: TablesBlessures | null;
  /** Un tirage est en cours de révélation. */
  fige: boolean;
  /** Présent quand le Warden regarde. */
  mort?: OutilsMort;
  onModif: (m: ModifFiche) => void; onFermer: () => void;
}) {
  const [soin, setSoin] = useState(false);
  const [n, setN] = useState(0);
  // Coup normal, anti-armure (AA) ou qui ignore l'armure (chute) : l'un exclut l'autre.
  const [type, setType] = useState<'normal' | 'aa' | 'sansArmure'>('normal');
  const [retour, setRetour] = useState<{ texte: string; avant: ModifFiche } | null>(null);
  const [mode, setMode] = useState<ModeBlessure>('normal');
  const [tire, setTire] = useState<{ jet: Jet; id: number } | null>(null);
  const { pa, rd } = protection(f);
  const auMax = f.blessures >= f.blessuresMax;

  function appliquer() {
    if (!n) return;
    const avant: ModifFiche = { pv: f.pv, blessures: f.blessures, armures: f.armures, aTirer: f.aTirer };
    if (soin) {
      const m = soigner(f, n);
      setRetour({ texte: t(l, 'blSoigne', { n: m.pv - f.pv }), avant });
      onModif(m);
    } else {
      const c = encaisser(f, n, type);
      const texte = [
        c.rd > 0 && t(l, 'blReduction', { n: c.rd }),
        c.arret ? t(l, c.pa > 0 && n > c.rd ? 'blArrete' : 'blRien', { d: n - c.rd, pa: c.pa }) : '',
        c.armureDetruite && t(l, 'blArmureDetruite'),
        !c.arret && t(l, 'blPerdus', { n: c.perdus }),
        !!c.modif.aTirer && c.modif.pv! > 0 && t(l, 'blPvRemis', { n: c.modif.pv! }),
      ].filter(Boolean).join(' ');
      setRetour({ texte, avant });
      if (!c.arret) onModif(c.modif);
    }
    setN(0); setType('normal');
  }
  function tirer(type: TypeBlessure) {
    const m = tirerBlessure(f, tables!, type, mode);
    setTire({ jet: m.jets[0], id: Date.now() });
    setRetour(null); setMode('normal');
    onModif(m);
  }

  const croix = <button type="button" aria-label={t(l, 'blFermer')} onClick={onFermer} disabled={fige}>×</button>;
  const annuler = retour && (
    <p className="retour-coup" role="status"><span>{retour.texte}</span>
      <button type="button" onClick={() => { onModif(retour.avant); setRetour(null); }}>{t(l, 'blAnnuler')}</button></p>
  );

  if (tire) {
    const d = decrireBlessure(l, tables, tire.jet);
    return (
      <div className="console-fixe ouverte panneau-degats">
        <div className="tete-degats"><b>{t(l, 'blBlessure')}</b>{croix}</div>
        <Pupitre lance={tire} ligne={`${tables?.types.find((x) => x.id === tire.jet.blessure?.type)?.nom[l] ?? ''} · d10`} pret l={l} />
        {!fige && (
          <>
            <div className="resultat-blessure" role="status"><small>{d.gravite}</small><b>{d.texte}</b>{d.notes.map((x) => <span key={x}>{x}</span>)}</div>
            <button type="button" className="touche ambre" onClick={() => { setTire(null); if (!f.aTirer) onFermer(); }}>{t(l, f.aTirer ? 'blSuivante' : 'blCompris')}</button>
          </>
        )}
      </div>
    );
  }

  if (f.aTirer > 0) return (
    <div className="console-fixe ouverte panneau-degats">
      <div className="tete-degats"><b>{t(l, 'blBlessure')} {f.blessures - f.aTirer + 1} / {f.blessuresMax}</b>{croix}</div>
      {annuler}
      {tables ? (
        <>
          <p className="consigne">{t(l, 'blQuoi')}</p>
          <div className="types-blessure">
            {tables.types.map((x) => <Touche key={x.id} rouge onClick={() => tirer(x.id)}><b>{x.nom[l]}</b><small>{x.exemple[l]}</small></Touche>)}
          </div>
          <div className="grille g2">
            <Touche on={mode === 'pire'} onClick={() => setMode(mode === 'pire' ? 'normal' : 'pire')}>{t(l, 'blPire')}</Touche>
            <Touche on={mode === 'doux'} onClick={() => setMode(mode === 'doux' ? 'normal' : 'doux')}>{t(l, 'blDoux')}</Touche>
          </div>
        </>
      ) : (
        <>
          <p className="consigne">{t(l, 'blTableVide')}</p>
          <button type="button" className="btn" onClick={() => { onModif({ aTirer: 0 }); onFermer(); }}>{t(l, 'blSansTirer')}</button>
        </>
      )}
    </div>
  );

  return (
    <div className="console-fixe ouverte panneau-degats">
      <div className="tete-degats">
        <div className="grille g2">
          <Touche rouge on={!soin} onClick={() => setSoin(false)}>{t(l, 'blDegats')}</Touche>
          <Touche on={soin} onClick={() => setSoin(true)}>{t(l, 'blSoins')}</Touche>
        </div>
        {croix}
      </div>
      {(auMax || mort) && <JetMort l={l} tables={tables} auMax={auMax} mort={mort} />}
      <div className="saisie-degats">
        <output className={soin ? 'soin' : ''}>{soin ? '+' : '−'}{n}</output>
        <div>
          {[1, 5, 10].map((k) => <Touche key={k} onClick={() => setN(Math.min(200, n + k))}>+{k}</Touche>)}
          <Touche disabled={!n} onClick={() => setN(0)} label={t(l, 'blZero')}>C</Touche>
        </div>
      </div>
      {!soin && (
        <div className="ligne-armure-coup">
          <span>{pa || rd ? `${t(l, 'armure')} · ${t(l, 'pa')} ${pa}${rd ? ` · ${t(l, 'rd')} ${rd}` : ''}` : t(l, 'blSansArmure')}</span>
          <div>
            {(pa > 0 || rd > 0) && (
              <Touche className="sans-armure" on={type === 'sansArmure'} label={t(l, 'blIgnorerAide')}
                onClick={() => setType(type === 'sansArmure' ? 'normal' : 'sansArmure')}>{type === 'sansArmure' ? '☑' : '☐'} {t(l, 'blIgnorer')}</Touche>
            )}
            <Touche on={type === 'aa'} label={t(l, 'aaCourt')} onClick={() => setType(type === 'aa' ? 'normal' : 'aa')}>AA</Touche>
          </div>
        </div>
      )}
      {annuler}
      <button type="button" className="touche entree" disabled={!n || (!soin && auMax)} onClick={appliquer}>{t(l, soin ? 'blSoigner' : 'blEncaisser')}</button>
      {soin && f.blessures > 0 && (
        <button type="button" className="btn" onClick={() => { setRetour(null); onModif(guerirBlessure(f)); }}>{t(l, 'blGuerie', { a: f.blessures, b: f.blessures - 1 })}</button>
      )}
    </div>
  );
}

/** Jet de mort : le joueur sait qu'il a lieu ; seul le Warden le lance et le lit. */
export function JetMort({ l, tables, auMax, mort }: { l: Langue; tables: TablesBlessures | null; auMax: boolean; mort?: OutilsMort }) {
  return (
    <div className="jet-mort">
      <b>{t(l, auMax ? 'blAuMax' : 'blReserve')}</b>
      {!mort ? <span>{t(l, 'blMortSecret')}</span>
        : !tables ? <span>{t(l, 'blTableVide')}</span>
          : mort.jet ? (
            <>
              <span className="secret">{mort.jet.n} · {texteMort(tables, mort.jet, l === 'en')}</span>
              <Touche onClick={() => mort.noter(null)}>{t(l, 'blMortEffacer')}</Touche>
            </>
          ) : <Touche rouge onClick={() => mort.noter(lancerMort(tables))}>{t(l, 'blMortLancer')}</Touche>}
    </div>
  );
}

/** Sous les jauges : le saignement en cours et la blessure qui attend son tirage. */
export function SuitesBlessure({ f, l, tables, mort, onModif, onTirer }: {
  f: Fiche; l: Langue; tables: TablesBlessures | null; mort?: OutilsMort; onModif: (m: ModifFiche) => void; onTirer: () => void;
}) {
  const auMax = f.blessures >= f.blessuresMax && f.blessuresMax > 0;
  return (
    <>
      {f.aTirer > 0 && <div className="a-tirer"><Touche rouge onClick={onTirer}>{t(l, 'blATirer')}</Touche></div>}
      {f.saignement > 0 && (
        <div className="saignement">
          <b>{t(l, 'blSaignement', { n: f.saignement })}</b>
          <Touche rouge disabled={auMax} onClick={() => onModif(saigner(f))}>{t(l, 'blRound', { n: f.saignement })}</Touche>
          <Touche onClick={() => onModif({ saignement: 0 })}>{t(l, 'blStoppe')}</Touche>
        </div>
      )}
      {auMax && <JetMort l={l} tables={tables} auMax mort={mort} />}
    </>
  );
}
