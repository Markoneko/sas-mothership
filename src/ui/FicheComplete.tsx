import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import {
  CLASSES, CREDITS_MAX, SAUVEGARDES, STATS, armuresPortees, borner, estStat, retirerStressEnTrop,
  type CaracCle, type ClasseCle, type Fiche,
} from '../core/fiche';
import { blessureAffichee, desavantageDe, type TablesBlessures } from '../core/blessures';
import { bonusCompetence, COMPETENCES } from '../core/competences';
import { armeAffichee, armureAffichee, jetDegats, modifierCredits } from '../core/equipement';
import { useTraductions } from './useCatalogue';
import {
  TABLE_VIDE, conditionAffichee, effetAffiche, lancerPanique, lancerRepos, pireSauvegarde, type TablePanique,
} from '../core/panique';
import {
  FACES_LIBRES, ajouterDe, chargeurVide, competenceDeLArme, formulePoignee, lancerJetPrepare, lancerPoignee, modeDuJet, modifierStress, nombreDes,
  paniqueAFaire, preparerJet, valeurCarac, type Jet, type Poignee, type Source,
} from '../core/rules';
import type { ModifFiche } from '../data/mission';
import { nomConfirme } from '../core/mission';
import { Arbre } from './Arbre';
import {
  dureeJet, PictoArbre, PictoCerveau, PictoTablette, Pupitre, Touche, verdict,
} from './Console';
import { EtatPortrait } from './EtatPortrait';
import { Materiel } from './Materiel';
import { nomCarac, nomClasse, nomCompetence, nomPortee, t, traumaEn, useLangue, type Langue } from './langue';
import { PanneauValeur } from './PanneauValeur';
import { PanneauDegats, SuitesBlessure, decrireBlessure, type OutilsMort } from './Degats';
import './fiche.css';

/** Source choisie en mode console : stat, sauvegarde, arme, jet de panique (cerveau) ou repos. */
type Choix = Source | { type: 'panique' } | { type: 'repos' } | { type: 'des' };
const idChoix = (c: Choix | null): string =>
  !c ? '' : c.type === 'carac' ? `carac:${c.cle}` : c.type === 'arme' ? `arme:${c.index}` : c.type;

