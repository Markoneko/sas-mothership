import { useEffect, useState } from 'react';
import {
  ARBRE, BORNES, CLASSES_CREATION, acquises, appliquerClasse, budgetRempli, compteNiveaux, competencePossible,
  libelleBudget, retirerCompetence, tirerCredits, tirerD100, tirerLot, tirerPV, tirerSauvegarde, tirerStat,
  type TablesLivre, type Tirage,
} from '../core/creation';
import { bonusCompetence, competence, type Niveau } from '../core/competences';
import {
  CLASSES, SAUVEGARDES, STATS, STRESS_MIN, type ClasseCle, type Fiche, type SauvegardeCle, type StatCle,
} from '../core/fiche';
import type { Visage } from '../core/portraits';
import type { Joueur } from '../data/mission';
import { lireTablesLivre } from '../data/tables';
import { equiperDuLotBilingue } from '../core/equipement';
import { useCatalogue } from './useCatalogue';
import { nomCarac, nomClasse, nomCompetence, t, traumaEn, useLangue, type Langue } from './langue';
import { MotifHex, PictoCerveau, Touche, TubeNixie } from './Console';
import { IDENTITE_VIDE, NouveauPJ, type Identite } from './NouveauPJ';
import './fiche.css';
import './creation.css';

// Création guidée d'un PJ en 9 étapes (capacité « creation »), commune au téléphone et au Comlink.
// Le brouillon reste en mémoire : rien n'est écrit dans la base avant CRÉER LE PJ (sauf la réservation du portrait).
// Pas de relance : une ligne lancée garde sa valeur, même en revenant en arrière.

const ETAPES = ['crDossier', 'stats', 'sauvegardes', 'crClasse', 'crCompetences', 'crEquipement', 'crIdentite'] as const;
/** Numéro d'étape du livre affiché pour chaque écran. */
const NUMERO = ['', '1', '2', '3-6', '7', '8', '9'];

type Lignes<K extends string> = Partial<Record<K, Tirage>>;

/** Résumé de chaque classe : [stats FR, compétences FR, stats EN, compétences EN] (texte écrit par nous). */
const RESUME_FR_EN: Record<ClasseCle, [string, string, string, string]> = {
  marine: ['+10 Combat · +10 Corps · +20 Peur · +1 blessure max', 'Entraînement militaire, Athlétisme + 1 Expert OU 2 Formées',
    '+10 Combat · +10 Body · +20 Fear · +1 max wound', 'Military Training, Athletics + 1 Expert OR 2 Trained'],
  androide: ['+20 Intellect · –10 à 1 stat · +60 Peur · +1 blessure max', 'Linguistique, Informatique, Mathématiques + 1 Expert OU 2 Formées',
    '+20 Intellect · –10 to 1 stat · +60 Fear · +1 max wound', 'Linguistics, Computers, Mathematics + 1 Expert OR 2 Trained'],
  scientifique: ['+10 Intellect · +5 à 1 stat · +30 Santé mentale', '1 Maître avec son Expert et sa Formée prérequis + 1 Formée',
    '+10 Intellect · +5 to 1 stat · +30 Sanity', '1 Master with its prerequisite Expert and Trained + 1 Trained'],
  teamster: ['+5 à toutes les stats · +10 à toutes les sauvegardes', 'Équipement industriel, Gravité zéro + 1 Formée ET 1 Expert',
    '+5 to all stats · +10 to all saves', 'Industrial Equipment, Zero-G + 1 Trained AND 1 Expert'],
};
const resume = (l: Langue, k: ClasseCle, i: 0 | 1) => RESUME_FR_EN[k][l === 'en' ? i + 2 : i];
const trauma = (l: Langue, k: ClasseCle) => (l === 'en' ? traumaEn(k) : CLASSES[k].trauma);

