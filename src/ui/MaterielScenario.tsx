// Onglet MATÉRIEL du Warden (capacité « scenario ») : il touche un objet, puis le PJ qui le reçoit.
// En vert, ce qu'il est seul à voir : vrai nom, effet, cachette.
import { useState } from 'react';
import { lancerDegats } from '../core/equipement';
import { ajouterPiece, nomPiece, retirerPiece, type Chapitre, type Piece, type Scenario } from '../core/scenario';
import type { Personnage } from '../data/mission';
import { donner, reveler } from '../data/scenario';
import { t, useLangue } from './langue';
import type { ModifierScenario } from './Scenario';
import { useCatalogue } from './useCatalogue';

const VIDE = { nom: '', vu: '', note: '', detail: '', degats: '', pa: '' };

function FormPiece({ onValider, onFermer }: { onValider: (p: Piece) => void; onFermer: () => void }) {
  const l = useLangue();
  const [v, setV] = useState(VIDE);
  const [erreur, setErreur] = useState('');
  const champ = (k: keyof typeof v, label: string, ex: string, max = 40) => (
    <label className="champ">{label}<input value={v[k]} maxLength={max} placeholder={ex} autoComplete="off" inputMode={k === 'pa' ? 'numeric' : undefined}
      onChange={(e) => { setErreur(''); setV({ ...v, [k]: k === 'pa' ? e.target.value.replace(/\D/g, '').slice(0, 2) : e.target.value }); }} /></label>
  );
  function creer() {
    const x = Object.fromEntries(Object.entries(v).map(([k, y]) => [k, y.trim() || undefined])) as Partial<Record<keyof typeof v, string>>;
    if (!x.nom) { setErreur(t(l, 'scManqueNom')); return; }
    if (x.degats && !lancerDegats(x.degats, 0)) { setErreur(t(l, 'scDegatsIllisibles')); return; }
    onValider({ id: `a-${Date.now()}`, ...x, nom: x.nom, pa: Number(x.pa) || undefined });
  }
  return (
    <form className="form-pnj" onSubmit={(e) => { e.preventDefault(); creer(); }}>
      <h2>{t(l, 'scNouvelObjet')}</h2>
      {champ('nom', t(l, 'scVraiNom'), t(l, 'scExNom'))}
      {champ('vu', t(l, 'scNomVu'), t(l, 'scExVu'))}
      {champ('detail', t(l, 'scPrecision'), 'x2', 20)}
      <div className="champ-warden">{champ('note', t(l, 'scNoteWarden'), '', 300)}</div>
      <div className="grille g2">{champ('degats', t(l, 'scDegatsArme'), '2d10', 20)}{champ('pa', t(l, 'scPAArmure'), '5')}</div>
      {erreur && <p className="refus" role="alert">{erreur}</p>}
      <div className="grille g2">
        <button type="button" className="btn discret" onClick={onFermer}>{t(l, 'scAnnuler')}</button>
        <button type="submit" className="touche ambre">{t(l, 'scCreer')}</button>
      </div>
    </form>
  );
}

