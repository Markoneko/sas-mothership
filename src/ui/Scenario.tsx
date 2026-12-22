// Onglets PJ, PNJ et MATÉRIEL d'une mission, et chargement de son scénario (capacité « scenario »).
// Écrits une fois pour la page Warden du téléphone et le Comlink Warden. Jamais affichés à un joueur.
import { useEffect, useState, type ReactNode } from 'react';
import { compter, validerScenario, type Scenario } from '../core/scenario';
import type { Personnage } from '../data/mission';
import { modifierScenario, suivreScenario } from '../data/scenario';
import { FichesPnj } from './Pnj';
import { MaterielScenario } from './MaterielScenario';
import { t, useLangue } from './langue';
import { useCatalogue } from './useCatalogue';
import { abonnements } from './usePJ';

export type Onglet = 'pj' | 'pnj' | 'materiel';

/** Ce dont les onglets ont besoin pour changer le scénario ; `false` si la base refuse. */
export type ModifierScenario = (f: (s: Scenario) => Scenario) => Promise<boolean>;

function ChargerScenario({ s, modifier }: { s: Scenario; modifier: ModifierScenario }) {
  const l = useLangue();
  const cat = useCatalogue();
  const [attente, setAttente] = useState<Scenario | null>(null);
  const [message, setMessage] = useState<{ texte: string; refus?: boolean } | null>(null);
  const { p, o } = compter(s);

  async function ecrire(n: Scenario) {
    setAttente(null);
    if (await modifier(() => n)) setMessage({ texte: t(l, 'scCharge', { s: n.scenario, ...compter(n) }) });
  }
  async function lire(fichier: File | undefined) {
    if (!fichier) return;
    setMessage(null); setAttente(null);
    let r: Scenario | string;
    try { r = validerScenario(JSON.parse(await fichier.text()), cat ?? null); } catch { r = t(l, 'wdIllisible'); }
    if (typeof r === 'string') setMessage({ texte: t(l, 'wdImportRefuse', { r }), refus: true });
    else if (p + o > 0) setAttente(r);
    else ecrire(r);
  }
  return (
    <div className="charger-scenario">
      {s.scenario && <h2>{s.scenario}</h2>}
      {attente ? (
        <div className="remplacer-scenario" role="alertdialog" aria-label={t(l, 'scRemplacer')}>
          <p>{t(l, 'scRemplacerAide', { s: attente.scenario, ...compter(attente) })}</p>
          <div className="grille g2">
            <button type="button" className="btn discret" onClick={() => setAttente(null)}>{t(l, 'scAnnuler')}</button>
            <button type="button" className="btn rouge-plein" onClick={() => ecrire(attente)}>{t(l, 'scRemplacer')}</button>
          </div>
        </div>
      ) : (
        <label className={`btn fichier${s.scenario ? ' discret' : ''}`}>{t(l, s.scenario ? 'scChanger' : 'scCharger')}
          <input type="file" accept="application/json,.json" onChange={(e) => { lire(e.target.files?.[0]); e.target.value = ''; }} />
        </label>
      )}
      {message && <p className={message.refus ? 'refus' : 'note'} role="status">{message.texte}</p>}
    </div>
  );
}

/** Les trois onglets de la mission. `children` : l'onglet PJ, propre à chaque écran. */
export function OngletsMission({ missionId, pjs, onglet, onOnglet, children }: {
  missionId: string; pjs: Personnage[]; onglet: Onglet; onOnglet: (o: Onglet) => void; children: ReactNode;
}) {
  const l = useLangue();
  const [s, setS] = useState<Scenario | null>(null);
  const [chapitre, setChapitre] = useState('');
  const [refus, setRefus] = useState(false);
  useEffect(() => {
    setS(null); setRefus(false);
    const ab = abonnements();
    suivreScenario(missionId, setS).then(ab.garder).catch(() => undefined);
    return ab.arreter;
  }, [missionId]);

  const modifier: ModifierScenario = async (f) => {
    try { await modifierScenario(missionId, f); setRefus(false); return true; } catch { setRefus(true); return false; }
  };
  const c = s?.chapitres.find((x) => x.id === chapitre) ?? s?.chapitres[0];
  const p = s ? compter(s).p : 0;
  const onglets: [Onglet, string][] = [
    ['pj', `${t(l, 'scPJ')} · ${pjs.length}`], ['pnj', `${t(l, 'scPNJ')}${p ? ` · ${p}` : ''}`], ['materiel', t(l, 'scMateriel')],
  ];
  return (
    <>
      <div className="onglets" role="tablist">
        {onglets.map(([k, nom]) => <button type="button" role="tab" key={k} aria-selected={onglet === k} className={onglet === k ? 'on' : ''} onClick={() => onOnglet(k)}>{nom}</button>)}
      </div>
      {onglet === 'pj' && children}
      {onglet !== 'pj' && (!s || !c ? <p className="note">{t(l, 'mbConnexion')}</p> : (
        <section className="fiche scenario">
          {refus && <p className="refus" role="alert">{t(l, 'scRefus')}</p>}
          <ChargerScenario s={s} modifier={modifier} />
          {s.chapitres.length > 1 && (
            <div className="chapitres" role="tablist">
              {s.chapitres.map((x) => (
                <button type="button" role="tab" key={x.id} aria-selected={x === c} className={x === c ? 'on' : ''} onClick={() => setChapitre(x.id)}><b>{x.titre}</b><small>{x.lieu}</small></button>
              ))}
            </div>
          )}
          {onglet === 'pnj' ? <FichesPnj key={c.id} s={s} c={c} modifier={modifier} />
            : <MaterielScenario key={c.id} s={s} c={c} missionId={missionId} pjs={pjs} modifier={modifier} />}
        </section>
      ))}
    </>
  );
}
