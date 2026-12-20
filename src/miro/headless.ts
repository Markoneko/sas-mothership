// Point d'entrée chargé par Miro, sans interface, tant que le tableau est ouvert avec l'app.
// Ouvre le Comlink au clic sur l'icône, et fait suivre les pions quand un téléphone change un personnage.
import { suivreTableau } from './synchro';

export async function init(): Promise<void> {
  miro.board.ui.on('icon:click', async () => {
    await miro.board.ui.openPanel({ url: 'panel.html' });
  });
  await suivreTableau();
  // La mission du tableau peut être créée depuis le Comlink après le chargement : on revérifie régulièrement.
  setInterval(() => { suivreTableau().catch(() => undefined); }, 10_000);
}

init();
