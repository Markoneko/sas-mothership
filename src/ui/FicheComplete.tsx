import { useState } from 'react';
import {
  CLASSES, SAUVEGARDES, STATS, borner, libelleCarac, retirerStressEnTrop,
  type CaracCle, type ClasseCle, type Fiche,
} from '../core/fiche';
import { lancerPanique, lancerRepos, type TablePanique } from '../core/panique';
import { BONUS, lancerJet, modeDuJet, paniqueAFaire, type Jet } from '../core/rules';
import type { ModifFiche } from '../data/equipage';

const heure = (ms: number) => new Date(ms).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

function LigneJet({ j }: { j: Jet }) {
  const mode = j.mode === 'avantage' ? ' [+]' : j.mode === 'desavantage' ? ' [–]' : '';
  const dés = j.des.length > 1 && <small> ({j.des.map((d) => String(d).padStart(2, '0')).join(', ')})</small>;
  if (j.type === 'panique') {
    return (
      <li className={j.ok ? 'ok' : 'ko'}>
        <small>{heure(j.heure)}</small> <b>Panique</b>{mode} d20 {j.n} / stress {j.cible}{dés} · {j.ok ? 'Sang-froid' : 'PANIQUE'}
        {j.effets?.map((e) => <span key={e} className="effet">{e}</span>)}
      </li>
    );
  }
  const verdict = j.ok ? (j.crit ? 'RÉUSSITE CRITIQUE' : 'Réussite') : j.crit ? 'ÉCHEC CRITIQUE' : 'Échec';
  return (
    <li className={j.ok ? 'ok' : 'ko'}>
      <small>{heure(j.heure)}</small> <b>{j.nom}</b>{mode} {String(j.n).padStart(2, '0')} / {j.cible}{dés} · {verdict}
      {j.panique && <span className="alerte">Jet de panique obligatoire</span>}
    </li>
  );
}

