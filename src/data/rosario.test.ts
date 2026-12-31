import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GRUPOS_MISTERIOS,
  ORACIONES_ROSARIO,
  generarPasosRosario,
} from './rosario';
import { calcularGeometriaRosario } from '../utils/rosarioGeometry';

test('Existen 4 grupos de misterios completos (20 misterios en total) con citas bíblicas y frutos', () => {
  assert.equal(GRUPOS_MISTERIOS.length, 4);
  let totalMisterios = 0;

  for (const grupo of GRUPOS_MISTERIOS) {
    assert.equal(grupo.misterios.length, 5);
    grupo.misterios.forEach((m, idx) => {
      totalMisterios++;
      assert.equal(m.numero, idx + 1);
      assert.ok(m.titulo.length > 5);
      assert.ok(m.citaBiblica.length > 3);
      assert.ok(m.textoBiblicoBreve.length > 80, `Texto bíblico breve demasiado corto en ${m.titulo}`);
      assert.ok(m.fruto.length > 10);
    });
  }

  assert.equal(totalMisterios, 20);
  assert.ok(ORACIONES_ROSARIO.jaculatoriaFatima.texto.includes('Oh Jesús mío'));
  assert.ok(ORACIONES_ROSARIO.salve.texto.includes('Reina y Madre'));
  assert.ok(ORACIONES_ROSARIO.oracionFinal.texto.includes('Hijo unigénito'));
});

test('generarPasosRosario construye los 67 pasos exactos desde la Cruz hasta La Salve final', () => {
  const dolorosos = GRUPOS_MISTERIOS.find((g) => g.id === 'dolorosos')!;
  const pasos = generarPasosRosario(dolorosos);

  assert.equal(pasos.length, 67);
  assert.equal(pasos[0].tipo, 'cruz');
  assert.equal(pasos[1].tipo, 'padrenuestro_inicial');
  assert.equal(pasos[2].tipo, 'avemaria_inicial');
  assert.equal(pasos[2].numeroAvemaria, 1);
  assert.equal(pasos[4].tipo, 'avemaria_inicial');
  assert.equal(pasos[4].numeroAvemaria, 3);
  assert.equal(pasos[5].tipo, 'gloria_inicial');

  // Primera decena comienza en índice 6
  assert.equal(pasos[6].tipo, 'misterio_anuncio');
  assert.equal(pasos[6].decena, 1);
  assert.equal(pasos[6].misterio?.numero, 1);

  assert.equal(pasos[7].tipo, 'avemaria_decena');
  assert.equal(pasos[7].decena, 1);
  assert.equal(pasos[7].numeroAvemaria, 1);

  assert.equal(pasos[16].tipo, 'avemaria_decena');
  assert.equal(pasos[16].decena, 1);
  assert.equal(pasos[16].numeroAvemaria, 10);

  assert.equal(pasos[17].tipo, 'gloria_decena');
  assert.equal(pasos[17].decena, 1);

  // Segunda decena comienza en índice 18
  assert.equal(pasos[18].tipo, 'misterio_anuncio');
  assert.equal(pasos[18].decena, 2);
  assert.equal(pasos[18].misterio?.titulo, 'La flagelación del Señor');

  // Último paso: La Salve final
  assert.equal(pasos[66].tipo, 'salve_final');
});

test('La geometría del SVG asigna un nodo único dentro del viewBox para cada uno de los 67 pasos', () => {
  const gozosos = GRUPOS_MISTERIOS[0];
  const pasos = generarPasosRosario(gozosos);
  const geo = calcularGeometriaRosario(pasos);

  assert.equal(geo.nodos.length, 67);
  assert.equal(geo.etiquetasDecenas.length, 5);

  for (const nodo of geo.nodos) {
    assert.ok(nodo.x > 10 && nodo.x < geo.ancho - 10, `Nodo fuera de X: ${nodo.x}`);
    assert.ok(nodo.y > 10 && nodo.y < geo.alto - 10, `Nodo fuera de Y: ${nodo.y}`);
  }
});
