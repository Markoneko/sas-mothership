// Installer l'appli sur l'écran d'accueil (proposition plein-ecran) : elle s'ouvre alors sans les barres du navigateur.
// Android : le navigateur prévient quand l'installation est possible, et le bouton INSTALLER ouvre sa demande.
// iPhone et iPad : aucun bouton possible, on explique le geste.
import { useSyncExternalStore } from 'react';
import { t, useLangue } from '../ui/langue';

type DemandeInstallation = Event & { prompt: () => Promise<unknown> };

let demande: DemandeInstallation | null = null;
const abonnes = new Set<() => void>();
const noter = (d: DemandeInstallation | null) => { demande = d; abonnes.forEach((f) => f()); };

// Écouté dès le chargement : l'événement peut arriver avant le premier affichage.
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); noter(e as DemandeInstallation); });
window.addEventListener('appinstalled', () => noter(null));

const installee = () =>
  matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches
  || (navigator as { standalone?: boolean }).standalone === true;

// Un iPad récent se présente comme un Mac, mais avec un écran tactile.
const surApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent)
  || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

export function Installer() {
  const l = useLangue();
  const d = useSyncExternalStore((f) => { abonnes.add(f); return () => abonnes.delete(f); }, () => demande);
  if (installee()) return null;
  if (d) {
    // La demande du navigateur ne sert qu'une fois.
    return <button type="button" className="btn discret" onClick={() => { noter(null); d.prompt().catch(() => undefined); }}>{t(l, 'mbInstaller')}</button>;
  }
  return surApple() ? <p className="note">{t(l, 'mbInstallerApple')}</p> : null;
}
