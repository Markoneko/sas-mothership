/** Choix du PJ affiché et bouton « + PJ », sous la barre du haut : même navigation dans Miro et sur le téléphone. */
export function ChoixPJ({ groupes, choisi, onChoisir, onNouveau, nouveauDesactive }: {
  /** PJ proposés, par groupe (un groupe par équipage dans Miro ; un seul groupe sans titre sur le téléphone). */
  groupes: { titre?: string; pjs: { id: string; nom: string }[] }[];
  choisi: string;
  onChoisir: (id: string) => void;
  onNouveau: () => void;
  nouveauDesactive?: boolean;
}) {
  const connu = groupes.some((g) => g.pjs.some((x) => x.id === choisi));
  const option = (x: { id: string; nom: string }) => <option key={x.id} value={x.id}>{x.nom}</option>;
  return (
    <div className="ligne choix-pj">
      <select value={connu ? choisi : ''} onChange={(e) => onChoisir(e.target.value)} aria-label="PJ">
        {!connu && <option value="">— choisir un PJ —</option>}
        {groupes.map((g, i) => (g.titre
          ? <optgroup key={i} label={g.titre}>{g.pjs.map(option)}</optgroup>
          : g.pjs.map(option)))}
      </select>
      <button type="button" className="btn" onClick={onNouveau} disabled={nouveauDesactive}>+ PJ</button>
    </div>
  );
}
