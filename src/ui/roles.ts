// Rôles de l'appareil (proposition mission-et-warden) : le badge du joueur et le mode Warden,
// gardés dans le navigateur. Même origine pour le téléphone et le Comlink (GitHub Pages) : un badge
// retenu d'un côté l'est aussi de l'autre sur le même navigateur.
import { useEffect, useState } from 'react';
import { empreinteWarden, MOT_WARDEN_MIN } from '../core/mission';
import { creerConfigWarden, lireConfigWarden, type ConfigWarden } from '../data/mission';

const CLE_BADGE = 'sas.badge';
const CLE_WARDEN = 'sas.warden';

const lire = (cle: string): string => { try { return localStorage.getItem(cle) ?? ''; } catch { return ''; } };
const ecrire = (cle: string, v: string) => {
  try { if (v) localStorage.setItem(cle, v); else localStorage.removeItem(cle); } catch { /* navigation privée */ }
};

/** Dernier badge ouvert sur cet appareil : simple raccourci, le badge reste le lien. */
export const badgeRetenu = (): string => lire(CLE_BADGE);
export const retenirBadge = (id: string) => ecrire(CLE_BADGE, id);

export type ResultatWarden = 'ok' | 'refuse' | 'court' | 'erreur';

/**
 * Mode Warden de l'appareil : l'empreinte du mot de passe est gardée (jamais le mot) et comparée
 * à `config/warden` à chaque ouverture. `config` vaut undefined pendant la lecture, null si aucun mot n'est choisi.
 */
export function useWarden() {
  const [config, setConfig] = useState<ConfigWarden | null | undefined>(undefined);
  const [garde, setGarde] = useState(() => lire(CLE_WARDEN));

  useEffect(() => { lireConfigWarden().then(setConfig).catch(() => setConfig(null)); }, []);

  const warden = !!config && !!garde && garde === config.empreinte;

  async function entrer(mot: string): Promise<ResultatWarden> {
    try {
      const c = config ?? await lireConfigWarden();
      if (!c) return 'erreur';
      const e = await empreinteWarden(mot, c.sel);
      if (e !== c.empreinte) return 'refuse';
      ecrire(CLE_WARDEN, e); setGarde(e); setConfig(c);
      return 'ok';
    } catch { return 'erreur'; }
  }

  async function choisir(mot: string): Promise<ResultatWarden> {
    if (mot.trim().length < MOT_WARDEN_MIN) return 'court';
    try {
      const sel = crypto.randomUUID();
      const c = { sel, empreinte: await empreinteWarden(mot, sel) };
      await creerConfigWarden(c);
      ecrire(CLE_WARDEN, c.empreinte); setGarde(c.empreinte); setConfig(c);
      return 'ok';
    } catch { return 'erreur'; }
  }

  const quitter = () => { ecrire(CLE_WARDEN, ''); setGarde(''); };

  return { config, warden, entrer, choisir, quitter };
}
