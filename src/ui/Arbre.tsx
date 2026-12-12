import { useState } from 'react';
import { COMPETENCES, competence, debloque, statutCompetence, type Niveau } from '../core/competences';
import { nomCompetence, t, type Langue } from './langue';

/** Arbre des compétences en consultation (capacité « fiche-personnage ») : statut, prérequis qui clignotent, ce qui est débloqué. */
export function Arbre({ acquises, l, onRetour }: { acquises: string[]; l: Langue; onRetour: () => void }) {
  const [sel, setSel] = useState(acquises[acquises.length - 1] ?? 'entrainement-militaire');
  const s = competence(sel)!;
  const debl = debloque(sel).map((x) => x.id);
  const statut = statutCompetence(sel, acquises);
  const nom = (id: string) => nomCompetence(l, id);

  return (
    <section className="fiche arbre">
      <div className="entete-ecran">
        <button type="button" className="touche retour" onClick={onRetour}>{t(l, 'retourFiche')}</button>
        <h2 className="titre-ecran">{t(l, 'arbreTitre')}</h2>
      </div>
      <div className="detail-competence" aria-live="polite">
        <div className="nom">{nom(sel)} +{[0, 10, 15, 20][s.niveau]}</div>
        <div>{t(l, statut)}</div>
        <div className="vert">{s.prerequis.length
          ? t(l, 'prerequis') + s.prerequis.map((p) => `${acquises.includes(p) ? '✓' : '·'} ${nom(p)}`).join(', ')
          : t(l, 'aucunPrerequis')}</div>
        <div className="gris">{debl.length ? t(l, 'debloque') + debl.map(nom).join(', ') : t(l, 'debloqueRien')}</div>
      </div>
      <div className="colonnes">
        {([1, 2, 3] as Niveau[]).map((n) => (
          <div key={n} className="colonne">
            <h2>{t(l, n === 1 ? 'forme' : n === 2 ? 'expert' : 'maitre')}</h2>
            {COMPETENCES.filter((c) => c.niveau === n).map((c) => (
              <button type="button" key={c.id} onClick={() => setSel(c.id)} aria-pressed={c.id === sel}
                className={['noeud', acquises.includes(c.id) && 'acquise', c.id === sel && 'on',
                  s.prerequis.includes(c.id) && 'prerequis', debl.includes(c.id) && 'debloquee'].filter(Boolean).join(' ')}>
                {nom(c.id)}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="legende">
        <span className="carre acquise" />{t(l, 'legendeAcquise')}
        <span className="carre prerequis" />{t(l, 'legendePrerequis')}
        <span className="carre debloquee" />{t(l, 'legendeDebloque')}
      </div>
      <p className="note">{t(l, 'consultation')}</p>
    </section>
  );
}
