import { useEffect, useState } from 'react';
import {
  ARMES_MAX, ARMURES_MAX, OBJETS_MAX, PORTEES, ajouterNote, borner,
  type Arme, type Armure, type Fiche, type Objet, type Portee,
} from '../core/fiche';
import { COMPETENCES } from '../core/competences';
import {
  armeAffichee, armeDuCatalogue, armureAffichee, armureDuCatalogue, chercher, descriptionObjet, objetAffiche, objetDuCatalogue, payer, trinketAffiche, type Ligne,
} from '../core/equipement';
import type { ModifFiche } from '../data/mission';
import { nomCompetence, nomPortee, t, type Langue } from './langue';
import { useTraductions } from './useCatalogue';

const date = (l: Langue, ms: number) =>
  new Date(ms).toLocaleString(l === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

const ARME_VIDE: Arme = { nom: '', degats: '', competence: '', munitions: 0, max: 0, portee: '', blessure: '', special: '', aa: false };
const ARMURE_VIDE: Armure = { nom: '', pa: 0, rd: 0, lourde: false, o2: '', special: '', porte: false, detruite: false };
const OBJET_VIDE: Objet = { nom: '', detail: '' };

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

/** Liste du catalogue avec recherche : choisir une ligne pré-remplit le formulaire. */
function ListeCatalogue<T extends Ligne>({ lignes, l, info, onChoisir }: {
  lignes: readonly T[] | null | undefined; l: Langue; info: (x: T) => string; onChoisir: (x: T) => void;
}) {
  const [q, setQ] = useState('');
  if (lignes === undefined) return <p className="note">{t(l, 'catalogueLecture')}</p>;
  if (lignes === null) return <p className="note">{t(l, 'catalogueAbsent')}</p>;
  return (
    <div className="catalogue">
      <small>{t(l, 'catalogue')}</small>
      <input type="search" placeholder={t(l, 'chercher')} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t(l, 'chercher')} />
      <ul>
        {chercher(lignes, q).map((x) => (
          <li key={x.id}><button type="button" onClick={() => onChoisir(x)}>
            <span>{x.nom[l]}</span><small>{info(x)}</small><small className="cout">{x.cout} cr</small>
          </button></li>
        ))}
      </ul>
      <small>{t(l, 'ouSaisie')}</small>
    </div>
  );
}

/** Case « payer » (option C) : retire le coût des crédits à l'ajout ; grisée sans assez de crédits. */
function CasePayer({ l, credits, cout, coche, onCoche }: { l: Langue; credits: number; cout: number | null; coche: boolean; onCoche: (b: boolean) => void }) {
  if (cout === null || cout <= 0) return null;
  const reste = payer(credits, cout);
  return (
    <label className="coche">
      <input type="checkbox" checked={coche && reste !== null} disabled={reste === null} onChange={(e) => onCoche(e.target.checked)} />
      {reste === null ? t(l, 'pasAssez', { c: credits }) : t(l, 'payer', { c: cout, r: reste })}
    </label>
  );
}

/** Texte court qui passe à la ligne : la case grandit avec lui (retour de séance du 24 déc.). Entrée valide, sans saut de ligne. */
function TexteLong({ valeur, onChange, onFin }: { valeur: string; onChange: (v: string) => void; onFin: () => void }) {
  return (
    <span className="texte-long" data-texte={valeur}>
      <textarea rows={1} value={valeur} maxLength={80} onChange={(e) => onChange(e.target.value.replace(/\n/g, ' '))} onBlur={onFin}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }} />
    </span>
  );
}

type Section = '' | 'objet' | 'arme' | 'armure';