/** Dossier de recrutement : résumé des 4 classes, façon ligne de commande comlink (texte écrit par nous). */
function Dossier({ l }: { l: Langue }) {
  return (
    <div className="dossier">
      <div className="titre-dossier">{t(l, 'crDossierTitre')}</div>
      <div className="gris">&gt; {t(l, 'crDossierListe')}</div>
      {(Object.keys(CLASSES) as ClasseCle[]).map((k) => (
        <div key={k} className="profil">
          <div className="nom">&gt; {nomClasse(l, k).toUpperCase()}</div>
          <div><span className="gris">STATS  </span>{resume(l, k, 0)}</div>
          <div><span className="gris">{t(l, 'crComp')}  </span>{resume(l, k, 1)}</div>
          <div><span className="gris">TRAUMA </span>{trauma(l, k)}</div>
        </div>
      ))}
      <div className="gris">&gt; {t(l, 'crDossierRegle')}</div>
    </div>
  );
}

const DUREE = 1400;

/** Une ligne de dés : on touche les tubes pour la lancer, une seule fois. `affiche` = les deux chiffres montrés. */
function LigneDes({ l, titre, tirage, affiche, detail, texte, onLancer, saisie, bornes, onSaisie }: {
  l: Langue; titre: string; tirage?: Tirage; affiche: (t: Tirage) => string; detail: (t: Tirage) => string; texte?: string;
  onLancer: () => void; saisie: boolean; bornes: readonly [number, number]; onSaisie: (n: number) => void;
}) {
  const [debut, setDebut] = useState(0);
  const [, setTic] = useState(0);
  useEffect(() => {
    if (!debut) return;
    const m = setInterval(() => { setTic((x) => x + 1); if (Date.now() - debut > DUREE) clearInterval(m); }, 70);
    return () => clearInterval(m);
  }, [debut]);
  const reduit = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const e = debut && !reduit ? Date.now() - debut : Infinity;
  const txt = tirage ? affiche(tirage) : '';
  const hasard = () => String(Math.floor(Math.random() * 10));
  const a = !tirage ? '' : e > 1000 ? txt[0] : hasard();
  const b = !tirage ? '' : e > DUREE ? txt[1] : hasard();
  const fini = !!tirage && e > DUREE;
  const [valeur, setValeur] = useState('');

  return (
    <div className={`ligne-des${tirage ? ' lancee' : ''}`}>
      <button type="button" className="tubes-ligne" disabled={!!tirage} aria-label={`${t(l, 'crLancer')} : ${titre}`}
        onClick={() => { setDebut(Date.now()); onLancer(); }}>
        <TubeNixie chiffre={a} force={fini || !tirage ? 1 : 0.5 + Math.random() * 0.5} />
        <TubeNixie chiffre={b} force={fini || !tirage ? 1 : 0.5 + Math.random() * 0.5} />
      </button>
      <div className="infos">
        <span className="titre-ligne">{titre}</span>
        <span className="detail">{!tirage ? t(l, 'crToucheTubes') : fini ? detail(tirage) : '…'}</span>
        {texte && fini && <span className="texte">{texte}</span>}
        {!tirage && saisie && (
          <span className="saisie">
            <input type="text" inputMode="numeric" value={valeur} placeholder={`${bornes[0]}-${bornes[1]}`} aria-label={`${t(l, 'crMesDesValeur')} : ${titre}`}
              onChange={(ev) => setValeur(ev.target.value.replace(/[^0-9]/g, '').slice(0, 3))} />
            <button type="button" className="btn" disabled={!valeur || Number(valeur) < bornes[0] || Number(valeur) > bornes[1]}
              onClick={() => { setDebut(0); onSaisie(Number(valeur)); }}>OK</button>
          </span>
        )}
      </div>
    </div>
  );
}

const deux = (n: number) => String(n % 100).padStart(2, '0');

