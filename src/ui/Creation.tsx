import { useEffect, useState } from 'react';
import {
  ARBRE, BORNES, CLASSES_CREATION, acquises, appliquerClasse, budgetRempli, compteNiveaux, competencePossible,
  libelleBudget, retirerCompetence, tirerCredits, tirerD100, tirerLot, tirerPV, tirerSauvegarde, tirerStat,
  type TablesLivre, type Tirage,
} from '../core/creation';
import { bonusCompetence, competence, type Niveau } from '../core/competences';
import {
  CLASSES, SAUVEGARDES, STATS, STRESS_MIN, libelleCarac, type ClasseCle, type Fiche, type SauvegardeCle, type StatCle,
} from '../core/fiche';
import type { Visage } from '../core/portraits';
import type { Joueur } from '../data/equipage';
import { lireTablesLivre } from '../data/tables';
import { equiperDuLotBilingue } from '../core/equipement';
import { useCatalogue } from './useCatalogue';
import { useLangue } from './langue';
import { MotifHex, PictoCerveau, Touche, TubeNixie } from './Console';
import { IDENTITE_VIDE, NouveauPJ, type Identite } from './NouveauPJ';
import './fiche.css';
import './creation.css';

// Création guidée d'un PJ en 9 étapes (capacité « creation »), commune au téléphone et au Comlink.
// Le brouillon reste en mémoire : rien n'est écrit dans la base avant CRÉER LE PJ (sauf la réservation du portrait).
// Pas de relance : une ligne lancée garde sa valeur, même en revenant en arrière.

const ETAPES = ['DOSSIER', 'STATS', 'SAUVEGARDES', 'CLASSE', 'COMPÉTENCES', 'ÉQUIPEMENT', 'IDENTITÉ'] as const;
/** Numéro d'étape du livre affiché pour chaque écran. */
const NUMERO = ['', '1', '2', '3 à 6', '7', '8', '9'];

type Lignes<K extends string> = Partial<Record<K, Tirage>>;

const RESUME: Record<ClasseCle, [string, string]> = {
  marine: ['+10 Combat · +10 Corps · +20 Peur · +1 blessure max', 'Entraînement militaire, Athlétisme + 1 Expert OU 2 Formées'],
  androide: ['+20 Intellect · –10 à 1 stat · +60 Peur · +1 blessure max', 'Linguistique, Informatique, Mathématiques + 1 Expert OU 2 Formées'],
  scientifique: ['+10 Intellect · +5 à 1 stat · +30 Santé mentale', '1 Maître avec son Expert et sa Formée prérequis + 1 Formée'],
  teamster: ['+5 à toutes les stats · +10 à toutes les sauvegardes', 'Équipement industriel, Gravité zéro + 1 Formée ET 1 Expert'],
};

/** Dossier de recrutement : résumé des 4 classes, façon ligne de commande comlink (texte écrit par nous). */
function Dossier() {
  return (
    <div className="dossier">
      <div className="titre-dossier">SAS// DOSSIER DE RECRUTEMENT_</div>
      <div className="gris">&gt; liste --classes · 4 profils disponibles</div>
      {(Object.keys(CLASSES) as ClasseCle[]).map((k) => (
        <div key={k} className="profil">
          <div className="nom">&gt; {CLASSES[k].nom.toUpperCase()}</div>
          <div><span className="gris">STATS  </span>{RESUME[k][0]}</div>
          <div><span className="gris">COMP.  </span>{RESUME[k][1]}</div>
          <div><span className="gris">TRAUMA </span>{CLASSES[k].trauma}</div>
        </div>
      ))}
      <div className="gris">&gt; Formée +10 · Expert +15 · Maître +20. Pour un Expert ou un Maître, il faut au moins un prérequis._</div>
    </div>
  );
}

const DUREE = 1400;