export function MaterielScenario({ s, c, missionId, pjs, modifier }: { s: Scenario; c: Chapitre; missionId: string; pjs: Personnage[]; modifier: ModifierScenario }) {
  const l = useLangue();
  const cat = useCatalogue();
  const [choisi, setChoisi] = useState('');
  const [form, setForm] = useState(false);
  const [retour, setRetour] = useState<{ texte: string; refus?: boolean } | null>(null);
  const [occupe, setOccupe] = useState(false);
  const vivants = pjs.filter((p) => !p.mort);
  const nom = (p: Piece) => (cat === undefined && p.ref ? '…' : nomPiece(p, cat, l));
  const nomsPJ = (ids: string[]) => ids.map((id) => pjs.find((p) => p.id === id)?.nom ?? t(l, 'scParti')).join(', ');

  /** Un geste à la fois : deux touchers rapides ne donnent pas l'objet deux fois. */
  async function geste(f: () => Promise<{ texte: string; refus?: boolean }>) {
    if (occupe) return;
    setOccupe(true);
    try { setRetour(await f()); setChoisi(''); } catch { setRetour({ texte: t(l, 'scRefus'), refus: true }); }
    setOccupe(false);
  }
  const offrir = (pieces: Piece[], a: Personnage[]) => geste(async () => {
    const refus = await donner(missionId, pieces, a.map((p) => p.id), cat ?? null);
    const pleins = Object.entries(refus).map(([id, x]) => t(l, 'scSansPlace', { n: nomsPJ([id]), o: x.map(nom).join(', ') }));
    if (pleins.length) return { texte: pleins.join(' '), refus: true };
    return { texte: t(l, 'scDonneA', { o: pieces.map(nom).join(', '), n: a.map((p) => p.nom).join(', ') }) };
  });
  const montrer = (p: Piece, avecNote: boolean) => geste(async () => {
    await reveler(missionId, p.id, avecNote, cat ?? null);
    return { texte: t(l, 'scRevele', { o: nom(p), n: nomsPJ(s.donnes[p.id] ?? []) }) };
  });

  const ligne = (p: Piece) => {
    const donnes = s.donnes[p.id] ?? [], connu = !p.vu || s.reveles.includes(p.id), noteDonnee = !p.note || s.notes.includes(p.id);
    const ouvert = p.id === choisi;
    return (
      <li key={p.id} className={ouvert ? 'on' : ''}>
        <button type="button" aria-expanded={ouvert} onClick={() => setChoisi(ouvert ? '' : p.id)}>
          <b className={connu ? '' : 'note-warden'}>{nom(p)}{p.detail ? ` (${p.detail})` : ''}</b>
          {p.note && <small className="note-warden">{p.note}</small>}
          {p.vu && <small>{connu ? t(l, 'scNomConnu') : t(l, 'scIlsVoient', { n: p.vu })}</small>}
          {donnes.length > 0 && <small className="deja">▸ {t(l, 'scDejaDonne', { n: nomsPJ(donnes) })}</small>}
        </button>
        {ouvert && (
          <div className="a-qui">
            <span>{t(l, vivants.length ? 'scDonnerA' : 'scAucunPJ')}</span>
            {vivants.map((pj) => <button type="button" key={pj.id} className="touche ambre" disabled={occupe} onClick={() => offrir([p], [pj])}>{pj.nom}</button>)}
            {vivants.length > 1 && <button type="button" className="touche" disabled={occupe} onClick={() => offrir([p], vivants)}>{t(l, 'scTous')}</button>}
            {donnes.length > 0 && !(connu && noteDonnee) && (
              <div className="reveler"><span>{t(l, 'scOntCompris')}</span>
                {!connu && <button type="button" className="touche" disabled={occupe} onClick={() => montrer(p, false)}>{t(l, 'scNomSeul')}</button>}
                {!noteDonnee && <button type="button" className="touche" disabled={occupe} onClick={() => montrer(p, true)}>{t(l, connu ? 'scVertSeul' : 'scNomEtVert')}</button>}
              </div>
            )}
            {p.id.startsWith('a-') && <button type="button" className="touche rouge" onClick={() => { modifier((x) => retirerPiece(x, p.id)); setChoisi(''); }}>{t(l, 'scSupprimer')}</button>}
          </div>
        )}
      </li>
    );
  };

  return (
    <>
      <p className="legende-warden">{t(l, 'scLegende')}</p>
      {retour && <p className={`retour-coup donne${retour.refus ? ' refus' : ''}`} role="status"><span>{retour.texte}</span></p>}
      {form ? <FormPiece onFermer={() => setForm(false)} onValider={async (p) => { if (await modifier((x) => ajouterPiece(x, c.id, p))) { setForm(false); setChoisi(p.id); } }} />
        : <button type="button" className="btn" onClick={() => setForm(true)}>+ {t(l, 'scNouvelObjet')}</button>}
      {c.materiel.length === 0 && <p className="note">{t(l, 'scVideMateriel')}</p>}
      {c.materiel.map((x) => (
        <section className="groupe" key={x.lieu}>
          <h2>{x.lieu || t(l, 'scMesAjouts')}</h2>
          {x.dotation && vivants.length > 0 && <button type="button" className="btn" disabled={occupe} onClick={() => offrir(x.pieces, vivants)}>{t(l, 'scDotation')}</button>}
          <ul className="pieces">{x.pieces.map(ligne)}</ul>
        </section>
      ))}
    </>
  );
}