export function Creation({ catalogue, joueur = null, mission = '', onCree, onAnnuler }: {
  catalogue: Visage[]; joueur?: Joueur | null;
  /** Mission où le PJ embarque dès sa création (créé dans le Comlink d'un tableau) ; '' : libre. */
  mission?: string;
  onCree: (persoId: string) => void; onAnnuler?: () => void;
}) {
  const [etape, setEtape] = useState(0);
  const [aide, setAide] = useState(false);
  const [saisie, setSaisie] = useState(false);
  const [stats, setStats] = useState<Lignes<StatCle>>({});
  const [sauv, setSauv] = useState<Lignes<SauvegardeCle>>({});
  const [classe, setClasse] = useState<ClasseCle | ''>('');
  const [statChoisie, setStatChoisie] = useState<StatCle>('force');
  const [pv, setPv] = useState<Tirage>();
  const [choix, setChoix] = useState<string[]>([]);
  const [vue, setVue] = useState('');
  const [equip, setEquip] = useState<Lignes<'lot' | 'trinket' | 'patch' | 'credits'>>({});
  const [tables, setTables] = useState<TablesLivre | null | undefined>(undefined);
  const [libre, setLibre] = useState({ materiel: '', trinket: '', patch: '' });
  // Identité gardée si on revient à l'étape précédente (recette catalogue-equipement).
  const [identite, setIdentite] = useState<Identite>(IDENTITE_VIDE);

  useEffect(() => { lireTablesLivre().then(setTables).catch(() => setTables(null)); }, []);
  const equipement = useCatalogue();
  const langue = useLangue();
  const l = langue;
  const mesDes = (v: number) => t(l, 'crMesDes', { v });

  const saisieManuelle = (valeur: number): Tirage => ({ des: [], valeur });
  const statsOk = STATS.every(([k]) => stats[k]);
  const sauvOk = SAUVEGARDES.every(([k]) => sauv[k]);
  const base = statsOk && sauvOk ? {
    stats: Object.fromEntries(STATS.map(([k]) => [k, stats[k]!.valeur])) as Record<StatCle, number>,
    sauvegardes: Object.fromEntries(SAUVEGARDES.map(([k]) => [k, sauv[k]!.valeur])) as Record<SauvegardeCle, number>,
  } : null;
  const apres = base && classe ? appliquerClasse(base, classe, statChoisie) : null;

  const lotTexte = classe && tables && equip.lot ? tables.lots[classe][equip.lot.valeur] : '';
  const trinketTexte = tables && equip.trinket ? tables.trinkets[equip.trinket.valeur] : '';
  const patchTexte = tables && equip.patch ? tables.patchs[equip.patch.valeur] : '';
  const lotEn = classe && tables?.en && equip.lot ? tables.en.lots[classe][equip.lot.valeur] : undefined;
  const trinketEn = tables?.en && equip.trinket ? tables.en.trinkets[equip.trinket.valeur] : '';
  const patchEn = tables?.en && equip.patch ? tables.en.patchs[equip.patch.valeur] : '';
  const equipOk = !!(equip.lot && equip.trinket && equip.patch && equip.credits);

  const peutSuivre = [true, statsOk, sauvOk, !!(classe && pv), !!classe && budgetRempli(classe, choix), equipOk][etape] ?? false;

  function changerClasse(k: ClasseCle) {
    if (k !== classe) setChoix([]);
    setClasse(k);
    setStatChoisie(k === 'scientifique' ? 'intellect' : 'force');
  }

  function toucherCompetence(id: string) {
    if (!classe) return;
    setVue(id);
    if (CLASSES_CREATION[classe].offertes.includes(id)) return;
    if (choix.includes(id)) setChoix(retirerCompetence(id, classe, choix));
    else if (competencePossible(id, classe, choix)) setChoix([...choix, id]);
  }

  const entete = (
    <div className="entete-creation">
      <div className="ligne-titre">
        <span className="titre-ecran">{t(l, 'crTitre')}</span>
        <button type="button" className="touche picto rappel" onClick={() => setAide(true)} aria-label={t(l, 'crRappel')} title={t(l, 'crRappel')}><PictoCerveau /></button>
      </div>
      <div className="progression">{ETAPES.slice(1).map((e, i) => <span key={e} className={i < etape ? 'fait' : ''} />)}</div>
      {etape > 0 && etape < 6 && <h2>{t(l, 'crEtape', { n: NUMERO[etape] })} · {t(l, ETAPES[etape])}</h2>}
    </div>
  );

  const pied = (
    <div className="pied-creation">
      <button type="button" className="btn discret" onClick={() => (etape === 0 ? onAnnuler?.() : setEtape(etape - 1))} disabled={etape === 0 && !onAnnuler}>
        {t(l, etape === 0 ? 'crAnnuler' : 'crRetour')}
      </button>
      <button type="button" className="btn" disabled={!peutSuivre} onClick={() => setEtape(etape + 1)}>{t(l, etape === 0 ? 'crCommencer' : 'crSuivant')}</button>
    </div>
  );

  const ligneCarac = <K extends StatCle | SauvegardeCle>(k: K, lignes: Lignes<K>, set: (l: Lignes<K>) => void, sauvegarde: boolean) => (
    <LigneDes key={k} l={l} titre={nomCarac(l, k)} tirage={lignes[k]} affiche={(x) => deux(x.valeur)}
      detail={(x) => (x.des.length ? `${x.des.join(' + ')} + ${sauvegarde ? 10 : 25} = ${x.valeur}` : mesDes(x.valeur))}
      onLancer={() => !lignes[k] && set({ ...lignes, [k]: sauvegarde ? tirerSauvegarde() : tirerStat() })}
      saisie={saisie} bornes={sauvegarde ? BORNES.sauvegarde : BORNES.stat} onSaisie={(n) => !lignes[k] && set({ ...lignes, [k]: saisieManuelle(n) })} />
  );

  const boutonSaisie = (
    <button type="button" className={`btn discret${saisie ? ' on' : ''}`} onClick={() => setSaisie(!saisie)}>
      {t(l, saisie ? 'crLaisserAppli' : 'crMesPropresDes')}
    </button>
  );

  if (etape === 6 && classe && apres && pv && equip.credits) {
    const extra: Partial<Fiche> = {
      classe, stats: apres.stats, sauvegardes: apres.sauvegardes, pv: pv.valeur, pvMax: pv.valeur, blessures: 0,
      blessuresMax: apres.blessuresMax, stress: STRESS_MIN, stressMin: STRESS_MIN, competences: acquises(classe, choix),
      credits: equip.credits.valeur,
      // Option D : le lot arrive complet (armes du catalogue, armures portées, objets décrits).
      // Avec les tables anglaises, chaque élément garde ses deux langues (bouton FR / EN).
      ...equiperDuLotBilingue(tables ? lotTexte : libre.materiel, tables ? lotEn : undefined, equipement ?? null, langue),
      trinket: (tables ? (langue === 'en' && trinketEn ? trinketEn : trinketTexte) : libre.trinket).slice(0, 80),
      patch: (tables ? (langue === 'en' && patchEn ? patchEn : patchTexte) : libre.patch).slice(0, 80),
      ...(trinketEn && patchEn ? { trad: { trinket: { fr: trinketTexte, en: trinketEn }, patch: { fr: patchTexte, en: patchEn } } } : {}),
    };
    const recap = (
      <div className="recap">
        <div><b>{nomClasse(l, classe).toUpperCase()}</b> · {t(l, 'crRecap', { pv: pv.valeur, b: apres.blessuresMax, c: equip.credits.valeur })}</div>
        <div>{STATS.map(([k]) => `${nomCarac(l, k)} ${apres.stats[k]}`).join(' · ')}</div>
        <div>{SAUVEGARDES.map(([k]) => `${nomCarac(l, k)} ${apres.sauvegardes[k]}`).join(' · ')}</div>
        <div>{acquises(classe, choix).map((id) => `${nomCompetence(l, id)} +${bonusCompetence(id)}`).join(', ')}</div>
      </div>
    );
    return (
      <section className="fiche creation">
        {entete}
        <NouveauPJ catalogue={catalogue} joueur={joueur} mission={mission} extra={extra} recap={recap} onCree={onCree} identite={identite} onIdentite={setIdentite}
          onRetour={() => setEtape(5)} onAnnuler={onAnnuler} />
        {aide && <Voile l={l} onFermer={() => setAide(false)} />}
      </section>
    );
  }

  return (
    <section className="fiche creation">
      <MotifHex />
      {entete}

      {etape === 0 && (
        <>
          <Dossier l={l} />
          <p className="note"><span className="cerveau-texte"><PictoCerveau /></span> {t(l, 'crDossierDispo')}</p>
        </>
      )}

      {etape === 1 && (
        <>
          <p className="note">{t(l, 'crLancerLignes', { f: '2d10 + 25' })}</p>
          {STATS.map(([k]) => ligneCarac(k, stats, setStats, false))}
          {boutonSaisie}
        </>
      )}

      {etape === 2 && (
        <>
          <p className="note">{t(l, 'crLancerLignes', { f: '2d10 + 10' })}</p>
          {SAUVEGARDES.map(([k]) => ligneCarac(k, sauv, setSauv, true))}
          {boutonSaisie}
        </>
      )}

      {etape === 3 && base && (
        <>
          <div className="grille g2">
            {(Object.keys(CLASSES) as ClasseCle[]).map((k) => (
              <Touche key={k} className="classe-choix" on={classe === k} onClick={() => changerClasse(k)}>
                <b>{nomClasse(l, k).toUpperCase()}</b><small>{resume(l, k, 0)}</small>
              </Touche>
            ))}
          </div>
          {classe && CLASSES_CREATION[classe].choixStat && (
            <>
              <h2>{t(l, CLASSES_CREATION[classe].choixStat === 'moins' ? 'crStatMoins' : 'crStatPlus')}</h2>
              <div className="grille g4">
                {STATS.map(([k]) => <Touche key={k} on={statChoisie === k} onClick={() => setStatChoisie(k)}>{nomCarac(l, k)}</Touche>)}
              </div>
            </>
          )}
          {apres && (
            <div className="grille g4 valeurs-classe">
              {[...STATS, ...SAUVEGARDES].map(([k]) => {
                const avant = (base.stats as Record<string, number>)[k] ?? (base.sauvegardes as Record<string, number>)[k];
                const v = (apres.stats as Record<string, number>)[k] ?? (apres.sauvegardes as Record<string, number>)[k];
                const delta = v - avant;
                return <div key={k} className={delta ? 'change' : ''}><small>{nomCarac(l, k)}</small><b>{v}</b><small>{delta ? (delta > 0 ? `+${delta}` : delta) : '·'}</small></div>;
              })}
            </div>
          )}
          {classe && (
            <>
              <LigneDes l={l} titre={t(l, 'crPvMax')} tirage={pv} affiche={(x) => deux(x.valeur)}
                detail={(x) => (x.des.length ? `${x.des[0]} + 10 = ${x.valeur}` : mesDes(x.valeur))}
                onLancer={() => !pv && setPv(tirerPV())} saisie={saisie} bornes={BORNES.pv} onSaisie={(n) => !pv && setPv(saisieManuelle(n))} />
              <p className="note">{t(l, 'crBlessuresStress', { b: CLASSES_CREATION[classe].blessuresMax })}</p>
              <div className="texte-trauma"><b>TRAUMA</b> · {trauma(l, classe)}</div>
            </>
          )}
        </>
      )}

      {etape === 4 && classe && (
        <>
          <p className="note">{nomClasse(l, classe).toUpperCase()} : {resume(l, classe, 1)}.</p>
          <div className="detail-competence">
            {vue && competence(vue) ? (
              <>
                <div className="nom">{nomCompetence(l, vue)} +{bonusCompetence(vue)}</div>
                <div className="vert">{competence(vue)!.prerequis.length
                  ? t(l, 'crPrerequis', { p: competence(vue)!.prerequis.map((p) => nomCompetence(l, p)).join(', ') }) : t(l, 'crAucunPrerequis')}</div>
              </>
            ) : <div className="gris">{t(l, 'crToucheCompetence')}</div>}
            <div className="gris">{t(l, 'crChoisi')} : {compteNiveaux(choix).map((n, i) => `${n} ${t(l, (['crFormees', 'crExpert', 'crMaitre'] as const)[i])}`).join(', ')} · {t(l, 'crAttendu')} : {libelleBudget(classe, l === 'en')}</div>
          </div>
          <div className="colonnes">
            {([1, 2, 3] as Niveau[]).map((n) => (
              <div key={n} className="colonne">
                <h2>{t(l, (['crNiveau1', 'crNiveau2', 'crNiveau3'] as const)[n - 1])}</h2>
                {ARBRE.filter((c) => c.niveau === n).map((c) => {
                  const offerte = CLASSES_CREATION[classe].offertes.includes(c.id);
                  const prise = choix.includes(c.id);
                  const possible = competencePossible(c.id, classe, choix);
                  const pre = !!vue && (competence(vue)?.prerequis ?? []).includes(c.id);
                  return (
                    <button type="button" key={c.id} onClick={() => toucherCompetence(c.id)} aria-pressed={offerte || prise}
                      className={['noeud', offerte && 'acquise', prise && 'on', !offerte && !prise && !possible && 'impossible', pre && 'prerequis'].filter(Boolean).join(' ')}>
                      {nomCompetence(l, c.id)}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="legende">
            <span className="carre acquise" />{t(l, 'crLegendeOfferte')}
            <span className="carre choisie" />{t(l, 'crLegendeChoisie')}
            <span className="carre prerequis" />{t(l, 'crLegendePrerequis')}
          </div>
        </>
      )}

      {etape === 5 && classe && (
        <>
          <p className="note">{t(l, 'crLancerLignesSimple')}</p>
          {tables === null && <p className="note">{t(l, 'crSansTables')}</p>}
          <LigneDes l={l} titre={t(l, 'crLot', { c: nomClasse(l, classe) })} tirage={equip.lot} affiche={(x) => deux(x.valeur)}
            detail={(x) => t(l, 'crLotN', { n: x.valeur })} texte={l === 'en' && lotEn ? lotEn : lotTexte} onLancer={() => !equip.lot && setEquip({ ...equip, lot: tirerLot() })}
            saisie={saisie} bornes={BORNES.lot} onSaisie={(n) => !equip.lot && setEquip({ ...equip, lot: saisieManuelle(n) })} />
          <LigneDes l={l} titre="Trinket (1d100)" tirage={equip.trinket} affiche={(x) => deux(x.valeur)} detail={(x) => `n° ${deux(x.valeur)}`} texte={l === 'en' && trinketEn ? trinketEn : trinketTexte}
            onLancer={() => !equip.trinket && setEquip({ ...equip, trinket: tirerD100() })}
            saisie={saisie} bornes={BORNES.d100} onSaisie={(n) => !equip.trinket && setEquip({ ...equip, trinket: saisieManuelle(n) })} />
          <LigneDes l={l} titre="Patch (1d100)" tirage={equip.patch} affiche={(x) => deux(x.valeur)} detail={(x) => `n° ${deux(x.valeur)}`} texte={l === 'en' && patchEn ? patchEn : patchTexte}
            onLancer={() => !equip.patch && setEquip({ ...equip, patch: tirerD100() })}
            saisie={saisie} bornes={BORNES.d100} onSaisie={(n) => !equip.patch && setEquip({ ...equip, patch: saisieManuelle(n) })} />
          <LigneDes l={l} titre={t(l, 'crCredits')} tirage={equip.credits} affiche={(x) => deux(x.valeur / 10)}
            detail={(x) => (x.des.length ? `(${x.des.join(' + ')}) × 10 = ${x.valeur}` : mesDes(x.valeur))}
            onLancer={() => !equip.credits && setEquip({ ...equip, credits: tirerCredits() })}
            saisie={saisie} bornes={BORNES.credits} onSaisie={(n) => !equip.credits && setEquip({ ...equip, credits: saisieManuelle(n) })} />
          {tables === null && (
            <div className="nouvelle-arme">
              <label>{t(l, 'crEquipLibre')}<textarea rows={3} value={libre.materiel} maxLength={600} onChange={(e) => setLibre({ ...libre, materiel: e.target.value })} /></label>
              <label>Trinket<input value={libre.trinket} maxLength={80} onChange={(e) => setLibre({ ...libre, trinket: e.target.value })} /></label>
              <label>Patch<input value={libre.patch} maxLength={80} onChange={(e) => setLibre({ ...libre, patch: e.target.value })} /></label>
            </div>
          )}
          {boutonSaisie}
        </>
      )}

      {pied}
      {aide && <Voile l={l} onFermer={() => setAide(false)} />}
    </section>
  );
}

/** Le dossier de recrutement par-dessus l'étape en cours (picto cerveau). */
function Voile({ l, onFermer }: { l: Langue; onFermer: () => void }) {
  return (
    <div className="voile" role="dialog" aria-modal="true" aria-label={t(l, 'crDossierAria')} onClick={(e) => e.target === e.currentTarget && onFermer()}>
      <div className="voile-dossier">
        <button type="button" className="btn fermer-haut" onClick={onFermer}>× {t(l, 'crFermer')}</button>
        <Dossier l={l} />
      </div>
    </div>
  );
}