/** Une ligne de dés : on touche les tubes pour la lancer, une seule fois. `affiche` = les deux chiffres montrés. */
function LigneDes({ titre, tirage, affiche, detail, texte, onLancer, saisie, bornes, onSaisie }: {
  titre: string; tirage?: Tirage; affiche: (t: Tirage) => string; detail: (t: Tirage) => string; texte?: string;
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
      <button type="button" className="tubes-ligne" disabled={!!tirage} aria-label={`Lancer : ${titre}`}
        onClick={() => { setDebut(Date.now()); onLancer(); }}>
        <TubeNixie chiffre={a} force={fini || !tirage ? 1 : 0.5 + Math.random() * 0.5} />
        <TubeNixie chiffre={b} force={fini || !tirage ? 1 : 0.5 + Math.random() * 0.5} />
      </button>
      <div className="infos">
        <span className="titre-ligne">{titre}</span>
        <span className="detail">{!tirage ? 'touche les tubes' : fini ? detail(tirage) : '…'}</span>
        {texte && fini && <span className="texte">{texte}</span>}
        {!tirage && saisie && (
          <span className="saisie">
            <input type="text" inputMode="numeric" value={valeur} placeholder={`${bornes[0]}-${bornes[1]}`} aria-label={`Valeur de mes dés : ${titre}`}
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

export function Creation({ catalogue, joueur = null, onCree, onAnnuler }: {
  catalogue: Visage[]; joueur?: Joueur | null; onCree: (persoId: string) => void; onAnnuler?: () => void;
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
        <span className="titre-ecran">SAS// NOUVEAU PJ</span>
        <button type="button" className="touche picto rappel" onClick={() => setAide(true)} aria-label="Rappel des classes" title="Rappel des classes"><PictoCerveau /></button>
      </div>
      <div className="progression">{ETAPES.slice(1).map((e, i) => <span key={e} className={i < etape ? 'fait' : ''} />)}</div>
      {etape > 0 && etape < 6 && <h2>ÉTAPE {NUMERO[etape]} / 9 · {ETAPES[etape]}</h2>}
    </div>
  );

  const pied = (
    <div className="pied-creation">
      <button type="button" className="btn discret" onClick={() => (etape === 0 ? onAnnuler?.() : setEtape(etape - 1))} disabled={etape === 0 && !onAnnuler}>
        {etape === 0 ? 'ANNULER' : 'RETOUR'}
      </button>
      <button type="button" className="btn" disabled={!peutSuivre} onClick={() => setEtape(etape + 1)}>{etape === 0 ? 'COMMENCER' : 'SUIVANT'}</button>
    </div>
  );

  const ligneCarac = <K extends StatCle | SauvegardeCle>(k: K, lignes: Lignes<K>, set: (l: Lignes<K>) => void, sauvegarde: boolean) => (
    <LigneDes key={k} titre={libelleCarac(k)} tirage={lignes[k]} affiche={(t) => deux(t.valeur)}
      detail={(t) => (t.des.length ? `${t.des.join(' + ')} + ${sauvegarde ? 10 : 25} = ${t.valeur}` : `mes dés : ${t.valeur}`)}
      onLancer={() => !lignes[k] && set({ ...lignes, [k]: sauvegarde ? tirerSauvegarde() : tirerStat() })}
      saisie={saisie} bornes={sauvegarde ? BORNES.sauvegarde : BORNES.stat} onSaisie={(n) => !lignes[k] && set({ ...lignes, [k]: saisieManuelle(n) })} />
  );

  const boutonSaisie = (
    <button type="button" className={`btn discret${saisie ? ' on' : ''}`} onClick={() => setSaisie(!saisie)}>
      {saisie ? 'LAISSER L’APPLI LANCER' : 'J’AI LANCÉ MES PROPRES DÉS (SAISIR)'}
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
        <div><b>{CLASSES[classe].nom.toUpperCase()}</b> · PV {pv.valeur} · {apres.blessuresMax} blessures max · {equip.credits.valeur} crédits</div>
        <div>{STATS.map(([k, n]) => `${n} ${apres.stats[k]}`).join(' · ')}</div>
        <div>{SAUVEGARDES.map(([k, n]) => `${n} ${apres.sauvegardes[k]}`).join(' · ')}</div>
        <div>{acquises(classe, choix).map((id) => `${competence(id)?.nom} +${bonusCompetence(id)}`).join(', ')}</div>
      </div>
    );
    return (
      <section className="fiche creation">
        {entete}
        <NouveauPJ catalogue={catalogue} joueur={joueur} extra={extra} recap={recap} onCree={onCree} identite={identite} onIdentite={setIdentite}
          onRetour={() => setEtape(5)} onAnnuler={onAnnuler} />
        {aide && <Voile onFermer={() => setAide(false)} />}
      </section>
    );
  }

  return (
    <section className="fiche creation">
      <MotifHex />
      {entete}

      {etape === 0 && (
        <>
          <Dossier />
          <p className="note"><span className="cerveau-texte"><PictoCerveau /></span> Ce dossier reste disponible à chaque étape, en haut à droite.</p>
        </>
      )}

      {etape === 1 && (
        <>
          <p className="note">Touche les tubes de chaque ligne pour la lancer : 2d10 + 25. Pas de relance.</p>
          {STATS.map(([k]) => ligneCarac(k, stats, setStats, false))}
          {boutonSaisie}
        </>
      )}

      {etape === 2 && (
        <>
          <p className="note">Touche les tubes de chaque ligne pour la lancer : 2d10 + 10. Pas de relance.</p>
          {SAUVEGARDES.map(([k]) => ligneCarac(k, sauv, setSauv, true))}
          {boutonSaisie}
        </>
      )}

      {etape === 3 && base && (
        <>
          <div className="grille g2">
            {(Object.keys(CLASSES) as ClasseCle[]).map((k) => (
              <Touche key={k} className="classe-choix" on={classe === k} onClick={() => changerClasse(k)}>
                <b>{CLASSES[k].nom.toUpperCase()}</b><small>{RESUME[k][0]}</small>
              </Touche>
            ))}
          </div>
          {classe && CLASSES_CREATION[classe].choixStat && (
            <>
              <h2>{CLASSES_CREATION[classe].choixStat === 'moins' ? 'STAT À BAISSER DE 10' : 'STAT À MONTER DE 5'}</h2>
              <div className="grille g4">
                {STATS.map(([k, n]) => <Touche key={k} on={statChoisie === k} onClick={() => setStatChoisie(k)}>{n}</Touche>)}
              </div>
            </>
          )}
          {apres && (
            <div className="grille g4 valeurs-classe">
              {[...STATS, ...SAUVEGARDES].map(([k, n]) => {
                const avant = (base.stats as Record<string, number>)[k] ?? (base.sauvegardes as Record<string, number>)[k];
                const v = (apres.stats as Record<string, number>)[k] ?? (apres.sauvegardes as Record<string, number>)[k];
                const delta = v - avant;
                return <div key={k} className={delta ? 'change' : ''}><small>{n}</small><b>{v}</b><small>{delta ? (delta > 0 ? `+${delta}` : delta) : '·'}</small></div>;
              })}
            </div>
          )}
          {classe && (
            <>
              <LigneDes titre="PV max (1d10 + 10)" tirage={pv} affiche={(t) => deux(t.valeur)}
                detail={(t) => (t.des.length ? `${t.des[0]} + 10 = ${t.valeur}` : `mes dés : ${t.valeur}`)}
                onLancer={() => !pv && setPv(tirerPV())} saisie={saisie} bornes={BORNES.pv} onSaisie={(n) => !pv && setPv(saisieManuelle(n))} />
              <p className="note">Blessures max : {CLASSES_CREATION[classe].blessuresMax} · Stress : 2 (minimum 2)</p>
              <div className="texte-trauma"><b>TRAUMA</b> · {CLASSES[classe].trauma}</div>
            </>
          )}
        </>
      )}

      {etape === 4 && classe && (
        <>
          <p className="note">{CLASSES[classe].nom.toUpperCase()} : {RESUME[classe][1]}.</p>
          <div className="detail-competence">
            {vue && competence(vue) ? (
              <>
                <div className="nom">{competence(vue)!.nom} +{bonusCompetence(vue)}</div>
                <div className="vert">{competence(vue)!.prerequis.length
                  ? `Prérequis (un seul suffit) : ${competence(vue)!.prerequis.map((p) => competence(p)!.nom).join(', ')}` : 'Aucun prérequis.'}</div>
              </>
            ) : <div className="gris">Touche une compétence pour la prendre ou voir ses prérequis.</div>}
            <div className="gris">Choisi : {compteNiveaux(choix).map((n, i) => `${n} ${['Formée(s)', 'Expert', 'Maître'][i]}`).join(', ')} · attendu : {libelleBudget(classe)}</div>
          </div>
          <div className="colonnes">
            {([1, 2, 3] as Niveau[]).map((n) => (
              <div key={n} className="colonne">
                <h2>{['FORMÉE +10', 'EXPERT +15', 'MAÎTRE +20'][n - 1]}</h2>
                {ARBRE.filter((c) => c.niveau === n).map((c) => {
                  const offerte = CLASSES_CREATION[classe].offertes.includes(c.id);
                  const prise = choix.includes(c.id);
                  const possible = competencePossible(c.id, classe, choix);
                  const pre = !!vue && (competence(vue)?.prerequis ?? []).includes(c.id);
                  return (
                    <button type="button" key={c.id} onClick={() => toucherCompetence(c.id)} aria-pressed={offerte || prise}
                      className={['noeud', offerte && 'acquise', prise && 'on', !offerte && !prise && !possible && 'impossible', pre && 'prerequis'].filter(Boolean).join(' ')}>
                      {c.nom}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="legende">
            <span className="carre acquise" />offerte par la classe
            <span className="carre choisie" />choisie
            <span className="carre prerequis" />prérequis (clignote)
          </div>
        </>
      )}

      {etape === 5 && classe && (
        <>
          <p className="note">Touche les tubes de chaque ligne pour la lancer. Pas de relance.</p>
          {tables === null && <p className="note">Le Warden n’a pas encore importé les tables du livre : écris ton équipement à la main.</p>}
          <LigneDes titre={`Lot de départ (1d10, ${CLASSES[classe].nom})`} tirage={equip.lot} affiche={(t) => deux(t.valeur)}
            detail={(t) => `lot ${t.valeur}`} texte={lotTexte} onLancer={() => !equip.lot && setEquip({ ...equip, lot: tirerLot() })}
            saisie={saisie} bornes={BORNES.lot} onSaisie={(n) => !equip.lot && setEquip({ ...equip, lot: saisieManuelle(n) })} />
          <LigneDes titre="Trinket (1d100)" tirage={equip.trinket} affiche={(t) => deux(t.valeur)} detail={(t) => `n° ${deux(t.valeur)}`} texte={trinketTexte}
            onLancer={() => !equip.trinket && setEquip({ ...equip, trinket: tirerD100() })}
            saisie={saisie} bornes={BORNES.d100} onSaisie={(n) => !equip.trinket && setEquip({ ...equip, trinket: saisieManuelle(n) })} />
          <LigneDes titre="Patch (1d100)" tirage={equip.patch} affiche={(t) => deux(t.valeur)} detail={(t) => `n° ${deux(t.valeur)}`} texte={patchTexte}
            onLancer={() => !equip.patch && setEquip({ ...equip, patch: tirerD100() })}
            saisie={saisie} bornes={BORNES.d100} onSaisie={(n) => !equip.patch && setEquip({ ...equip, patch: saisieManuelle(n) })} />
          <LigneDes titre="Crédits (2d10 × 10)" tirage={equip.credits} affiche={(t) => deux(t.valeur / 10)}
            detail={(t) => (t.des.length ? `(${t.des.join(' + ')}) × 10 = ${t.valeur}` : `mes dés : ${t.valeur}`)}
            onLancer={() => !equip.credits && setEquip({ ...equip, credits: tirerCredits() })}
            saisie={saisie} bornes={BORNES.credits} onSaisie={(n) => !equip.credits && setEquip({ ...equip, credits: saisieManuelle(n) })} />
          {tables === null && (
            <div className="nouvelle-arme">
              <label>Équipement (objets séparés par « ; »)<textarea rows={3} value={libre.materiel} maxLength={600} onChange={(e) => setLibre({ ...libre, materiel: e.target.value })} /></label>
              <label>Trinket<input value={libre.trinket} maxLength={80} onChange={(e) => setLibre({ ...libre, trinket: e.target.value })} /></label>
              <label>Patch<input value={libre.patch} maxLength={80} onChange={(e) => setLibre({ ...libre, patch: e.target.value })} /></label>
            </div>
          )}
          {boutonSaisie}
        </>
      )}

      {pied}
      {aide && <Voile onFermer={() => setAide(false)} />}
    </section>
  );
}

/** Le dossier de recrutement par-dessus l'étape en cours (picto cerveau). */
function Voile({ onFermer }: { onFermer: () => void }) {
  return (
    <div className="voile" role="dialog" aria-modal="true" aria-label="Dossier de recrutement" onClick={(e) => e.target === e.currentTarget && onFermer()}>
      <div className="voile-dossier">
        <button type="button" className="btn fermer-haut" onClick={onFermer}>× FERMER</button>
        <Dossier />
      </div>
    </div>
  );
}