/** Matériel et journal (capacités « fiche-personnage », « equipement ») : objets, armes, armures, trinket, patch, notes. */
export function Materiel({ f, l, lecture = false, onModif, onRetour }: {
  f: Fiche; l: Langue; onModif: (m: ModifFiche) => void; onRetour: () => void;
  /** PJ mort : tout se consulte, rien ne se modifie. */
  lecture?: boolean;
}) {
  const { cat, dico } = useTraductions();
  const [objet, setObjet] = useState<Objet>(OBJET_VIDE);
  const [arme, setArme] = useState<Arme>(ARME_VIDE);
  const [armure, setArmure] = useState<Armure>(ARMURE_VIDE);
  const [prix, setPrix] = useState<number | null>(null);
  const [paye, setPaye] = useState(false);
  const [voir, setVoir] = useState(-1);
  const [note, setNote] = useState('');
  // Trinket et patch tirés dans les tables suivent la langue tant que le joueur ne les modifie pas.
  const trinketVu = trinketAffiche(f, 'trinket', l, dico), patchVu = trinketAffiche(f, 'patch', l, dico);
  const [trinket, setTrinket] = useState(trinketVu);
  const [patch, setPatch] = useState(patchVu);
  useEffect(() => { setTrinket(trinketVu); setPatch(patchVu); }, [trinketVu, patchVu]);
  // Les formulaires d'ajout restent repliés derrière un « + » (recette R18 : page plus légère).
  const [ouvert, setOuvert] = useState<Section>('');
  const fermer = () => { setOuvert(''); setPrix(null); setPaye(false); setObjet(OBJET_VIDE); setArme(ARME_VIDE); setArmure(ARMURE_VIDE); };
  const basculer = (x: Section) => { const o = ouvert === x ? '' : x; fermer(); setOuvert(o); };
  const plus = (x: Section, label: string) => (
    <button type="button" className={`touche plus${ouvert === x ? ' on' : ''}`} aria-label={label} title={label} aria-expanded={ouvert === x}
      onClick={() => basculer(x)}>+</button>
  );
  const choisi = (cout: number) => { setPrix(cout); setPaye(false); };
  /** Crédits après achat, si la case « payer » est cochée et que le PJ a de quoi. */
  const achat = (): Partial<Fiche> => {
    const r = paye && prix ? payer(f.credits, prix) : null;
    return r === null ? {} : { credits: r };
  };
  // Matériel et armures s'écrivent toujours ensemble : les anciennes armures « PA n » quittent le matériel
  // au moment où la liste des armures est enregistrée (voir lireEquipement dans src/core/fiche.ts).
  const equip = (m: Partial<Pick<Fiche, 'materiel' | 'armures' | 'credits'>>) =>
    onModif({ materiel: f.materiel, armures: f.armures, ...m });

  const ajouterObjet = () => {
    if (!objet.nom.trim()) return;
    equip({ materiel: [...f.materiel, { ...objet, nom: objet.nom.trim(), detail: objet.detail.trim() }].slice(0, OBJETS_MAX), ...achat() });
    fermer();
  };
  const ajouterArme = () => {
    if (!arme.nom.trim()) return;
    const max = borner(arme.max, 0, 999);
    onModif({ armes: [...f.armes, { ...arme, nom: arme.nom.trim(), degats: arme.degats.trim(), max, munitions: max }].slice(0, ARMES_MAX), ...achat() });
    fermer();
  };
  const ajouterArmure = () => {
    if (!armure.nom.trim()) return;
    equip({ armures: [...f.armures, { ...armure, nom: armure.nom.trim() }].slice(0, ARMURES_MAX), ...achat() });
    fermer();
  };
  const majArme = (i: number, m: Partial<Arme>) => onModif({ armes: f.armes.map((a, k) => (k === i ? { ...a, ...m } : a)) });
  const majArmure = (i: number, m: Partial<Armure>) => equip({ armures: f.armures.map((a, k) => (k === i ? { ...a, ...m } : a)) });
  const noter = () => { onModif({ journal: ajouterNote(f.journal, note) }); setNote(''); };
  const payerCase = <CasePayer l={l} credits={f.credits} cout={prix} coche={paye} onCoche={setPaye} />;

  return (
    <section className="fiche materiel">
      <div className="entete-ecran">
        <button type="button" className="touche retour" onClick={onRetour}>{t(l, 'retourFiche')}</button>
        <h2 className="titre-ecran">{t(l, 'materielTitre')}</h2>
      </div>
      <fieldset className="sans-cadre" disabled={lecture}>

      <div className="titre-section"><h2>{t(l, 'materiel')}</h2>{plus('objet', t(l, 'ajouterObjet'))}</div>
      {ouvert === 'objet' && <form className="formulaire" onSubmit={(e) => { e.preventDefault(); ajouterObjet(); }}>
        <span className="note">{t(l, 'nouvelObjet')}</span>
        <ListeCatalogue lignes={cat && cat.objets} l={l} info={(x) => x.description[l]}
          onChoisir={(x) => { setObjet(objetDuCatalogue(x, l)); choisi(x.cout); }} />
        {objet.ref && <p className="description">{descriptionObjet(cat ?? null, objet, l)}</p>}
        <div className="ajout">
          <input placeholder={t(l, 'objet')} value={objet.nom} maxLength={40} onChange={(e) => setObjet({ ...objet, nom: e.target.value })} />
          <input className="court" placeholder={t(l, 'detail')} value={objet.detail} maxLength={20} onChange={(e) => setObjet({ ...objet, detail: e.target.value })} />
        </div>
        {payerCase}
        <button className="btn" type="submit">{t(l, 'ajouter')}</button>
      </form>}
      <ul className="objets">
        {f.materiel.map((x, i) => {
          const o = objetAffiche(cat, x, l, dico);
          const desc = descriptionObjet(cat ?? null, o, l);
          return (
            <li key={`${o.nom}-${i}`} className={desc ? 'avec-description' : ''}>
              <span>{desc ? <button type="button" className="lien-objet" title={t(l, 'descriptionVoir')} aria-expanded={voir === i}
                onClick={() => setVoir(voir === i ? -1 : i)}>{o.nom} ▾</button> : o.nom}</span>
              <span className="detail">{o.detail}</span>
              <Supprimer l={l} label={`${t(l, 'retirer')} ${o.nom}`} onOui={() => equip({ materiel: f.materiel.filter((_, k) => k !== i) })} />
              {voir === i && desc && <p className="description">{desc}</p>}
            </li>
          );
        })}
      </ul>

      <div className="titre-section"><h2>{t(l, 'armes')}</h2>{plus('arme', t(l, 'ajouterArme'))}</div>
      {ouvert === 'arme' && <form className="formulaire nouvelle-arme" onSubmit={(e) => { e.preventDefault(); ajouterArme(); }}>
        <span className="note">{t(l, 'nouvelleArme')}</span>
        <ListeCatalogue lignes={cat && cat.armes} l={l} info={(x) => `${x.degats} · ${nomPortee(l, x.portee)}${x.coups ? ` · ${x.coups}` : ''}`}
          onChoisir={(x) => { setArme(armeDuCatalogue(x, l)); choisi(x.cout); }} />
        <input placeholder={l === 'en' ? 'Assault rifle' : "Fusil d'assaut"} value={arme.nom} maxLength={40} onChange={(e) => setArme({ ...arme, nom: e.target.value })} />
        <div className="ligne">
          <label>{t(l, 'degats')}<input value={arme.degats} maxLength={20} placeholder="2d10" onChange={(e) => setArme({ ...arme, degats: e.target.value })} /></label>
          <label>{t(l, 'chargeur')}<input type="number" inputMode="numeric" min={0} max={999} value={arme.max}
            onChange={(e) => setArme({ ...arme, max: borner(e.target.value, 0, 999) })} /></label>
        </div>
        <div className="ligne">
          <label>{t(l, 'portee')}
            <select value={arme.portee ?? ''} onChange={(e) => setArme({ ...arme, portee: e.target.value as Portee })}>
              <option value="">—</option>
              {PORTEES.map((p) => <option key={p} value={p}>{nomPortee(l, p)}</option>)}
            </select>
          </label>
          <label>{t(l, 'blessure')}<input value={arme.blessure ?? ''} maxLength={40} onChange={(e) => setArme({ ...arme, blessure: e.target.value })} /></label>
        </div>
        <label>{t(l, 'special')}<input value={arme.special ?? ''} maxLength={120} onChange={(e) => setArme({ ...arme, special: e.target.value })} /></label>
        <label className="coche"><input type="checkbox" checked={!!arme.aa} onChange={(e) => setArme({ ...arme, aa: e.target.checked })} />{t(l, 'aa')}</label>
        <label>{t(l, 'competenceArme')}
          <select value={arme.competence} onChange={(e) => setArme({ ...arme, competence: e.target.value })}>
            <option value="">— {t(l, 'aucune')} —</option>
            {COMPETENCES.map((c) => <option key={c.id} value={c.id}>{nomCompetence(l, c.id)}</option>)}
          </select>
        </label>
        {payerCase}
        <button className="btn" type="submit">{t(l, 'ajouter')}</button>
      </form>}
      <ul className="objets">
        {f.armes.map((x) => armeAffichee(cat, x, l, dico)).map((a, i) => (
          <li key={`${a.nom}-${i}`} className="ligne-arme">
            <span>{a.nom} <small>{[a.degats, a.aa ? 'AA' : '', nomPortee(l, a.portee), a.blessure, a.competence ? nomCompetence(l, a.competence) : ''].filter(Boolean).join(' · ')}</small>
              {a.special && <small className="special">{a.special}</small>}</span>
            {a.max > 0 && (
              <span className="munitions">
                <button type="button" onClick={() => majArme(i, { munitions: borner(a.munitions - 1, 0, a.max) })} aria-label="-1">–</button>
                {a.munitions}/{a.max}
                <button type="button" onClick={() => majArme(i, { munitions: borner(a.munitions + 1, 0, a.max) })} aria-label="+1">+</button>
                <button type="button" className="recharger" disabled={a.munitions === a.max} onClick={() => majArme(i, { munitions: a.max })}>{t(l, 'recharger')}</button>
              </span>
            )}
            <Supprimer l={l} label={`${t(l, 'retirer')} ${a.nom}`} onOui={() => onModif({ armes: f.armes.filter((_, k) => k !== i) })} />
          </li>
        ))}
      </ul>

      <div className="titre-section"><h2>{t(l, 'armures')}</h2>{plus('armure', t(l, 'ajouterArmure'))}</div>
      {ouvert === 'armure' && <form className="formulaire nouvelle-arme" onSubmit={(e) => { e.preventDefault(); ajouterArmure(); }}>
        <span className="note">{t(l, 'nouvelleArmure')}</span>
        <ListeCatalogue lignes={cat && cat.armures} l={l} info={(x) => `${t(l, 'pa')} ${x.pa}${x.rd ? ` · ${t(l, 'rd')} ${x.rd}` : ''}`}
          onChoisir={(x) => { setArmure(armureDuCatalogue(x, l)); choisi(x.cout); }} />
        <input placeholder={l === 'en' ? 'Vaccsuit' : 'Combinaison spatiale'} value={armure.nom} maxLength={40} onChange={(e) => setArmure({ ...armure, nom: e.target.value })} />
        <div className="ligne trois">
          <label>{t(l, 'pa')}<input type="number" inputMode="numeric" min={0} max={99} value={armure.pa} onChange={(e) => setArmure({ ...armure, pa: borner(e.target.value, 0, 99) })} /></label>
          <label>{t(l, 'rd')}<input type="number" inputMode="numeric" min={0} max={99} value={armure.rd} onChange={(e) => setArmure({ ...armure, rd: borner(e.target.value, 0, 99) })} /></label>
          <label>{t(l, 'o2')}<input value={armure.o2} maxLength={20} onChange={(e) => setArmure({ ...armure, o2: e.target.value })} /></label>
        </div>
        <label className="coche"><input type="checkbox" checked={armure.lourde} onChange={(e) => setArmure({ ...armure, lourde: e.target.checked })} />{t(l, 'lourde')}</label>
        <label>{t(l, 'special')}<input value={armure.special} maxLength={120} onChange={(e) => setArmure({ ...armure, special: e.target.value })} /></label>
        {payerCase}
        <button className="btn" type="submit">{t(l, 'ajouter')}</button>
      </form>}
      <ul className="objets">
        {f.armures.map((x) => armureAffichee(cat, x, l, dico)).map((a, i) => (
          <li key={`${a.nom}-${i}`} className={`ligne-armure${a.detruite ? ' detruite' : ''}`}>
            <span>{a.nom} <small>{[`${t(l, 'pa')} ${a.pa}`, a.rd ? `${t(l, 'rd')} ${a.rd}` : '', a.o2 && `${t(l, 'o2')} ${a.o2}`, a.lourde ? t(l, 'lourde') : ''].filter(Boolean).join(' · ')}</small>
              {a.special && <small className="special">{a.special}</small>}</span>
            <span className="coches">
              <label className="coche"><input type="checkbox" checked={a.porte} onChange={(e) => majArmure(i, { porte: e.target.checked })} />{t(l, 'porte')}</label>
              <label className="coche"><input type="checkbox" checked={a.detruite} onChange={(e) => majArmure(i, { detruite: e.target.checked })} />{t(l, 'detruite')}</label>
            </span>
            <Supprimer l={l} label={`${t(l, 'retirer')} ${a.nom}`} onOui={() => equip({ armures: f.armures.filter((_, k) => k !== i) })} />
          </li>
        ))}
      </ul>

      <div className="deux-cases">
        <label className="case-verte">{t(l, 'trinket')}
          <TexteLong valeur={trinket} onChange={setTrinket} onFin={() => trinket !== trinketVu && onModif({ trinket })} />
        </label>
        <label className="case-verte">{t(l, 'patch')}
          <TexteLong valeur={patch} onChange={setPatch} onFin={() => patch !== patchVu && onModif({ patch })} />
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
      </fieldset>
    </section>
  );
}