const heure = (l: Langue, ms: number) => new Date(ms).toLocaleTimeString(l === 'en' ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit' });
const deux = (n: number) => String(n).padStart(2, '0');

/** Intitulé d'un jet de l'historique, traduit quand c'est possible. */
function nomJet(l: Langue, j: Jet): string {
  if (j.type === 'panique') return l === 'en' ? 'Panic' : 'Panique';
  if (j.type === 'repos') return `${t(l, 'repos')} (${j.cle ? nomCarac(l, j.cle) : ''})`;
  if (j.type === 'degats') return `${j.arme ?? j.nom} · ${t(l, 'degats').toLowerCase()} ${j.formule ?? ''}`;
  if (j.type === 'des') return `${t(l, 'desTitre')} ${j.formule ?? j.nom}`;
  const base = j.arme ? `${j.arme} (${nomCarac(l, j.cle ?? 'combat')})` : j.cle ? nomCarac(l, j.cle) : j.nom;
  return j.competence ? `${base} + ${nomCompetence(l, j.competence)}` : base;
}

function LigneJet({ j, l, table, blessures }: { j: Jet; l: Langue; table: TablePanique | null; blessures: TablesBlessures | null }) {
  const mode = j.mode === 'avantage' ? ' [+]' : j.mode === 'desavantage' ? ' [–]' : '';
  const des = j.des.length > 1 && <small> ({j.des.map(deux).join(', ')})</small>;
  if (j.type === 'blessure') {
    const b = decrireBlessure(l, blessures, j);
    return (
      <li className="ko">
        <small>{heure(l, j.heure)}</small> <b>{t(l, 'blBlessure')} · {blessures?.types.find((x) => x.id === j.blessure?.type)?.nom[l] ?? j.nom}</b> {j.n}
        {j.des.length > 1 && <small> ({j.des.join(', ')})</small>} · <span className="res">{b.gravite}</span>
        {[b.texte, ...b.notes].map((e) => <span key={e} className="effet">{e}</span>)}
      </li>
    );
  }
  if (j.type === 'degats' || j.type === 'des') return (
    <li className="degats">
      <small>{heure(l, j.heure)}</small> <b>{nomJet(l, j)}</b>{j.des.length > 0 && <small> ({j.des.join(' + ')})</small>} · <span className="res">{verdict(l, j)}</span>
    </li>
  );
  const contre = j.type === 'panique' ? `${t(l, 'contre')} ${t(l, 'stress').toLowerCase()} ${j.cible}` : `${t(l, 'contre')} ${j.cible}`;
  return (
    <li className={j.ok ? 'ok' : 'ko'}>
      <small>{heure(l, j.heure)}</small> <b>{nomJet(l, j)}</b>{mode} · {deux(j.n)} {contre}{des} · <span className="res">{verdict(l, j)}</span>
      {j.effets?.map((e) => <span key={e} className="effet">{e === TABLE_VIDE ? t(l, 'tableVide') : effetAffiche(table, e, l === 'en')}</span>)}
    </li>
  );
}

/** Jauge à segments : l'état du PJ se lit d'un coup d'œil. */
export function Jauge({ nom, v, max, min = 0, alerte = false, rouge = false, onClick, aide }: {
  nom: string; v: number; max: number;
  /** Segments marqués comme plancher (stress minimum). */
  min?: number; alerte?: boolean; rouge?: boolean;
  /** Rend la jauge touchable (noter des dégâts, changer le stress) ; `aide` dit à quoi sert le toucher. */
  onClick?: () => void; aide?: string;
}) {
  const l = useLangue();
  const contenu = (
    <>
      <small>{nom}</small><b>{v}</b><span>/{max}</span>
      <span className="segments" aria-hidden="true">{Array.from({ length: max }, (_, i) => <i key={i} className={i < v ? (i < min ? 'plein min' : 'plein') : ''} />)}</span>
    </>
  );
  const classe = `jauge${alerte ? ' alerte' : ''}${rouge ? ' rouge' : ''}${v === 0 ? ' zero' : ''}`;
  return onClick
    ? <button type="button" className={classe} onClick={onClick} aria-label={aide ?? t(l, 'jaugeDegats', { n: nom, v, max })}>{contenu}</button>
    : <div className={classe}>{contenu}</div>;
}

/**
 * Fiche d'un PJ sur une page, en mode console (capacités « fiche-personnage », « jets », « panique »),
 * commune au téléphone et au Comlink. Toucher une source de jet grise le reste ; ENTRÉE tire, enregistre,
 * puis les tubes nixie révèlent le résultat.
 */
export function FicheComplete({ f: vraie, table, blessures, portrait: vraiPortrait, glisser = false, jetMort, onModif, onSupprimer }: {
  f: Fiche; table: TablePanique | null; blessures: TablesBlessures | null; portrait?: string;
  /** Fiche ouverte par le Warden : lui seul lance et lit le jet de mort. */
  jetMort?: OutilsMort;
  /** Supprime le PJ (proposition supprimer-pj), après confirmation par le nom. */
  onSupprimer?: () => Promise<void>;
  /** Dans Miro : le portrait se glisse sur le tableau pour poser le pion. */
  glisser?: boolean;
  onModif: (m: ModifFiche) => void;
}) {
  const l = useLangue();
  const { cat, dico } = useTraductions();
  const [vue, setVue] = useState<'fiche' | 'edition' | 'materiel' | 'arbre'>('fiche');
  const [choix, setChoix] = useState<Choix | null>(null);
  const [avantage, setAvantage] = useState(false);
  const [desavantage, setDesavantage] = useState(false);
  const [comp, setComp] = useState('');
  const [lance, setLance] = useState<{ jet: Jet; id: number } | null>(null);
  const [voirTrauma, setVoirTrauma] = useState(false);
  const [choixTrop, setChoixTrop] = useState<CaracCle | ''>('');
  const [erreurDegats, setErreurDegats] = useState(false);
  const [poignee, setPoignee] = useState<Poignee>({});

  const [degatsOuvert, setDegatsOuvert] = useState(false);
  /** Panneau « augmenter / baisser » ouvert à la place du pupitre. */
  const [valeurOuverte, setValeurOuverte] = useState<'' | 'stress' | 'credits'>('');
  // Suspense : pendant l'animation d'un jet, la fiche montre encore l'état d'avant (stress, panique, derniers jets).
  // La base est déjà à jour ; seul l'affichage attend.
  const [gel, setGel] = useState<{ f: Fiche; portrait?: string } | null>(null);
  const [monte, setMonte] = useState<{ de: number; a: number } | null>(null);
  const [eclair, setEclair] = useState(false);
  const avant = useRef({ f: vraie, portrait: vraiPortrait });
  const f = gel?.f ?? vraie;
  const portrait = gel ? gel.portrait : vraiPortrait;
  const heureJet = vraie.jets[0]?.heure ?? 0;
  useLayoutEffect(() => {
    const a = avant.current;
    if (!heureJet || heureJet <= (a.f.jets[0]?.heure ?? 0)) return;
    setGel(a); setMonte(null);
    const m = setTimeout(() => {
      setGel(null);
      if (vraie.stress > a.f.stress) { setMonte({ de: a.f.stress, a: vraie.stress }); setEclair(true); }
    }, dureeJet(vraie.jets[0]));
    return () => { clearTimeout(m); setGel(null); };
  }, [heureJet]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { avant.current = { f: vraie, portrait: vraiPortrait }; });
  useEffect(() => { if (!eclair) return; const m = setTimeout(() => setEclair(false), 1500); return () => clearTimeout(m); }, [eclair]);

  // Une blessure attend son tirage (coup noté ici, par le Warden, ou page rechargée) : le panneau s'ouvre.
  // Si personne n'y a touché ici et que la blessure est tirée sur un autre écran, il se referme.
  const ouvertDoffice = useRef(false);
  useEffect(() => {
    if (vraie.aTirer > 0 && !vraie.mort) { if (!degatsOuvert) { ouvertDoffice.current = true; setDegatsOuvert(true); } }
    else if (ouvertDoffice.current) { ouvertDoffice.current = false; setDegatsOuvert(false); }
  }, [vraie.aTirer, vraie.mort]); // eslint-disable-line react-hooks/exhaustive-deps

  // Option A (jet-libre) : un jet arrivé d'un autre écran (téléphone ↔ Comlink) se rejoue dans les tubes.
  const dernier = vraie.jets[0];
  const vu = useRef(dernier?.heure ?? 0);
  useEffect(() => {
    if (!dernier || dernier.heure <= vu.current) return;
    vu.current = dernier.heure;
    if (lance?.jet.heure !== dernier.heure) setLance({ jet: dernier, id: Date.now() });
  }, [dernier?.heure]); // eslint-disable-line react-hooks/exhaustive-deps

  if (vue === 'materiel') return <Materiel f={f} l={l} lecture={!!f.mort} onModif={onModif} onRetour={() => setVue('fiche')} />;
  if (vue === 'arbre') return <Arbre acquises={f.competences} l={l} onRetour={() => setVue('fiche')} />;
  if (vue === 'edition') return <Edition f={f} l={l} onModif={onModif} onSupprimer={onSupprimer} onFin={() => setVue('fiche')} />;

  const aFaire = paniqueAFaire(f);
  const bloque = f.stressEnTrop > 0;
  const enConsole = !!choix;
  const pan = choix?.type === 'panique';
  const repos = choix?.type === 'repos';
  const avecCompetence = choix?.type === 'carac' || choix?.type === 'arme';
  const mode = modeDuJet(avantage, desavantage);

  /** Touche une source : l'enfonce, relâche la précédente ; retoucher la même quitte le mode console. */
  function choisir(c: Choix) {
    setPoignee({}); setMonte(null);
    if (idChoix(c) === idChoix(choix)) { setChoix(null); setAvantage(false); setDesavantage(false); setComp(''); setLance(null); return; }
    setChoix(c);
    setLance(null); setDegatsOuvert(false); setValeurOuverte('');
    // Une blessure gardée sur la fiche enfonce [–] toute seule ; le joueur peut la relâcher.
    setDesavantage(c.type === 'carac' ? desavantageDe(blessures, f, c.cle) : c.type === 'arme' ? desavantageDe(blessures, f, 'combat') : false);
    setErreurDegats(false);
    if (c.type === 'arme') setComp(competenceDeLArme(f, c.index));
    else if (c.type !== 'carac') setComp('');
  }

  const prepare = choix && (choix.type === 'carac' || choix.type === 'arme') ? preparerJet(f, choix, comp) : null;
  const modeTxt = mode === 'avantage' ? ' · [+]' : mode === 'desavantage' ? ' · [–]' : '';
  let ligne = t(l, 'choisirSource');
  if (pan) ligne = t(l, 'paniqueLigne', { s: f.stress }) + modeTxt;
  else if (repos) { const k = pireSauvegarde(f); ligne = t(l, 'reposLigne', { n: nomCarac(l, k), v: f.sauvegardes[k] }) + modeTxt; }
  else if (prepare && choix) {
    const src = choix.type === 'arme' ? `${armeAffichee(cat, f.armes[choix.index], l, dico).nom} (${nomCarac(l, prepare.cle)})` : nomCarac(l, prepare.cle);
    // Arme dont le PJ n'a pas la compétence : jet de Combat seul (livre), on le signale.
    const manque = choix.type === 'arme' && f.armes[choix.index]?.competence && !f.competences.includes(f.armes[choix.index].competence)
      ? ` (${t(l, 'sans')} ${nomCompetence(l, f.armes[choix.index].competence)})` : '';
    ligne = `${src} ${prepare.valeur}${prepare.competence ? ` + ${nomCompetence(l, prepare.competence)} ${prepare.bonus}` : manque}${modeTxt} → ${t(l, 'cible')} ${prepare.cible}`;
    // Option B : chargeur vide, pas de tir.
    if (choix.type === 'arme' && chargeurVide(f, choix.index)) ligne = t(l, 'chargeurVide');
  }
  if (choix?.type === 'des') ligne = nombreDes(poignee) ? formulePoignee(poignee) : t(l, 'desChoisir');
  else if (lance && !choix) ligne = lance.jet.type === 'blessure' ? t(l, 'blBlessure') : nomJet(l, lance.jet);
  if (lance?.jet.type === 'des') ligne = `${lance.jet.formule} : ${lance.jet.des.join(' + ')}`;
  if (lance?.jet.type === 'degats') {
    const j = lance.jet;
    ligne = t(l, 'degatsLigne', { a: j.arme ?? j.nom, f: `${j.formule ?? ''}${j.des.length ? ` = ${j.des.join(' + ')}` : ''}` });
  }
  const armeChoisie = choix?.type === 'arme' && f.armes[choix.index] ? armeAffichee(cat, f.armes[choix.index], l, dico) : undefined;

  /** Option A : lance les dégâts de l'arme enfoncée et les révèle dans les tubes. */
  function degats() {
    if (choix?.type !== 'arme') return;
    const m = jetDegats(vraie, choix.index);
    if (!m) { setErreurDegats(true); return; }
    onModif(m);
    setLance({ jet: m.jets[0], id: Date.now() });
  }

  /** Range le pupitre pour laisser la place à un panneau ; refusé pendant la révélation d'un jet. */
  function rangerPupitre(): boolean {
    if (gel) return false;
    setChoix(null); setLance(null); setMonte(null); setAvantage(false); setDesavantage(false); setComp(''); setDegatsOuvert(false); setValeurOuverte('');
    return true;
  }
  const ouvrirDegats = () => { if (rangerPupitre()) setDegatsOuvert(true); };
  const ouvrirValeur = (v: 'stress' | 'credits') => { if (rangerPupitre()) setValeurOuverte(v); };

  function entree() {
    if (!choix || !entreeOk || gel) return;
    let modif: ModifFiche;
    if (choix.type === 'des') {
      const m = lancerPoignee(f, poignee);
      if (!m) return;
      onModif(m);
      setLance({ jet: m.jets[0], id: Date.now() });
      setPoignee({});
      return;
    }
    if (choix.type === 'panique') modif = lancerPanique(f, table, mode);
    else if (choix.type === 'repos') modif = lancerRepos(f, mode);
    else if (prepare) modif = lancerJetPrepare(f, prepare, mode);
    else return;
    onModif(modif);
    setLance({ jet: modif.jets![0], id: Date.now() });
    // [+], [–] et compétence se relâchent ; la source reste enfoncée pour relancer ou changer.
    setAvantage(false); setDesavantage(false);
  }

  const traumaTexte = f.classe ? (l === 'en' ? traumaEn(f.classe) : CLASSES[f.classe].trauma) : '';
  const traumaVisible = voirTrauma || pan;
  const eteint = { className: `eteignable${enConsole ? ' eteint' : ''}`, inert: enConsole };
  // Un PJ mort ne lance plus rien (fiche en lecture seule, proposition supprimer-pj, option C).
  const mort = f.mort > 0;
  const dernierePanique = f.etat === 'panique' ? f.jets.find((j) => j.type === 'panique' && !j.ok && j.effets?.length) : undefined;
  const peutJeter = !bloque && !aFaire && !mort;
  // Un mort peut encore lancer des dés libres (jet de réanimation, recette jet-libre R8).
  const entreeOk = enConsole && !bloque && (!mort || choix?.type === 'des') && (!aFaire || pan) && !(choix?.type === 'arme' && chargeurVide(f, choix.index))
    && !(choix?.type === 'des' && nombreDes(poignee) === 0);

  // Avec une arme enfoncée, sa stat (Combat par défaut) s'enfonce aussi ; une autre stat la remplace
  // (recette catalogue-equipement). Une sauvegarde reste une autre source de jet.
  const statDeLArme = choix?.type === 'arme' ? choix.cle ?? 'combat' : null;
  const touchesCarac = (liste: typeof STATS | typeof SAUVEGARDES) => liste.map(([cle]) => (
    <Touche key={cle} className="carac" on={idChoix(choix) === `carac:${cle}` || statDeLArme === cle} disabled={!peutJeter}
      onClick={() => (choix?.type === 'arme' && estStat(cle)
        ? (setChoix({ ...choix, cle }), setLance(null), setDesavantage(desavantageDe(blessures, f, cle)))
        : choisir({ type: 'carac', cle }))}>
      <span>{nomCarac(l, cle)}</span><b>{valeurCarac(f, cle)}</b>
    </Touche>
  ));

  return (
    <section className={`fiche${enConsole ? ' en-console' : ''}${mort ? ' fiche-morte' : ''}${f.etat === 'panique' ? ' en-panique' : ''}`}>
      {mort && <div className="bandeau-mort">✝ {t(l, 'mortLe', { d: dateMort(l, f) })}</div>}
      <div className="entete">
        <div className="gauche">
          <div {...eteint}>
            <button type="button" className={`grand-portrait${mort ? ' mort' : ''}`} disabled={f.etat === 'panique' || mort}
              onClick={() => onModif({ etat: f.etat === 'action' ? 'normal' : 'action' })}
              aria-label={t(l, 'basculerPortrait')} title={t(l, glisser ? 'glisserPortrait' : 'basculerPortrait')}>
              {portrait ? <img src={portrait} alt={f.nom} className={glisser ? 'miro-draggable' : undefined} data-perso={f.nom} />
                : <span className="vide">SIGNAL<br />ABSENT</span>}
            </button>
            <div className="classe">{f.classe ? nomClasse(l, f.classe).toUpperCase() : t(l, 'sansClasse')}</div>
            {mort && <DerniersMots f={f} />}
            {!mort && <EtatPortrait etat={f.etat} motSecurite={f.motSecurite} onEtat={(etat) => onModif({ etat })} />}
          </div>
        </div>
        <div className="droite">
          <div {...eteint}>
            <div className="identite">
              {f.titre && <div><small>{t(l, 'titre')}</small><span className="moyen">{f.titre}</span></div>}
              <div><small>{t(l, 'nom')}</small><span className="gros">{f.nom}</span></div>
              {f.prenom && <div><small>{t(l, 'prenom')}</small><span className="moyen">{f.prenom}</span></div>}
              <div className="chiffres">
                <div><small>{t(l, 'highScore')}</small><span className="moyen">{f.highScore}</span></div>
                {mort ? <div><small>{t(l, 'credits')}</small><span className="moyen">{f.credits}</span></div> : (
                  <button type="button" className="credits" onClick={() => ouvrirValeur('credits')} aria-label={t(l, 'creditsModifier', { n: f.credits })}>
                    <small>{t(l, 'credits')}</small><span className="moyen">{f.credits}</span>
                  </button>
                )}
                <button type="button" className="touche picto" onClick={() => setVue('materiel')} aria-label={t(l, 'materielJournal')} title={t(l, 'materielJournal')}>
                  <PictoTablette />
                </button>
              </div>
            </div>
          </div>
          <div className="ligne-trauma">
            <Touche rouge className={`picto cerveau${aFaire ? ' alerte' : ''}`} on={pan} disabled={bloque || mort}
              label={t(l, 'jetPanique')} onClick={() => choisir({ type: 'panique' })}>
              <PictoCerveau />
            </Touche>
            <button type="button" className="bouton-trauma" onClick={() => setVoirTrauma(!voirTrauma)} aria-expanded={traumaVisible}>
              {t(l, 'trauma')} {traumaVisible ? '▴' : '▾'}
            </button>
          </div>
          {traumaVisible && <div className="texte-trauma">{traumaTexte || t(l, 'sansClasse')}</div>}
          {f.etat === 'panique' && (
            <Touche className="repos" on={repos} disabled={!peutJeter} onClick={() => choisir({ type: 'repos' })}>{t(l, 'repos')}</Touche>
          )}
          <div {...eteint}>
            <div className="effets">
              <small>{t(l, 'effets')}</small>
              {/* Dernier effet de panique, tant que le PJ panique : sans condition dans la table (lignes basses), la case n'est plus vide (R24). */}
              {dernierePanique?.effets?.map((e) => (
                <span key={e} className="effet-panique">{e === TABLE_VIDE ? t(l, 'tableVide') : effetAffiche(table, e, l === 'en')}</span>
              ))}
              {f.conditions.length === 0 && !dernierePanique && <span className="aucun">{t(l, 'aucun')}</span>}
              {f.conditions.map((c) => (
                <span key={c} className="condition">{blessureAffichee(blessures, conditionAffichee(table, c, l === 'en'), l === 'en')}
                  {!mort && <button type="button" onClick={() => onModif({ conditions: f.conditions.filter((x) => x !== c) })} aria-label={`${t(l, 'retirer')} ${c}`}>×</button>}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {aFaire && <div className="trop"><p>{t(l, 'paniqueObligatoire')}</p></div>}
      {bloque && (
        <div className="trop">
          <p>{t(l, 'stressTrop', { n: f.stressEnTrop })}</p>
          <select value={choixTrop || f.stressEnTropSur || 'peur'} onChange={(e) => setChoixTrop(e.target.value as CaracCle)} aria-label={t(l, 'stressTrop', { n: f.stressEnTrop })}>
            {[...STATS, ...SAUVEGARDES].map(([k]) => <option key={k} value={k}>{nomCarac(l, k)}</option>)}
          </select>
          <button className="btn" onClick={() => { onModif(retirerStressEnTrop(f, choixTrop || f.stressEnTropSur || 'peur')); setChoixTrop(''); }}>{t(l, 'valider')}</button>
        </div>
      )}

      <div {...eteint} className={`eteignable${enConsole && !eclair ? ' eteint' : ''}${eclair ? ' eclair' : ''}`}>
        <div className="grille g3 jauges">
          <Jauge nom={t(l, 'pv')} v={f.pv} max={f.pvMax} alerte={f.pv <= f.pvMax / 3} onClick={mort ? undefined : ouvrirDegats} />
          <Jauge nom={t(l, 'blessures')} v={f.blessures} max={f.blessuresMax} rouge onClick={mort ? undefined : ouvrirDegats} />
          <Jauge nom={t(l, 'stress')} v={f.stress} max={20} min={f.stressMin} alerte={f.stress >= 12}
            onClick={mort ? undefined : () => ouvrirValeur('stress')} aide={t(l, 'jaugeStress', { n: t(l, 'stress'), v: f.stress, max: 20 })} />
        </div>
        {!mort && <SuitesBlessure f={f} l={l} tables={blessures} mort={jetMort} onModif={onModif} onTirer={ouvrirDegats} />}
      </div>
      {vraie.recu.length > 0 && (
        <div className="recu" role="status"><small>{t(l, 'scRecu')}</small>
          <b>{vraie.recu.map((n) => (l === 'en' && [...(cat?.armes ?? []), ...(cat?.armures ?? []), ...(cat?.objets ?? [])].find((x) => x.nom.fr === n)?.nom.en) || n).join(', ')}</b>
          {!jetMort && !mort && <button type="button" className="touche ambre" onClick={() => onModif({ recu: [] })}>OK</button>}
        </div>
      )}

      <h2>{t(l, 'stats')}</h2>
      <div className="grille g4">{touchesCarac(STATS)}</div>

      <h2>{t(l, 'sauvegardes')}</h2>
      <div className="grille g3">{touchesCarac(SAUVEGARDES)}</div>

      <div className="titre-competences">
        <h2>{t(l, 'competences')}</h2>
        <div {...eteint}>
          <button type="button" className="touche picto arbre-lien" onClick={() => setVue('arbre')} aria-label={t(l, 'arbre')} title={t(l, 'arbre')}><PictoArbre /></button>
        </div>
      </div>
      {f.competences.length === 0 && <p className="note">{t(l, 'aucuneCompetence')}</p>}
      <div className="grille g3">
        {f.competences.map((id) => (
          <Touche key={id} className={`competence${!enConsole ? ' au-repos' : ''}`} on={avecCompetence && comp === id}
            disabled={enConsole && !avecCompetence} onClick={() => avecCompetence && setComp(comp === id ? '' : id)}>
            {nomCompetence(l, id)}<br /><b>+{bonusCompetence(id)}</b>
          </Touche>
        ))}
      </div>

      <h2>{t(l, 'armes')}</h2>
      {f.armes.length === 0 && <p className="note">{t(l, 'aucuneArme')}</p>}
      <div className="armes">
        {f.armes.map((x) => armeAffichee(cat, x, l, dico)).map((a, i) => (
          <Touche key={`${a.nom}-${i}`} className="arme" on={idChoix(choix) === `arme:${i}`} disabled={!peutJeter}
            onClick={() => choisir({ type: 'arme', index: i })}>
            <span>{a.nom}</span><span>{a.degats}{a.aa ? ' AA' : ''}</span>
            <small>{a.competence ? nomCompetence(l, a.competence) : ''}</small>
            <small>{a.max > 0 ? `${a.munitions}/${a.max}` : '–'}</small>
          </Touche>
        ))}
      </div>

      {armuresPortees(f).length > 0 && (
        <div {...eteint}>
          <div className="armures">
            {armuresPortees(f).map((x) => armureAffichee(cat, x, l, dico)).map((a, i) => (
              <div key={`${a.nom}-${i}`} className={a.detruite ? 'detruite' : ''}>
                <span>{t(l, 'armure')} · {a.nom}{a.lourde ? <small> · {t(l, 'lourde')}</small> : null}</span>
                <b>{a.detruite ? t(l, 'detruiteMaj') : `${t(l, 'pa')} ${a.pa}`}{a.rd ? ` · ${t(l, 'rd')} ${a.rd}` : ''}</b>
              </div>
            ))}
          </div>
        </div>
      )}

      <div {...eteint}>
        {f.jets.length > 0 && (
          <>
            <h2>{t(l, 'derniersJets')}</h2>
            <ol className="jets">{f.jets.map((j) => <LigneJet key={`${j.heure}-${j.type ?? 'carac'}-${j.cle ?? ''}`} j={j} l={l} table={table} blessures={blessures} />)}</ol>
          </>
        )}
        <button type="button" className="btn discret modifier" onClick={() => setVue('edition')}>{t(l, 'modifier')}</button>
      </div>
      {degatsOuvert && !enConsole && !mort ? (
        <PanneauDegats f={vraie} l={l} tables={blessures} fige={!!gel} mort={jetMort} onModif={(m) => { ouvertDoffice.current = false; onModif(m); }} onFermer={() => { setDegatsOuvert(false); setLance(null); }} />
      ) : valeurOuverte === 'stress' && !enConsole && !mort ? (
        <PanneauValeur key="stress" l={l} titre={t(l, 'stress')} valeur={vraie.stress} pas={[1, 2, 5]} max={20}
          calculer={(d) => { const m = modifierStress(vraie, d); return { modif: m, valeur: m.stress }; }}
          avant={{ stress: vraie.stress, stressEnTrop: vraie.stressEnTrop }} onModif={onModif} onFermer={() => setValeurOuverte('')} />
      ) : valeurOuverte === 'credits' && !enConsole && !mort ? (
        <PanneauValeur key="credits" l={l} titre={t(l, 'credits')} valeur={vraie.credits} pas={[10, 100, 1000]} max={CREDITS_MAX}
          calculer={(d) => { const c = modifierCredits(vraie.credits, d); return { modif: { credits: c }, valeur: c }; }}
          avant={{ credits: vraie.credits }} onModif={onModif} onFermer={() => setValeurOuverte('')} />
      ) : (
      <div className={`console-fixe${enConsole || lance ? ' ouverte' : ''}`}>
      <Pupitre lance={lance} ligne={ligne} pret={enConsole} l={l} />
      {monte && <div className="stress-monte" role="status">{t(l, 'stressMonte')} <span>{monte.de}</span> ▸ <b>{monte.a}</b></div>}
      {enConsole && choix?.type !== 'des' && (
        <div className="grille g2">
          <Touche on={avantage} onClick={() => setAvantage(!avantage)}>{t(l, 'avantage')}</Touche>
          <Touche on={desavantage} onClick={() => setDesavantage(!desavantage)}>{t(l, 'desavantage')}</Touche>
        </div>
      )}
      {armeChoisie && choix?.type === 'arme' && (
        <div className="infos-arme">
          <div className="caracteristiques">
            {[nomPortee(l, armeChoisie.portee), armeChoisie.blessure, armeChoisie.max > 0 ? `${armeChoisie.munitions}/${armeChoisie.max}` : ''].filter(Boolean).join(' · ')}
            {armeChoisie.aa && <span className="aa">{t(l, 'aaCourt')}</span>}
            {armeChoisie.special && <small>{armeChoisie.special}</small>}
            {erreurDegats && <small className="erreur">{t(l, 'degatsIllisibles')}</small>}
          </div>
          <div className="boutons">
            {armeChoisie.max > 0 && (
              <Touche disabled={armeChoisie.munitions === armeChoisie.max}
                onClick={() => onModif({ armes: f.armes.map((a, k) => (k === choix.index ? { ...a, munitions: a.max } : a)) })}>{t(l, 'recharger')}</Touche>
            )}
            {armeChoisie.degats && <Touche className="degats" onClick={degats}>{t(l, 'degatsTouche')} {armeChoisie.degats}</Touche>}
          </div>
        </div>
      )}
      {/* Barre de dés (jet-libre) : ⚄ scinde ENTRÉE en d5 d10 d20 d100 ; retoucher ⚄ la referme. */}
      <div className={`barre-entree${choix?.type === 'des' ? ' scindee' : ''}`}>
        <Touche className="bouton-des" on={choix?.type === 'des'} disabled={bloque || aFaire} label={t(l, 'desLibres')} onClick={() => choisir({ type: 'des' })}>⚄</Touche>
        {choix?.type === 'des' && FACES_LIBRES.map((faces) => (
          <Touche key={faces} className="de-libre" on={(poignee[faces] ?? 0) > 0} onClick={() => { setLance(null); setPoignee(ajouterDe(poignee, faces)); }}>
            d{faces}{(poignee[faces] ?? 0) > 0 && <small className="compte">×{poignee[faces]}</small>}
          </Touche>
        ))}
        <button type="button" className="touche entree" disabled={!entreeOk || !!gel} onClick={entree}>{t(l, 'entree')}</button>
      </div>
      {!enConsole && !lance && !mort && <button type="button" className="touche rouge bouton-pv" onClick={ouvrirDegats} aria-label={t(l, 'blBoutonAide')}>{t(l, 'blBouton')}</button>}
      </div>
      )}
    </section>
  );
}

/**
 * Champ numérique qui laisse taper librement (vide, « 7 ») et n'enregistre qu'une valeur entière dans les bornes ;
 * il se recale en quittant le champ (anomalie R4 : le stress partait à 20 en tapant 7 après le 2 du minimum).
 */
function ChampNombre({ valeur, max, onValeur, label }: { valeur: number; max: number; onValeur: (n: number) => void; label: string }) {
  const [texte, setTexte] = useState(String(valeur));
  const [focus, setFocus] = useState(false);
  return (
    <input type="text" inputMode="numeric" pattern="[0-9]*" aria-label={label} value={focus ? texte : String(valeur)}
      onFocus={(e) => { setFocus(true); setTexte(String(valeur)); e.currentTarget.select(); }}
      onChange={(e) => {
        const v = e.target.value.replace(/[^0-9]/g, '').slice(0, String(max).length);
        setTexte(v);
        if (v !== '' && Number(v) <= max) onValeur(Number(v));
      }}
      onBlur={() => { setFocus(false); if (texte === '' || Number(texte) > max) onValeur(borner(texte, 0, max)); }} />
  );
}

/** « Modifier la fiche » : tout reste modifiable pour l'instant (décision de Marko, 7 déc.). */
type Recit = Pick<Fiche, 'mortDate' | 'mortConditions' | 'derniersMots'>;

/** Date affichée d'une mort : celle saisie par le joueur (date du jeu), sinon la date réelle. */
export const dateMort = (l: Langue, f: Pick<Fiche, 'mort' | 'mortDate'>) =>
  f.mortDate || new Date(f.mort).toLocaleDateString(l === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

/** Conditions et derniers mots sous le portrait barré (proposition derniers-mots). Jamais traduits. */
export function DerniersMots({ f }: { f: Recit }) {
  if (!f.mortConditions && !f.derniersMots) return null;
  return (
    <div className="derniers-mots">
      {f.mortConditions && <div className="conditions-mort">{f.mortConditions}</div>}
      {f.derniersMots && <div className="last-words"><small>FAMOUS LAST WORDS</small>“{f.derniersMots}”</div>}
    </div>
  );
}

/** Date, conditions et derniers mots : à la déclaration de la mort, puis corrigeables. */
function ChampsMort({ l, valeurs, onChange }: { l: Langue; valeurs: Recit; onChange: (m: Partial<Recit>) => void }) {
  return (
    <>
      <label className="champ">{t(l, 'mortDate')}
        <input value={valeurs.mortDate} maxLength={40} autoComplete="off" name="sas-mort-date" onChange={(e) => onChange({ mortDate: e.target.value })} /></label>
      <label className="champ">{t(l, 'mortConditions')}
        <input value={valeurs.mortConditions} maxLength={120} autoComplete="off" name="sas-mort-conditions" onChange={(e) => onChange({ mortConditions: e.target.value })} /></label>
      <label className="champ">FAMOUS LAST WORDS
        <input value={valeurs.derniersMots} maxLength={120} autoComplete="off" name="sas-last-words" onChange={(e) => onChange({ derniersMots: e.target.value })} /></label>
    </>
  );
}

/**
 * Confirmation par le nom (proposition supprimer-pj) : le bouton reste grisé tant que le nom tapé
 * n'est pas celui du PJ (majuscules, accents et espaces autour ignorés).
 */
function ConfirmerNom({ l, nom, titre, bouton, onOui, onNon, children }: {
  l: Langue; nom: string; titre: string; bouton: string; onOui: () => void; onNon: () => void; children?: ReactNode;
}) {
  const [saisi, setSaisi] = useState('');
  const ok = nomConfirme(saisi, nom);
  return (
    <form className="confirmer-nom" onSubmit={(e) => { e.preventDefault(); if (ok) onOui(); }}>
      <p>{titre}</p>
      {children}
      <label className="champ">{t(l, 'tapeLeNom', { n: nom })}
        <input value={saisi} onChange={(e) => setSaisi(e.target.value)} autoComplete="off" name="sas-confirmation" autoFocus /></label>
      <div className="grille g2">
        <button type="button" className="btn discret" onClick={onNon}>{t(l, 'annuler')}</button>
        <button type="submit" className="btn danger" disabled={!ok}>{bouton}</button>
      </div>
    </form>
  );
}

/** Mort et suppression du PJ, en bas de « Modifier la fiche ». */
function ZoneDanger({ f, l, onModif, onSupprimer }: { f: Fiche; l: Langue; onModif: (m: ModifFiche) => void; onSupprimer?: () => Promise<void> }) {
  const [demande, setDemande] = useState<'' | 'mort' | 'supprimer'>('');
  const [erreur, setErreur] = useState('');
  // Récit de la mort : repris s'il existe déjà (PJ ramené à la vie puis remort), sinon « JJ/MM/2126 » à compléter (date du jeu, recette R1).
  const [recit, setRecit] = useState<Recit>({
    mortDate: f.mortDate || t(l, 'mortDateModele'), mortConditions: f.mortConditions, derniersMots: f.derniersMots,
  });
  if (demande === 'mort') return (
    <ConfirmerNom l={l} nom={f.nom} titre={t(l, 'mortTitre')} bouton={t(l, 'mortBouton')}
      onOui={() => { onModif({ mort: Date.now(), ...recit }); setDemande(''); }} onNon={() => setDemande('')}>
      <ChampsMort l={l} valeurs={recit} onChange={(m) => setRecit({ ...recit, ...m })} />
    </ConfirmerNom>
  );
  if (demande === 'supprimer' && onSupprimer) return (
    <ConfirmerNom l={l} nom={f.nom} titre={t(l, 'supprimerTitre')} bouton={t(l, 'supprimerBouton')}
      onOui={() => { onSupprimer().catch(() => { setErreur(t(l, 'supprimerRefus')); setDemande(''); }); }} onNon={() => setDemande('')} />
  );
  return (
    <div className="zone-danger">
      <h2>{t(l, 'zoneDanger')}</h2>
      {f.mort
        ? <button type="button" className="btn discret" onClick={() => onModif({ mort: 0 })}>{t(l, 'ramener')}</button>
        : <button type="button" className="btn danger" onClick={() => setDemande('mort')}>{t(l, 'pjMort')}</button>}
      {onSupprimer && <button type="button" className="btn danger" onClick={() => setDemande('supprimer')}>{t(l, 'supprimerPJ')}</button>}
      {erreur && <p className="refus">{erreur}</p>}
    </div>
  );
}

function Edition({ f, l, onModif, onSupprimer, onFin }: {
  f: Fiche; l: Langue; onModif: (m: ModifFiche) => void; onSupprimer?: () => Promise<void>; onFin: () => void;
}) {
  const [voirMot, setVoirMot] = useState(false);
  // Un PJ mort n'est plus modifiable : seuls RAMENER À LA VIE et SUPPRIMER restent.
  if (f.mort) return (
    <section className="fiche edition">
      <div className="entete-ecran">
        <button type="button" className="touche retour" onClick={onFin}>{t(l, 'terminer')}</button>
        <h2 className="titre-ecran">† {f.nom}</h2>
      </div>
      <div className="grille">
        <ChampsMort l={l} valeurs={f} onChange={onModif} />
      </div>
      <ZoneDanger f={f} l={l} onModif={onModif} onSupprimer={onSupprimer} />
    </section>
  );
  const nombre = (val: number, max: number, set: (n: number) => void, label: string) => (
    <ChampNombre valeur={val} max={max} onValeur={set} label={label} />
  );
  const texte = (val: string, champ: 'titre' | 'prenom', label: string) => (
    <label className="champ">{label}<input value={val} maxLength={40} onChange={(e) => onModif({ [champ]: e.target.value })} /></label>
  );
  const basculer = (id: string) =>
    onModif({ competences: f.competences.includes(id) ? f.competences.filter((x) => x !== id) : [...f.competences, id] });

  return (
    <section className="fiche edition">
      <div className="entete-ecran">
        <button type="button" className="touche retour" onClick={onFin}>{t(l, 'terminer')}</button>
        <h2 className="titre-ecran">{f.nom}</h2>
      </div>
      <div className="grille g2">
        {texte(f.titre, 'titre', t(l, 'titre'))}
        {texte(f.prenom, 'prenom', t(l, 'prenom'))}
      </div>
      <div className="grille g3">
        <label className="champ">{t(l, 'classe')}
          <select value={f.classe} onChange={(e) => onModif({ classe: e.target.value as ClasseCle | '' })}>
            <option value="">—</option>
            {(Object.keys(CLASSES) as ClasseCle[]).map((k) => <option key={k} value={k}>{nomClasse(l, k)}</option>)}
          </select>
        </label>
        <label className="champ">{t(l, 'highScore')}{nombre(f.highScore, 999, (n) => onModif({ highScore: n }), t(l, 'highScore'))}</label>
        <label className="champ">{t(l, 'credits')}{nombre(f.credits, 9999999, (n) => onModif({ credits: n }), t(l, 'credits'))}</label>
      </div>

      <h2>{t(l, 'sauvegardes')}</h2>
      <div className="grille g3">
        {SAUVEGARDES.map(([k]) => <label key={k} className="champ">{nomCarac(l, k)}{nombre(f.sauvegardes[k], 99, (n) => onModif({ sauvegardes: { ...f.sauvegardes, [k]: n } }), nomCarac(l, k))}</label>)}
      </div>
      <div className="grille g3">
        <label className="champ">{t(l, 'pv')} / {t(l, 'max')}
          <span className="paire-champs">{nombre(f.pv, f.pvMax, (n) => onModif({ pv: n }), t(l, 'pv'))}{nombre(f.pvMax, 99, (n) => onModif({ pvMax: n, pv: Math.min(f.pv, n) }), `${t(l, 'pv')} ${t(l, 'max')}`)}</span></label>
        <label className="champ">{t(l, 'blessures')} / {t(l, 'max')}
          <span className="paire-champs">{nombre(f.blessures, f.blessuresMax, (n) => onModif({ blessures: n }), t(l, 'blessures'))}{nombre(f.blessuresMax, 9, (n) => onModif({ blessuresMax: n, blessures: Math.min(f.blessures, n) }), `${t(l, 'blessures')} ${t(l, 'max')}`)}</span></label>
        <label className="champ">{t(l, 'stress')} / {t(l, 'min')}
          <span className="paire-champs">{nombre(f.stress, 20, (n) => onModif({ stress: Math.max(f.stressMin, n) }), t(l, 'stress'))}{nombre(f.stressMin, 20, (n) => onModif({ stressMin: Math.max(2, n), stress: Math.max(f.stress, Math.max(2, n)) }), `${t(l, 'stress')} ${t(l, 'min')}`)}</span></label>
      </div>
      <h2>{t(l, 'stats')}</h2>
      <div className="grille g4">
        {STATS.map(([k]) => <label key={k} className="champ">{nomCarac(l, k)}{nombre(f.stats[k], 99, (n) => onModif({ stats: { ...f.stats, [k]: n } }), nomCarac(l, k))}</label>)}
      </div>
      <label className="champ">{t(l, 'motSecurite')}
        <span className="ligne">
          <input type={voirMot ? 'text' : 'password'} value={f.motSecurite} autoComplete="off" onChange={(e) => onModif({ motSecurite: e.target.value })} />
          <button type="button" className="voir" onClick={() => setVoirMot(!voirMot)}>{voirMot ? t(l, 'cacher') : t(l, 'voir')}</button>
        </span>
      </label>

      <h2>{t(l, 'competences')}</h2>
      <p className="note">{t(l, 'competencesEdition')}</p>
      {([1, 2, 3] as const).map((n) => (
        <div key={n} className="grille g3">
          {COMPETENCES.filter((c) => c.niveau === n).map((c) => (
            <Touche key={c.id} className="competence" on={f.competences.includes(c.id)} onClick={() => basculer(c.id)}>
              {nomCompetence(l, c.id)}<br /><b>+{bonusCompetence(c.id)}</b>
            </Touche>
          ))}
        </div>
      ))}
      <button type="button" className="btn" onClick={onFin}>{t(l, 'terminer')}</button>
      <ZoneDanger f={f} l={l} onModif={onModif} onSupprimer={onSupprimer} />
    </section>
  );
}