/** Fiche complète d'un PJ (capacités « fiche-personnage » et « jets »), commune au téléphone et au Comlink. */
export function FicheComplete({ f, table, onModif }: {
  f: Fiche; table: TablePanique | null; onModif: (m: ModifFiche) => void;
}) {
  const [edition, setEdition] = useState(false);
  const [avantage, setAvantage] = useState(false);
  const [desavantage, setDesavantage] = useState(false);
  const [bonus, setBonus] = useState(0);
  const [choixTrop, setChoixTrop] = useState<CaracCle | ''>('');
  const [voirMot, setVoirMot] = useState(false);

  const mode = modeDuJet(avantage, desavantage);
  const raz = () => { setAvantage(false); setDesavantage(false); setBonus(0); };
  const jeter = (cle: CaracCle) => { onModif(lancerJet(f, cle, { mode, bonus })); raz(); };
  const paniquer = () => { onModif(lancerPanique(f, table, mode)); raz(); };
  const reposer = () => { onModif(lancerRepos(f, mode)); raz(); };
  const aFaire = paniqueAFaire(f);
  const bloque = f.stressEnTrop > 0 || aFaire;

  const nombre = (val: number, max: number, set: (n: number) => void, label: string) => (
    <input type="number" inputMode="numeric" min={0} max={max} value={val} aria-label={label}
      onChange={(e) => set(borner(e.target.value, 0, max))} />
  );

  const carac = (liste: typeof STATS | typeof SAUVEGARDES, valeurs: Record<string, number>, champ: 'stats' | 'sauvegardes') => (
    <div className="caracs" style={{ gridTemplateColumns: `repeat(${liste.length}, 1fr)` }}>
      {liste.map(([cle, nom]) => edition ? (
        <label key={cle} className="carac">
          <span>{nom}</span>
          {nombre(valeurs[cle], 99, (n) => onModif({ [champ]: { ...valeurs, [cle]: n } }), nom)}
        </label>
      ) : (
        <button key={cle} className="carac" onClick={() => jeter(cle)} disabled={bloque}>
          <span>{nom}</span><b>{valeurs[cle]}</b>
        </button>
      ))}
    </div>
  );

  const cible = choixTrop || f.stressEnTropSur || 'peur';

  return (
    <section className="fiche">
      <div className="ligne">
        <select value={f.classe} disabled={!edition} aria-label="Classe"
          onChange={(e) => onModif({ classe: e.target.value as ClasseCle | '' })}>
          <option value="">— Classe —</option>
          {Object.entries(CLASSES).map(([k, c]) => <option key={k} value={k}>{c.nom}</option>)}
        </select>
        <label className="petit">HIGH SCORE {edition ? nombre(f.highScore, 999, (n) => onModif({ highScore: n }), 'High Score') : <b>{f.highScore}</b>}</label>
      </div>
      {f.classe && <p className="trauma"><span>TRAUMA</span> {CLASSES[f.classe].trauma}</p>}

      <div className="ligne">
        <label className="jauge">PV {edition ? <>{nombre(f.pv, f.pvMax, (n) => onModif({ pv: n }), 'PV')} / {nombre(f.pvMax, 99, (n) => onModif({ pvMax: n, pv: Math.min(f.pv, n) }), 'PV max')}</>
          : <><b>{f.pv}</b> / {f.pvMax}</>}</label>
        <label className="jauge">BLESSURES {edition ? <>{nombre(f.blessures, f.blessuresMax, (n) => onModif({ blessures: n }), 'Blessures')} / {nombre(f.blessuresMax, 9, (n) => onModif({ blessuresMax: n, blessures: Math.min(f.blessures, n) }), 'Blessures max')}</>
          : <><b>{f.blessures}</b> / {f.blessuresMax}</>}</label>
      </div>

      {edition && (
        <div className="ligne">
          <label className="jauge">STRESS {nombre(f.stress, 20, (n) => onModif({ stress: Math.max(f.stressMin, n) }), 'Stress')} / MIN {nombre(f.stressMin, 20, (n) => onModif({ stressMin: Math.max(2, n), stress: Math.max(f.stress, Math.max(2, n)) }), 'Stress minimum')}</label>
          <label className="jauge">MOT DE SÉCURITÉ <input type={voirMot ? 'text' : 'password'} value={f.motSecurite} autoComplete="off" aria-label="Mot de sécurité"
            onChange={(e) => onModif({ motSecurite: e.target.value })} />
            <button type="button" className="voir" onClick={() => setVoirMot(!voirMot)}>{voirMot ? 'CACHER' : 'VOIR'}</button></label>
        </div>
      )}

      {aFaire && !edition && (
        <div className="trop">
          <p>Échec critique : jet de panique obligatoire.</p>
          <button className="btn rouge-plein" onClick={paniquer}>JET DE PANIQUE</button>
        </div>
      )}

      {!edition && (
        <div className="options">
          <button className={avantage ? 'on' : ''} onClick={() => setAvantage(!avantage)}>[+]</button>
          <button className={desavantage ? 'on' : ''} onClick={() => setDesavantage(!desavantage)}>[–]</button>
          {BONUS.map((b) => (
            <button key={b} className={bonus === b ? 'on' : ''} onClick={() => setBonus(b)}>{b ? `+${b}` : '+0'}</button>
          ))}
        </div>
      )}
      <h2>STATS</h2>
      {carac(STATS, f.stats, 'stats')}
      <h2>SAUVEGARDES</h2>
      {carac(SAUVEGARDES, f.sauvegardes, 'sauvegardes')}

      {f.stressEnTrop > 0 && (
        <div className="trop">
          <p>Stress au maximum : retire {f.stressEnTrop} point{f.stressEnTrop > 1 ? 's' : ''} à une stat ou une sauvegarde.</p>
          <select value={cible} onChange={(e) => setChoixTrop(e.target.value as CaracCle)} aria-label="Stat ou sauvegarde à baisser">
            {[...STATS, ...SAUVEGARDES].map(([k]) => <option key={k} value={k}>{libelleCarac(k)}</option>)}
          </select>
          <button className="btn" onClick={() => { onModif(retirerStressEnTrop(f, cible)); setChoixTrop(''); }}>VALIDER</button>
        </div>
      )}

      {f.conditions.length > 0 && (
        <>
          <h2>CONDITIONS</h2>
          <ul className="conditions">
            {f.conditions.map((c) => (
              <li key={c}>{c}<button onClick={() => onModif({ conditions: f.conditions.filter((x) => x !== c) })} aria-label={`Retirer ${c}`}>×</button></li>
            ))}
          </ul>
        </>
      )}

      {!edition && (
        <div className="ligne">
          <button className="btn moitie" onClick={paniquer} disabled={f.stressEnTrop > 0 || aFaire}>JET DE PANIQUE</button>
          <button className="btn moitie" onClick={reposer} disabled={bloque}>REPOS</button>
        </div>
      )}

      <button className="btn" onClick={() => setEdition(!edition)}>{edition ? 'TERMINER' : 'MODIFIER LA FICHE'}</button>

      {f.jets.length > 0 && (
        <>
          <h2>DERNIERS JETS</h2>
          <ol className="jets">{f.jets.map((j) => <LigneJet key={`${j.heure}-${j.type ?? 'carac'}-${j.cle ?? ''}`} j={j} />)}</ol>
        </>
      )}
    </section>
  );
}
