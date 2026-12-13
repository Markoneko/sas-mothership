import { useEffect, useState } from 'react';
import { ARMES_MAX, OBJETS_MAX, ajouterNote, borner, type Arme, type Fiche } from '../core/fiche';
import { COMPETENCES } from '../core/competences';
import type { ModifFiche } from '../data/equipage';
import { nomCompetence, t, type Langue } from './langue';

const date = (l: Langue, ms: number) =>
  new Date(ms).toLocaleString(l === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const ARME_VIDE: Arme = { nom: '', degats: '', competence: '', munitions: 0, max: 0 };

/** Croix de suppression avec confirmation (recette creation-guidee) : × puis « Supprimer ? OUI ». */
function Supprimer({ l, label, onOui }: { l: Langue; label: string; onOui: () => void }) {
  const [demande, setDemande] = useState(false);
  useEffect(() => {
    if (!demande) return;
    const m = setTimeout(() => setDemande(false), 4000);
    return () => clearTimeout(m);
  }, [demande]);
  if (!demande) return <button type="button" className="croix" aria-label={label} onClick={() => setDemande(true)}>×</button>;
  return (
    <span className="confirmer">
      {t(l, 'supprimer')}
      <button type="button" className="oui" onClick={() => { setDemande(false); onOui(); }}>{t(l, 'oui')}</button>
      <button type="button" className="croix" onClick={() => setDemande(false)}>{t(l, 'non')}</button>
    </span>
  );
}

/** Matériel et journal (capacité « fiche-personnage ») : objets, armes, trinket, patch, notes datées. */
export function Materiel({ f, l, onModif, onRetour }: { f: Fiche; l: Langue; onModif: (m: ModifFiche) => void; onRetour: () => void }) {
  const [objet, setObjet] = useState({ nom: '', detail: '', pa: '' });
  const [arme, setArme] = useState<Arme>(ARME_VIDE);
  const [note, setNote] = useState('');
  const [trinket, setTrinket] = useState(f.trinket);
  const [patch, setPatch] = useState(f.patch);
  // Les formulaires d'ajout restent repliés derrière un « + » (recette R18 : page plus légère).
  const [ouvert, setOuvert] = useState<'' | 'objet' | 'arme'>('');
  const basculer = (x: 'objet' | 'arme') => setOuvert(ouvert === x ? '' : x);
  const plus = (x: 'objet' | 'arme', label: string) => (
    <button type="button" className={`touche plus${ouvert === x ? ' on' : ''}`} aria-label={label} title={label} aria-expanded={ouvert === x}
      onClick={() => basculer(x)}>+</button>
  );

  const ajouterObjet = () => {
    if (!objet.nom.trim()) return;
    // Une armure garde ses points d'armure dans la précision (« PA 7 ») : elle s'affiche alors sous les armes.
    const pa = Number(objet.pa);
    const detail = [pa > 0 ? `PA ${pa}` : '', objet.detail.trim()].filter(Boolean).join(' · ').slice(0, 20);
    onModif({ materiel: [...f.materiel, { nom: objet.nom.trim(), detail }].slice(0, OBJETS_MAX) });
    setObjet({ nom: '', detail: '', pa: '' });
    setOuvert('');
  };
  const ajouterArme = () => {
    if (!arme.nom.trim()) return;
    const max = borner(arme.max, 0, 999);
    onModif({ armes: [...f.armes, { ...arme, nom: arme.nom.trim(), degats: arme.degats.trim(), max, munitions: max }].slice(0, ARMES_MAX) });
    setArme(ARME_VIDE);
    setOuvert('');
  };
  const munitions = (i: number, delta: number) =>
    onModif({ armes: f.armes.map((a, k) => (k === i ? { ...a, munitions: borner(a.munitions + delta, 0, a.max) } : a)) });
  const noter = () => { onModif({ journal: ajouterNote(f.journal, note) }); setNote(''); };

  return (
    <section className="fiche materiel">
      <div className="entete-ecran">
        <button type="button" className="touche retour" onClick={onRetour}>{t(l, 'retourFiche')}</button>
        <h2 className="titre-ecran">{t(l, 'materielTitre')}</h2>
      </div>

      <div className="titre-section"><h2>{t(l, 'materiel')}</h2>{plus('objet', t(l, 'ajouterObjet'))}</div>
      <ul className="objets">
        {f.materiel.map((o, i) => (
          <li key={`${o.nom}-${i}`}><span>{o.nom}</span><span className="detail">{o.detail}</span>
            <Supprimer l={l} label={`${t(l, 'retirer')} ${o.nom}`} onOui={() => onModif({ materiel: f.materiel.filter((_, k) => k !== i) })} /></li>
        ))}
      </ul>
      {ouvert === 'objet' && <form className="ajout" onSubmit={(e) => { e.preventDefault(); ajouterObjet(); }}>
        <input placeholder={t(l, 'objet')} value={objet.nom} maxLength={40} onChange={(e) => setObjet({ ...objet, nom: e.target.value })} />
        <input className="court" placeholder={t(l, 'detail')} value={objet.detail} maxLength={12} onChange={(e) => setObjet({ ...objet, detail: e.target.value })} />
        <input className="pa" inputMode="numeric" placeholder="PA" aria-label={t(l, 'pointsArmure')} title={t(l, 'pointsArmure')} value={objet.pa}
          onChange={(e) => setObjet({ ...objet, pa: e.target.value.replace(/[^0-9]/g, '').slice(0, 2) })} />
        <button className="btn" type="submit">{t(l, 'ajouter')}</button>
      </form>}

      <div className="titre-section"><h2>{t(l, 'armes')}</h2>{plus('arme', t(l, 'ajouterArme'))}</div>
      <ul className="objets">
        {f.armes.map((a, i) => (
          <li key={`${a.nom}-${i}`}>
            <span>{a.nom} <small>{a.degats}{a.competence ? ` · ${nomCompetence(l, a.competence)}` : ''}</small></span>
            {a.max > 0 && (
              <span className="munitions">
                <button type="button" onClick={() => munitions(i, -1)} aria-label="-1">–</button>
                {a.munitions}/{a.max}
                <button type="button" onClick={() => munitions(i, +1)} aria-label="+1">+</button>
              </span>
            )}
            <Supprimer l={l} label={`${t(l, 'retirer')} ${a.nom}`} onOui={() => onModif({ armes: f.armes.filter((_, k) => k !== i) })} />
          </li>
        ))}
      </ul>
      {ouvert === 'arme' && <form className="nouvelle-arme" onSubmit={(e) => { e.preventDefault(); ajouterArme(); }}>
        <span className="note">{t(l, 'nouvelleArme')}</span>
        <input placeholder={l === 'en' ? 'Assault rifle' : "Fusil d'assaut"} value={arme.nom} maxLength={40} onChange={(e) => setArme({ ...arme, nom: e.target.value })} />
        <div className="ligne">
          <label>{t(l, 'degats')}<input value={arme.degats} maxLength={20} placeholder="2d10" onChange={(e) => setArme({ ...arme, degats: e.target.value })} /></label>
          <label>{t(l, 'chargeur')}<input type="number" inputMode="numeric" min={0} max={999} value={arme.max}
            onChange={(e) => setArme({ ...arme, max: borner(e.target.value, 0, 999) })} /></label>
        </div>
        <label>{t(l, 'competenceArme')}
          <select value={arme.competence} onChange={(e) => setArme({ ...arme, competence: e.target.value })}>
            <option value="">— {t(l, 'aucune')} —</option>
            {COMPETENCES.map((c) => <option key={c.id} value={c.id}>{nomCompetence(l, c.id)}</option>)}
          </select>
        </label>
        <button className="btn" type="submit">{t(l, 'ajouter')}</button>
      </form>}

      <div className="deux-cases">
        <label className="case-verte">{t(l, 'trinket')}
          <input value={trinket} maxLength={80} onChange={(e) => setTrinket(e.target.value)} onBlur={() => trinket !== f.trinket && onModif({ trinket })} />
        </label>
        <label className="case-verte">{t(l, 'patch')}
          <input value={patch} maxLength={80} onChange={(e) => setPatch(e.target.value)} onBlur={() => patch !== f.patch && onModif({ patch })} />
        </label>
      </div>

      <h2>{t(l, 'journal')}</h2>
      <form className="nouvelle-note" onSubmit={(e) => { e.preventDefault(); noter(); }}>
        <label className="note">{t(l, 'nouvelleNote')}
          <textarea rows={3} value={note} maxLength={300} onChange={(e) => setNote(e.target.value)} />
        </label>
        <button className="btn" type="submit" disabled={!note.trim()}>{t(l, 'noter')}</button>
      </form>
      <ol className="journal">
        {f.journal.map((n, i) => (
          <li key={`${n.heure}-${i}`}><small>{date(l, n.heure)}</small>
            <Supprimer l={l} label={t(l, 'retirer')} onOui={() => onModif({ journal: f.journal.filter((_, k) => k !== i) })} />
            <br />{n.texte}</li>
        ))}
      </ol>
    </section>
  );
}
