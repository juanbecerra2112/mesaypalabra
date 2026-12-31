export interface FirebaseEnvSource {
  VITE_FIREBASE_API_KEY?: string;
  VITE_FIREBASE_AUTH_DOMAIN?: string;
  VITE_FIREBASE_PROJECT_ID?: string;
  VITE_FIREBASE_STORAGE_BUCKET?: string;
  VITE_FIREBASE_MESSAGING_SENDER_ID?: string;
  VITE_FIREBASE_APP_ID?: string;
}

export interface FirebaseClientConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

function cleanEnvValue(value?: string): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function buildFirebaseConfig(env: FirebaseEnvSource): FirebaseClientConfig {
  return {
    apiKey: cleanEnvValue(env.VITE_FIREBASE_API_KEY),
    authDomain: cleanEnvValue(env.VITE_FIREBASE_AUTH_DOMAIN),
    projectId: cleanEnvValue(env.VITE_FIREBASE_PROJECT_ID),
    storageBucket: cleanEnvValue(env.VITE_FIREBASE_STORAGE_BUCKET),
    messagingSenderId: cleanEnvValue(env.VITE_FIREBASE_MESSAGING_SENDER_ID),
    appId: cleanEnvValue(env.VITE_FIREBASE_APP_ID),
  };
}

export function hasRequiredFirebaseCredentials(config: FirebaseClientConfig): boolean {
  return config.apiKey.length > 0 && config.projectId.length > 0;
}

export function formatFirebaseStatusLabel(
  isConfigured: boolean,
  projectId: string
): string {
  if (isConfigured && projectId.trim().length > 0) {
    return `Conectado al proyecto ${projectId.trim()}`;
  }
  return 'Pendiente: faltan credenciales en .env';
}
