// Connexion à Firebase (données seulement ; le code est servi par GitHub Pages).
// La configuration web vient des variables VITE_FIREBASE_* (.env local, secrets GitHub au build).
import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};

export const firebaseConfigure = (): boolean => !!(config.apiKey && config.projectId && config.appId);

let app: FirebaseApp | null = null;
let pret: Promise<Firestore> | null = null;

/** Firestore, après connexion anonyme. Échoue si la configuration manque. */
export function base(): Promise<Firestore> {
  if (!firebaseConfigure()) return Promise.reject(new Error('Firebase non configuré'));
  if (!pret) {
    app = initializeApp(config);
    const a = app;
    pret = signInAnonymously(getAuth(a)).then(() => getFirestore(a));
  }
  return pret;
}
