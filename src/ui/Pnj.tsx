// Onglet PNJ du Warden (capacité « scenario ») : fiches, dégâts, signes, et jets avec le pupitre des joueurs.
import { useEffect, useState } from 'react';
import { lancerDegats } from '../core/equipement';
import { modeDuJet, type Jet } from '../core/rules';
import {
  ajouterPnj, changerPnj, coupPnj, degatsPnj, depuisModele, horsCombat, jetPnj, perdrePnj, remettreEnForme, soignerPnj, tirerSigne,
  type CaracPnj, type Chapitre, type GenrePnj, type Pnj, type Scenario,
} from '../core/scenario';
import { MotifHex, Pupitre, Touche } from './Console';
import { Jauge } from './FicheComplete';
import { t, useLangue } from './langue';
import type { ModifierScenario } from './Scenario';

const CRABE = ['..#........#..', '.##.#....#.##.', '.##..#..#..##.', '..##.####.##..', '...########...', '.#.##.##.##.#.', '#.##########.#', '..##########..', '.#.########.#.', '#..#.####.#..#', '..#..#..#..#..', '.#..#....#..#.'];
const HUMAIN = ['.....####.....', '....######....', '....#.##.#....', '....######....', '.....####.....', '......##......', '...########...', '..##########..', '..##.####.##..', '..##.####.##..', '.....####.....', '.....#..#.....'];
const Signal = ({ genre }: { genre: GenrePnj }) => (
  <svg className="signal" viewBox="0 0 14 12" aria-hidden="true" shapeRendering="crispEdges">
    {(genre === 'menace' ? CRABE : HUMAIN).flatMap((r, y) => [...r].map((c, x) => c === '#' && <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" />))}
  </svg>
);

/** Fiche vierge, ou correction d'une fiche : seul le nom est obligatoire. */
function FormPnj({ depart, onValider, onFermer }: { depart?: Pnj; onValider: (p: Pnj) => void; onFermer: () => void }) {
  const l = useLangue();
  const [v, setV] = useState({
    nom: depart?.nom ?? '', court: depart?.court ?? '', note: depart?.notes?.join('\n') ?? '',
    combat: String(depart?.combat ?? ''), instinct: String(depart?.instinct ?? ''),
    arme: depart?.attaque?.nom ?? '', degats: depart?.attaque?.degats ?? '',
    pv: String(depart?.pvMax ?? 10), bl: String(depart?.blessuresMax ?? 1), pa: String(depart?.paMax ?? 0),
  });
  const [genre, setGenre] = useState<GenrePnj>(depart?.genre ?? 'pnj');
  const [erreur, setErreur] = useState('');
  const change = (k: keyof typeof v, x: string) => { setErreur(''); setV({ ...v, [k]: x }); };
  const champ = (k: keyof typeof v, label: string, nombre = false, exemple = '') => (
    <label className="champ">{label}<input value={v[k]} placeholder={exemple} inputMode={nombre ? 'numeric' : undefined} maxLength={k === 'court' ? 200 : 40} autoComplete="off"
      onChange={(e) => change(k, nombre ? e.target.value.replace(/\D/g, '').slice(0, 3) : e.target.value)} /></label>
  );
  function valider() {
    const nom = v.nom.trim(), formule = v.degats.trim();
    if (!nom) { setErreur(t(l, 'scManqueNom')); return; }
    if (formule && !lancerDegats(formule, 0)) { setErreur(t(l, 'scDegatsIllisibles')); return; }
    const borne = (x: string, min: number, max: number) => Math.max(min, Math.min(max, Number(x) || 0));
    const pvMax = borne(v.pv, 1, 999), blessuresMax = borne(v.bl, 1, 20), paMax = borne(v.pa, 0, 999);
    // En correction, ce qui n'a pas changé garde son état du moment (PV perdus, armure détruite).
    const garde = (max: number, ancien?: number, val?: number) => (ancien === max && val !== undefined ? val : max);
    const notes = v.note.split('\n').map((n) => n.trim()).filter(Boolean);
    onValider({
      ...(depart ?? { id: `n-${Date.now()}` }), nom, genre, court: v.court.trim(), notes: notes.length ? notes : undefined,
      combat: v.combat === '' ? undefined : borne(v.combat, 0, 99), instinct: v.instinct === '' ? undefined : borne(v.instinct, 0, 99),
      attaque: formule ? { nom: v.arme.trim() || t(l, 'scAttaque'), degats: formule, ...(depart?.attaque?.aa ? { aa: true } : {}) } : undefined,
      pvMax, pv: garde(pvMax, depart?.pvMax, depart?.pv), blessuresMax, blessures: Math.min(depart?.blessures ?? 0, blessuresMax),
      paMax, pa: garde(paMax, depart?.paMax, depart?.pa),
    });
  }
  return (
    <form className="form-pnj" onSubmit={(e) => { e.preventDefault(); valider(); }}>
      <h2>{t(l, depart ? 'scModifier' : 'scFicheVierge')}</h2>
      <div className="grille g2">
        <Touche on={genre === 'pnj'} onClick={() => setGenre('pnj')}>{t(l, 'scPNJ')}</Touche>
        <Touche rouge on={genre === 'menace'} onClick={() => setGenre('menace')}>{t(l, 'scMenace')}</Touche>
      </div>
      {champ('nom', t(l, 'scNom'), false, 'Dr Vance')}
      {champ('court', t(l, 'scCourt'))}
      <div className="grille g2">{champ('combat', 'Combat', true, '30')}{champ('instinct', 'Instinct', true, '30')}</div>
      <div className="grille g2">{champ('arme', t(l, 'scAttaque'), false, 'Revolver')}{champ('degats', t(l, 'scDegats'), false, '1d10+1')}</div>
      <div className="grille g3">{champ('pv', t(l, 'pv'), true)}{champ('bl', t(l, 'scBlessuresMax'), true)}{champ('pa', t(l, 'scPA'), true)}</div>
      <label className="champ champ-warden">{t(l, 'scNotes')}<textarea rows={3} maxLength={1500} value={v.note} onChange={(e) => change('note', e.target.value)} /></label>
      {erreur && <p className="refus" role="alert">{erreur}</p>}
      <div className="grille g2">
        <button type="button" className="btn discret" onClick={onFermer}>{t(l, 'scAnnuler')}</button>
        <button type="submit" className="touche ambre">{t(l, depart ? 'scEnregistrer' : 'scAjouter')}</button>
      </div>
    </form>
  );
}

export function FichesPnj({ s, c, modifier }: { s: Scenario; c: Chapitre; modifier: ModifierScenario }) {
  const l = useLangue();
  const [ouvert, setOuvert] = useState('');
  const [form, setForm] = useState<'' | 'nouveau' | 'modifier'>('');
  const [suppr, setSuppr] = useState(false);
  const [carac, setCarac] = useState<CaracPnj | ''>('');
  const [plus, setPlus] = useState(false);
  const [moins, setMoins] = useState(false);
  const [lance, setLance] = useState<{ jet: Jet; id: number } | null>(null);
  const [coup, setCoup] = useState('');
  const [aa, setAa] = useState(false);
  const [retour, setRetour] = useState<{ texte: string; avant?: Pnj } | null>(null);
  useEffect(() => { if (ouvert) document.getElementById(`pnj-${ouvert}`)?.scrollIntoView({ block: 'start' }); }, [ouvert]);
  const p = c.pnj.find((x) => x.id === ouvert);

  const raz = () => { setForm(''); setSuppr(false); setCarac(''); setPlus(false); setMoins(false); setLance(null); setCoup(''); setAa(false); setRetour(null); };
  const ouvrir = (id: string) => { raz(); setOuvert(id === ouvert ? '' : id); };
  const ajouter = async (n: Pnj) => { if (await modifier((x) => ajouterPnj(x, c.id, n))) { raz(); setOuvert(n.id); } };

  /** Applique un geste à la fiche telle qu'elle est dans la base, et garde l'état d'avant pour ANNULER. */
  async function appliquer(id: string, f: (p: Pnj) => Pnj | null, dire: (avant: Pnj, apres: Pnj) => string) {
    let r: { texte: string; avant?: Pnj } | null = null;
    const ok = await modifier((x) => changerPnj(x, id, (avant) => {
      const apres = f(avant);
      r = apres ? { texte: dire(avant, apres), avant } : { texte: t(l, 'scArrete', { pa: avant.pa }) };
      return apres ?? avant;
    }));
    if (ok) setRetour(r);
  }
  const suite = (a: Pnj, b: Pnj) => (horsCombat(b) ? t(l, 'scHorsCombat') : b.blessures > a.blessures ? t(l, 'scBlessure', { n: b.blessures, m: b.blessuresMax }) : '');
  const retirer = (id: string, n: number) => appliquer(id, (x) => perdrePnj(x, n), (a, b) => [t(l, 'blPerdus', { n }), suite(a, b)].join(' '));
  const encaisser = (id: string, n: number) => {
    appliquer(id, (x) => coupPnj(x, n, aa), (a, b) => [a.pa > 0 && t(l, 'blArmureDetruite'), t(l, 'blPerdus', { n: aa ? n : n - a.pa }), suite(a, b)].filter(Boolean).join(' '));
    setCoup('');
  };

  function entree() {
    if (!p || !carac) return;
    setLance({ id: Date.now(), jet: jetPnj(p, carac, modeDuJet(plus, moins)) });
    setPlus(false); setMoins(false);
  }
  function degats() {
    const jet = p && degatsPnj(p);
    if (jet) setLance({ id: Date.now(), jet });
  }
  const NOMS: Record<CaracPnj, string> = { combat: 'Combat', instinct: 'Instinct' };
  const j = lance?.jet;
  const ligne = !p ? '' : j?.type === 'degats' ? `${p.nom} · ${j.nom} ${j.formule} = ${j.des.join(' + ')}`
    : carac ? `${p.nom} · ${NOMS[carac]} → ${t(l, 'cible')} ${p[carac]}${plus !== moins ? (plus ? ' · [+]' : ' · [–]') : ''}` : t(l, 'scToucherCarac');

  const detail = (x: Pnj) => {
    if (form === 'modifier') return <FormPnj depart={x} onFermer={() => setForm('')} onValider={async (n) => { if (await modifier((y) => changerPnj(y, x.id, () => n))) raz(); }} />;
    const mort = horsCombat(x), modele = s.modeles.find((m) => m.id === x.modele);
    return (
      <div className="pnj-detail">
        {x.signe && <p className="trait"><b>{t(l, 'scSigne')}</b>{x.signe}</p>}
        {modele && modele.signes.length > 0 && !mort && (
          <button type="button" className="btn" onClick={() => { setLance(null); appliquer(x.id, (y) => tirerSigne(y, modele), () => t(l, 'scSigneTire')); }}>{t(l, x.signe ? 'scAutreSigne' : 'scTirerSigne')}</button>
        )}
        {x.combat !== undefined || x.instinct !== undefined ? (
          <div className="grille g2">
            {(['combat', 'instinct'] as const).filter((k) => x[k] !== undefined).map((k) => (
              <Touche key={k} className="carac" on={carac === k} disabled={mort} onClick={() => { setLance(null); setCarac(carac === k ? '' : k); }}><span>{NOMS[k]}</span><b>{x[k]}</b></Touche>
            ))}
          </div>
        ) : <p className="note">{t(l, 'scSansCarac')}</p>}
        <div className="encaisse">
          <h2>{t(l, 'scRetirerPV')}</h2>
          {retour && (
            <div className="retour-coup" role="status"><span>{retour.texte}</span>
              {retour.avant && <button type="button" onClick={async () => { const avant = retour.avant!; if (await modifier((y) => changerPnj(y, x.id, () => avant))) setRetour(null); }}>{t(l, 'scAnnuler')}</button>}</div>
          )}
          <div className="grille g4">
            {[1, 5, 10].map((n) => <Touche key={n} rouge disabled={mort} label={t(l, 'blPerdus', { n })} onClick={() => retirer(x.id, n)}>−{n}</Touche>)}
            <Touche disabled={!mort && x.pv >= x.pvMax} onClick={() => appliquer(x.id, soignerPnj, () => t(l, 'blSoigne', { n: 1 }))}>+1</Touche>
          </div>
          {x.paMax > 0 && (
            <form className="coup" onSubmit={(e) => { e.preventDefault(); if (Number(coup)) encaisser(x.id, Number(coup)); }}>
              <label htmlFor="coup-pnj">{t(l, 'scCoup', { pa: x.pa })}</label>
              <div>
                <input id="coup-pnj" inputMode="numeric" autoComplete="off" value={coup} placeholder="24" onChange={(e) => setCoup(e.target.value.replace(/\D/g, '').slice(0, 3))} />
                <Touche on={aa} label={t(l, 'scAA')} onClick={() => setAa(!aa)}>AA</Touche>
                <button type="submit" className="touche ambre" disabled={!Number(coup) || mort}>{t(l, 'scAppliquer')}</button>
              </div>
            </form>
          )}
        </div>
        {x.notes && <ul className="notes-pnj">{x.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
        <div className="grille g2">
          <button type="button" className="btn discret" onClick={() => { raz(); setForm('modifier'); }}>{t(l, 'scModifier')}</button>
          <button type="button" className="btn danger" onClick={async () => {
            if (!suppr) { setSuppr(true); return; }
            if (await modifier((y) => changerPnj(y, x.id, () => null))) { raz(); setOuvert(''); }
          }}>{t(l, suppr ? 'scSurSupprimer' : 'scSupprimer')}</button>
        </div>
      </div>
    );
  };

  const groupe = (genre: GenrePnj, titre: string) => {
    const liste = c.pnj.filter((x) => x.genre === genre);
    return liste.length > 0 && (
      <section className="groupe">
        <h2>{titre} · {liste.length}</h2>
        {liste.map((x) => (
          <article id={`pnj-${x.id}`} key={x.id} className={`pnj ${x.genre}${horsCombat(x) ? ' mort' : ''}`}>
            <button type="button" className="pnj-tete" aria-expanded={x.id === ouvert} onClick={() => ouvrir(x.id)}>
              <Signal genre={x.genre} />
              <span className="pnj-nom"><b>{x.nom}</b>
                <small>{horsCombat(x) ? t(l, 'scHorsCombat') : [x.combat !== undefined && `C ${x.combat}`, x.instinct !== undefined && `I ${x.instinct}`, x.attaque && `${x.attaque.nom} ${x.attaque.degats}${x.attaque.aa ? ' AA' : ''}`].filter(Boolean).join(' · ') || x.lieu}</small></span>
              <span className="fleche" aria-hidden="true">{x.id === ouvert ? '▴' : '▾'}</span>
            </button>
            <div className="jauges pnj-jauges">
              <Jauge nom={t(l, 'pv')} v={x.pv} max={x.pvMax} alerte={x.pv <= x.pvMax / 3} />
              <Jauge nom={t(l, 'scBless')} v={x.blessures} max={x.blessuresMax} rouge />
              {x.paMax > 0 && <Jauge nom={t(l, 'scPA')} v={x.pa} max={x.paMax} />}
            </div>
            <p className="court">{x.id !== ouvert && x.signe ? x.signe : x.court}{x.lieu && x.id === ouvert ? ` (${x.lieu})` : ''}</p>
            {x.id === ouvert && detail(x)}
          </article>
        ))}
      </section>
    );
  };

  return (
    <>
      <MotifHex />
      {form === 'nouveau'
        ? <FormPnj onFermer={() => setForm('')} onValider={ajouter} />
        : (
          <div className="grille g2 ajouts">
            <button type="button" className="btn" onClick={() => { raz(); setOuvert(''); setForm('nouveau'); }}>+ {t(l, 'scFicheVierge')}</button>
            {s.modeles.map((m) => <button type="button" className="btn" key={m.id} onClick={() => ajouter(depuisModele(m, c, `m-${Date.now()}`))}>+ {m.nom.toUpperCase()}</button>)}
          </div>
        )}
      {c.pnj.length === 0 && <p className="note">{t(l, 'scVidePnj')}</p>}
      {groupe('menace', t(l, 'scMenaces'))}
      {groupe('pnj', t(l, 'scPNJ'))}
      {c.pnj.some((x) => x.pv < x.pvMax || x.blessures > 0 || x.pa < x.paMax) && (
        <button type="button" className="btn discret" onClick={() => { raz(); const ids = c.pnj.map((x) => x.id); modifier((y) => ids.reduce((z, id) => changerPnj(z, id, remettreEnForme), y)); }}>{t(l, 'scRemettre')}</button>
      )}
      {p && (p.combat !== undefined || p.instinct !== undefined || p.attaque) && !horsCombat(p) && !form && (
        <div className={`console-fixe${carac || lance ? ' ouverte' : ''}`}>
          <Pupitre lance={lance} ligne={ligne} pret={!!carac} l={l} />
          {(carac || lance) && (
            <>
              <div className="grille g3 options-jet">
                <Touche on={plus} disabled={!carac} onClick={() => setPlus(!plus)}>{t(l, 'scAvant')}</Touche>
                <Touche on={moins} disabled={!carac} onClick={() => setMoins(!moins)}>{t(l, 'scDesav')}</Touche>
                {p.attaque && <Touche className="degats" onClick={degats}>{t(l, 'blDegats')} {p.attaque.degats}</Touche>}
              </div>
              <div className="barre-entree"><button type="button" className="touche entree" disabled={!carac} onClick={entree}>{t(l, 'entree')}</button></div>
            </>
          )}
        </div>
      )}
    </>
  );
}
