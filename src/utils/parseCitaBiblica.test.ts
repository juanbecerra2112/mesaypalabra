import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { LibroMeta } from '../types/biblia';
import {
  equivalenciaSalmoVulgata,
  filtrarLibrosPorTexto,
  formatearCitaBiblica,
  parseCitaBiblica,
} from './parseCitaBiblica';

const catalogo: LibroMeta[] = JSON.parse(
  readFileSync(resolve('public/data/biblia/index.json'), 'utf8')
);

test('public/data/biblia/index.json contiene exactamente los 73 libros del canon católico', () => {
  assert.equal(catalogo.length, 73);
  const at = catalogo.filter((l) => l.testamento === 'AT');
  const nt = catalogo.filter((l) => l.testamento === 'NT');
  assert.equal(at.length, 46);
  assert.equal(nt.length, 27);

  // Verificar conteos exactos por grupo
  assert.equal(at.filter((l) => l.grupo === 'pentateuco').length, 5);
  assert.equal(at.filter((l) => l.grupo === 'historicos').length, 16);
  assert.equal(at.filter((l) => l.grupo === 'sapienciales').length, 7);
  assert.equal(at.filter((l) => l.grupo === 'profetas-mayores').length, 6);
  assert.equal(at.filter((l) => l.grupo === 'profetas-menores').length, 12);

  assert.equal(nt.filter((l) => l.grupo === 'evangelios').length, 4);
  assert.equal(nt.filter((l) => l.grupo === 'hechos').length, 1);
  assert.equal(nt.filter((l) => l.grupo === 'paulinas').length, 14);
  assert.equal(nt.filter((l) => l.grupo === 'catolicas').length, 7);
  assert.equal(nt.filter((l) => l.grupo === 'apocalipsis').length, 1);
});

test('parseCitaBiblica reconoce formatos variados y alias de Torres Amat / Vulgata', () => {
  const jn = parseCitaBiblica('Jn 3, 16', catalogo);
  assert.equal(jn?.libroId, 'juan');
  assert.equal(jn?.capitulo, 3);
  assert.equal(jn?.versiculoInicio, 16);
  assert.equal(jn?.versiculoFin, undefined);

  const lc = parseCitaBiblica('Lc 2, 16-21', catalogo);
  assert.equal(lc?.libroId, 'lucas');
  assert.equal(lc?.capitulo, 2);
  assert.equal(lc?.versiculoInicio, 16);
  assert.equal(lc?.versiculoFin, 21);
  assert.equal(formatearCitaBiblica(lc!), 'Lc 2, 16-21');

  const cor = parseCitaBiblica('1 Cor 13, 1-13', catalogo);
  assert.equal(cor?.libroId, '1-corintios');
  assert.equal(cor?.capitulo, 13);
  assert.equal(cor?.versiculoInicio, 1);
  assert.equal(cor?.versiculoFin, 13);

  const mt = parseCitaBiblica('Mt 5', catalogo);
  assert.equal(mt?.libroId, 'mateo');
  assert.equal(mt?.capitulo, 5);
  assert.equal(mt?.versiculoInicio, undefined);

  const sal = parseCitaBiblica('Sal 22', catalogo);
  assert.equal(sal?.libroId, 'salmos');
  assert.equal(sal?.capitulo, 22);

  const pe = parseCitaBiblica('2 Pe 1,4', catalogo);
  assert.equal(pe?.libroId, '2-pedro');
  assert.equal(pe?.capitulo, 1);
  assert.equal(pe?.versiculoInicio, 4);

  const gn = parseCitaBiblica('genesis 1', catalogo);
  assert.equal(gn?.libroId, 'genesis');
  assert.equal(gn?.capitulo, 1);

  // Alias clásicos de Torres Amat
  const sir = parseCitaBiblica('Sirácida 2, 1-5', catalogo);
  assert.equal(sir?.libroId, 'eclesiastico');

  const par = parseCitaBiblica('1 Paralipomenos 16, 8', catalogo);
  assert.equal(par?.libroId, '1-cronicas');

  // Capítulo fuera de rango debe devolver null
  assert.equal(parseCitaBiblica('Mt 99', catalogo), null);
});

test('filtrarLibrosPorTexto encuentra alias clásicos y equivalenciaSalmoVulgata calcula desplazamientos', () => {
  const paralip = filtrarLibrosPorTexto(catalogo, 'paralipomenos');
  assert.equal(paralip.length, 2);

  const sal22 = equivalenciaSalmoVulgata(22);
  assert.equal(sal22.liturgico, '23');
  assert.equal(sal22.desplazado, true);

  const sal50 = equivalenciaSalmoVulgata(50);
  assert.equal(sal50.liturgico, '51');

  const sal1 = equivalenciaSalmoVulgata(1);
  assert.equal(sal1.liturgico, '1');
  assert.equal(sal1.desplazado, false);
});
