// Point d'entrée chargé par Miro, sans interface.
// Ouvre le panneau Comlink au clic sur l'icône de l'app ou sur le pion d'un personnage.
export async function init(): Promise<void> {
  miro.board.ui.on('icon:click', async () => {
    await miro.board.ui.openPanel({ url: 'panel.html' });
  });
  miro.board.ui.on('app_card:open', async (event) => {
    const id = event.appCard?.id;
    await miro.board.ui.openPanel({ url: 'panel.html' + (id ? '?pion=' + encodeURIComponent(id) : '') });
  });
}

init();
