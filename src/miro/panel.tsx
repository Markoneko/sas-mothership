import { createRoot } from 'react-dom/client';
import { Portrait } from '../ui/Portrait';

// Panneau Miro (interface Comlink). Squelette : le contenu arrive avec les specs OpenSpec.
function Panel() {
  return (
    <main style={{ padding: 10 }}>
      <h1 style={{ fontFamily: 'var(--big)', color: 'var(--amb)', margin: 0 }}>SAS//</h1>
      <p style={{ color: 'var(--dim)' }}>Comlink · squelette</p>
      <Portrait alt="Portrait du personnage" />
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<Panel />);
