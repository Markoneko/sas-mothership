import { createRoot } from 'react-dom/client';
import { Portrait } from '../ui/Portrait';

// Fiche téléphone. Deux modes prévus : Comlink (synchro avec Miro) et Hors réseau (fiche locale).
function Mobile() {
  return (
    <main style={{ padding: 16 }}>
      <h1 style={{ fontFamily: 'var(--big)', color: 'var(--amb)', margin: 0 }}>SAS//</h1>
      <p style={{ color: 'var(--dim)' }}>Fiche · squelette</p>
      <Portrait alt="Portrait du personnage" />
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Mobile />);
