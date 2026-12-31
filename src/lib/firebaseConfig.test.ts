import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFirebaseConfig,
  formatFirebaseStatusLabel,
  hasRequiredFirebaseCredentials,
} from './firebaseConfig';

test('Credenciales vacías o con espacios devuelven isFirebaseConfigured = false', () => {
  const emptyCfg = buildFirebaseConfig({
    VITE_FIREBASE_API_KEY: '',
    VITE_FIREBASE_PROJECT_ID: '',
  });
  assert.equal(hasRequiredFirebaseCredentials(emptyCfg), false);

  const whitespaceCfg = buildFirebaseConfig({
    VITE_FIREBASE_API_KEY: '   ',
    VITE_FIREBASE_PROJECT_ID: 'mi-proyecto',
  });
  assert.equal(hasRequiredFirebaseCredentials(whitespaceCfg), false);

  const missingProjectCfg = buildFirebaseConfig({
    VITE_FIREBASE_API_KEY: 'AIzaTestKey',
    VITE_FIREBASE_PROJECT_ID: '',
  });
  assert.equal(hasRequiredFirebaseCredentials(missingProjectCfg), false);
});

test('Credenciales completas devuelven isFirebaseConfigured = true y limpian espacios', () => {
  const validCfg = buildFirebaseConfig({
    VITE_FIREBASE_API_KEY: ' AIzaTestKey ',
    VITE_FIREBASE_AUTH_DOMAIN: ' mesa-y-palabra.firebaseapp.com ',
    VITE_FIREBASE_PROJECT_ID: ' mesa-y-palabra ',
    VITE_FIREBASE_STORAGE_BUCKET: ' mesa-y-palabra.appspot.com ',
    VITE_FIREBASE_MESSAGING_SENDER_ID: ' 1234567890 ',
    VITE_FIREBASE_APP_ID: ' 1:1234567890:web:abc ',
  });
  assert.equal(hasRequiredFirebaseCredentials(validCfg), true);
  assert.equal(validCfg.projectId, 'mesa-y-palabra');
  assert.equal(validCfg.apiKey, 'AIzaTestKey');
});

test('Etiqueta de estado en /admin refleja conexión o credenciales pendientes', () => {
  assert.equal(
    formatFirebaseStatusLabel(false, ''),
    'Pendiente: faltan credenciales en .env'
  );
  assert.equal(
    formatFirebaseStatusLabel(true, 'mesa-y-palabra'),
    'Conectado al proyecto mesa-y-palabra'
  );
});
