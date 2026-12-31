import test from 'node:test';
import assert from 'node:assert/strict';
import { LIBROS_BIBLIA } from '../data/biblia';
import { FICHAS_LITURGIA } from '../data/liturgia';
import { FICHAS_CATECISMO } from '../data/catecismo';
import { FICHAS_CANONICAS } from '../data/canonico';
import { DIAS_LECTURAS } from '../data/lecturas';
import { GRUPOS_MISTERIOS } from '../data/rosario';
import {
  obtenerInfoDiaLiturgico,
  obtenerMisteriosPorDiaSemana,
} from './liturgyCalendar';
import {
  avanzarCuentaRosario,
  filtrarFichasCatecismo,
  filtrarLibrosBiblia,
  retrocederCuentaRosario,
} from './searchAndFilter';

test('La Biblia Católica contiene exactamente 73 libros (46 AT + 27 NT) y 7 deuterocanónicos', () => {
  assert.equal(LIBROS_BIBLIA.length, 73);
  const at = LIBROS_BIBLIA.filter((b) => b.testamento === 'AT');
  const nt = LIBROS_BIBLIA.filter((b) => b.testamento === 'NT');
  const deutero = LIBROS_BIBLIA.filter((b) => b.esDeuterocanonico);

  assert.equal(at.length, 46);
  assert.equal(nt.length, 27);
  assert.equal(deutero.length, 7);

  const ids = new Set(LIBROS_BIBLIA.map((b) => b.id));
  assert.equal(ids.size, 73);
});

test('Búsqueda bíblica ignora tildes y encuentra por nombre o sigla', () => {
  const porNombre = filtrarLibrosBiblia(LIBROS_BIBLIA, {
    consulta: 'genesis',
    testamento: 'todos',
    bloque: 'todos',
    soloDeuterocanonicos: false,
  });
  assert.ok(porNombre.some((b) => b.id === 'genesis'));

  const porSigla = filtrarLibrosBiblia(LIBROS_BIBLIA, {
    consulta: 'Sab',
    testamento: 'todos',
    bloque: 'todos',
    soloDeuterocanonicos: true,
  });
  assert.ok(porSigla.some((b) => b.id === 'sabiduria'));
  assert.ok(porSigla.every((b) => b.esDeuterocanonico || b.tieneAdicionesDeuterocanonicas));
});

test('Detección de misterios del Rosario según día de la semana (0=Domingo..6=Sábado)', () => {
  assert.equal(obtenerMisteriosPorDiaSemana(0), 'gloriosos');
  assert.equal(obtenerMisteriosPorDiaSemana(1), 'gozosos');
  assert.equal(obtenerMisteriosPorDiaSemana(2), 'dolorosos');
  assert.equal(obtenerMisteriosPorDiaSemana(3), 'gloriosos');
  assert.equal(obtenerMisteriosPorDiaSemana(4), 'luminosos');
  assert.equal(obtenerMisteriosPorDiaSemana(5), 'dolorosos');
  assert.equal(obtenerMisteriosPorDiaSemana(6), 'gozosos');
  assert.equal(GRUPOS_MISTERIOS.length, 4);
  for (const grupo of GRUPOS_MISTERIOS) {
    assert.equal(grupo.misterios.length, 5);
  }
});

test('Contador de Avemarías avanza de 0 a 10 y pasa al siguiente misterio correctamente', () => {
  let estado = { misterioIndice: 0, avemarias: 9 };
  estado = avanzarCuentaRosario(estado);
  assert.deepEqual(estado, { misterioIndice: 0, avemarias: 10 });
  estado = avanzarCuentaRosario(estado);
  assert.deepEqual(estado, { misterioIndice: 1, avemarias: 0 });
  estado = retrocederCuentaRosario(estado);
  assert.deepEqual(estado, { misterioIndice: 0, avemarias: 10 });
});

test('Calendario litúrgico calcula correctamente Adviento, Navidad y Tiempo Ordinario', () => {
  const adviento = obtenerInfoDiaLiturgico(new Date(2026, 11, 15));
  assert.equal(adviento.tiempoLiturgico, 'Tiempo de Adviento');
  assert.equal(adviento.colorLiturgico, 'morado');

  const navidad = obtenerInfoDiaLiturgico(new Date(2026, 11, 25));
  assert.equal(navidad.tiempoLiturgico, 'Tiempo de Navidad');
  assert.equal(navidad.colorLiturgico, 'blanco');

  const ordinario = obtenerInfoDiaLiturgico(new Date(2026, 7, 10));
  assert.equal(ordinario.tiempoLiturgico, 'Tiempo Ordinario');
  assert.equal(ordinario.colorLiturgico, 'verde');
});

test('Fidelidad de citas: Liturgia, Catecismo, Derecho Canónico y vínculos desde Lecturas', () => {
  assert.ok(FICHAS_LITURGIA.length >= 6);
  for (const ficha of FICHAS_LITURGIA) {
    assert.ok(ficha.citaOficial.includes('IGMR'), `Falta cita IGMR en ${ficha.id}`);
  }

  assert.ok(FICHAS_CATECISMO.length >= 4);
  for (const ficha of FICHAS_CATECISMO) {
    assert.match(ficha.citaExacta, /^CIC \d+/);
  }

  assert.ok(FICHAS_CANONICAS.length >= 4);
  for (const ficha of FICHAS_CANONICAS) {
    assert.match(ficha.canonPrincipal, /^can\. \d+/);
  }

  assert.ok(DIAS_LECTURAS.length >= 2);
  const idsCatecismo = new Set(FICHAS_CATECISMO.map((c) => c.id));
  for (const dia of DIAS_LECTURAS) {
    assert.ok(
      idsCatecismo.has(dia.contextoCelebracion.catecismoRelacionadoId),
      `Enlace de Catecismo inválido en ${dia.id}`
    );
  }

  const filtradas = filtrarFichasCatecismo(FICHAS_CATECISMO, 'sacramentos', 'eucaristia');
  assert.ok(filtradas.some((c) => c.citaExacta === 'CIC 1324'));
});
