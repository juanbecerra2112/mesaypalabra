import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARCHIVOS_HORA,
  REPO_RAW_BASES,
  buildHoraUrl,
  buildHoraUrls,
} from '../config/liturgiaSource';
import {
  ErrorCargaLiturgia,
  decodificarHtmlBytes,
  htmlATextoLimpio,
} from './liturgiaAutoLoader';

test('buildHoraUrls construye candidatas main/master sin desfase horario y siempre con día de 2 dígitos', () => {
  assert.equal(Object.keys(ARCHIVOS_HORA).length, 7);
  assert.equal(ARCHIVOS_HORA.oficio, 'oficio.htm');
  assert.equal(ARCHIVOS_HORA.laudes, 'laudes.htm');
  assert.equal(ARCHIVOS_HORA.tercia, 'tercia.htm');
  assert.equal(ARCHIVOS_HORA.sexta, 'sexta.htm');
  assert.equal(ARCHIVOS_HORA.nona, 'nona.htm');
  assert.equal(ARCHIVOS_HORA.visperas, 'visperas.htm');
  assert.equal(ARCHIVOS_HORA.completas, 'completas.htm');

  const dic31 = buildHoraUrls('2026-12-31', 'laudes');
  assert.equal(dic31.length, 2);
  assert.equal(dic31[0], `${REPO_RAW_BASES[0]}/2026/dic/31/laudes.htm`);
  assert.equal(dic31[1], `${REPO_RAW_BASES[1]}/2026/dic/31/laudes.htm`);

  const sep05 = buildHoraUrls('2026-09-05', 'visperas');
  assert.equal(sep05.length, 2);
  assert.equal(sep05[0], `${REPO_RAW_BASES[0]}/2026/sep/05/visperas.htm`);
  assert.equal(sep05[1], `${REPO_RAW_BASES[1]}/2026/sep/05/visperas.htm`);

  assert.equal(
    buildHoraUrl('2026-01-01', 'completas'),
    `${REPO_RAW_BASES[0]}/2026/ene/01/completas.htm`
  );
  assert.throws(() => buildHoraUrls('31-12-2026', 'laudes'));
  assert.throws(() => buildHoraUrls('2026-13-01', 'laudes'));

  const err404 = new ErrorCargaLiturgia('No disponible', sep05[0], 404);
  assert.equal(err404.code, 'NOT_PUBLISHED');

  const errRed = new ErrorCargaLiturgia('Sin red', sep05[0], 500);
  assert.equal(errRed.code, 'NETWORK_OR_PARSE');
});

test('decodificarHtmlBytes soporta UTF-8 estricto y fallback windows-1252 sin corromper tildes ni eñes', () => {
  const textoUtf8 = '<meta charset="utf-8"><p>Oración de la mañana · Señor</p>';
  const bufUtf8 = new TextEncoder().encode(textoUtf8).buffer;
  assert.equal(decodificarHtmlBytes(bufUtf8), textoUtf8);

  const bytesWin1252 = new Uint8Array([
    0x4f, 0x72, 0x61, 0x63, 0x69, 0xf3, 0x6e, 0x20,
    0x6d, 0x61, 0xf1, 0x61, 0x6e, 0x61,
  ]);
  assert.equal(decodificarHtmlBytes(bytesWin1252.buffer), 'Oración mañana');

  const prefijo = new TextEncoder().encode('<meta charset="windows-1252"><p>');
  const sufijo = new TextEncoder().encode('</p>');
  const combinado = new Uint8Array(prefijo.length + bytesWin1252.length + sufijo.length);
  combinado.set(prefijo, 0);
  combinado.set(bytesWin1252, prefijo.length);
  combinado.set(sufijo, prefijo.length + bytesWin1252.length);
  const decodificado = decodificarHtmlBytes(combinado.buffer);
  assert.ok(decodificado.includes('Oración mañana'));
});

test('htmlATextoLimpio elimina scripts, selector de tamaño y navegación final', () => {
  const limpio = htmlATextoLimpio(
    '<script>bad()</script><p>tamaño: A A A</p><h1>LAUDES</h1><p>V. Se&ntilde;or.<br>R. Am&eacute;n.</p><p>Of La Tr Sx Nn Vs Cm</p>'
  );
  assert.ok(!limpio.includes('<'));
  assert.ok(!limpio.includes('bad'));
  assert.ok(!limpio.toLowerCase().includes('tamaño'));
  assert.ok(!limpio.includes('Of La Tr'));
  assert.ok(limpio.includes('LAUDES'));
  assert.ok(limpio.includes('V. Señor.\nR. Amén.'));
});
