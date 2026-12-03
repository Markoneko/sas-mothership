// Point d'entrée chargé par Miro, sans interface, tant que le tableau est ouvert avec l'app.
// Ouvre le Comlink au clic sur l'icône, et fait suivre les pions quand un téléphone change un personnage.
import { suivreTableau } from './synchro';

export async function init(): Promise<void> {
  miro.board.ui.on('icon:click', async () => {
    await miro.board.ui.openPanel({ url: 'panel.html' });
  });
  await suivreTableau();
  // Un équipage peut être ajouté au tableau depuis le Comlink après le chargement : on revérifie régulièrement.
  setInterval(() => { suivreTableau().catch(() => undefined); }, 10_000);
}

init();
