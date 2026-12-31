import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTextoMisaDiaria, resumirParseoMisa } from './parseMisaDiaria';

const MUESTRA_SOLEMNIDAD = `
RITOS INICIALES
VIERNES 1 DE ENERO
TIEMPO DE NAVIDAD
SANTA MARÍA, MADRE DE DIOS
Solemnidad - Blanco
(Ver Ordinario de la Misa)

Del Martirologio Romano
Solemnidad de Santa María, Madre de Dios, en la octava de la Natividad del Señor.

Antífona de entrada
Salve, Madre santa, que diste a luz al Rey que gobierna el cielo y la tierra por los siglos de los siglos.

Se dice Gloria.

ORACIÓN COLECTA
Oh Dios, que por la fecunda virginidad de María diste al género humano el premio de la salvación eterna.

LITURGIA DE LA PALABRA
Invocarán mi Nombre sobre los israelitas, y yo los bendeciré
Lectura del libro de los Números
Núm 6, 22-27
El Señor habló a Moisés y le dijo: «Di a Aarón y a sus hijos: Así bendeciréis a los israelitas».
Palabra de Dios.

SALMO RESPONSORIAL Sal 66, 2-3. 5. 6 y 8
R. El Señor tenga piedad y nos bendiga.

El Señor tenga piedad y nos bendiga,
ilumine su rostro sobre nosotros.

Que canten de alegría las naciones,
porque riges el mundo con justicia.

Dios envió a su Hijo, nacido de mujer
Lectura de la carta del apóstol san Pablo a los Gálatas
Gál 4, 4-7
Hermanos: Cuando llegó la plenitud de los tiempos, Dios envió a su Hijo, nacido de mujer.
Palabra de Dios.

EVANGELIO
ACLAMACIÓN AL EVANGELIO Heb 1, 1-2
Aleluya. En distintas ocasiones habló Dios antiguamente a nuestros padres por los profetas. Aleluya.

EVANGELIO
Los pastores encontraron a María, a José y al niño
+ Evangelio de nuestro Señor Jesucristo según san Lucas
Lc 2, 16-21
En aquel tiempo, los pastores fueron rápidamente hacia Belén y encontraron a María, a José y al niño acostado en el pesebre.
Palabra del Señor.

Credo.

LITURGIA EUCARÍSTICA
ORACIÓN SOBRE LAS OFRENDAS
Señor y Dios nuestro, que das principio y término a todo bien, concédenos que así como nos gloriamos en la solemnidad de la Madre de Dios...

Prefacio I de Santa María Virgen: En la maternidad.
En las Plegarias eucarísticas I, II y III se hace mención propia de la maternidad de María.

Antífona de comunión Heb 13, 8
Jesucristo es el mismo ayer, hoy y siempre.

ORACIÓN DESPUÉS DE LA COMUNIÓN
Llenos de alegría, Señor, hemos recibido el sacramento celestial; te rogamos nos ayude a alcanzar la vida eterna.
`;

test('parseTextoMisaDiaria extrae solemnidad completa y maneja doble encabezado EVANGELIO', () => {
  const misa = parseTextoMisaDiaria(
    MUESTRA_SOLEMNIDAD,
    '2027-01-01',
    'https://www.eucaristiadiaria.cl/dia_cal.php?fecha=2027-01-01'
  );

  assert.equal(misa.encabezadoFecha, 'VIERNES 1 DE ENERO');
  assert.equal(misa.tiempoLiturgico, 'TIEMPO DE NAVIDAD');
  assert.equal(misa.celebracion, 'SANTA MARÍA, MADRE DE DIOS');
  assert.equal(misa.rango, 'Solemnidad');
  assert.equal(misa.colorLiturgico, 'Blanco');
  assert.ok(misa.martirologio?.includes('octava de la Natividad'));
  assert.ok(misa.antifonaEntrada?.texto.includes('Salve, Madre santa'));
  assert.equal(misa.seDiceGloria, true);
  assert.ok(misa.oracionColecta?.includes('fecunda virginidad de María'));

  // Lecturas
  assert.ok(misa.primeraLectura);
  assert.equal(misa.primeraLectura.titulo, 'Invocarán mi Nombre sobre los israelitas, y yo los bendeciré');
  assert.ok(misa.primeraLectura.texto.includes('Así bendeciréis a los israelitas'));
  assert.equal(misa.primeraLectura.conclusion, 'Palabra de Dios.');

  assert.ok(misa.salmo);
  assert.equal(misa.salmo.cita, 'Sal 66, 2-3. 5. 6 y 8');
  assert.equal(misa.salmo.respuesta, 'El Señor tenga piedad y nos bendiga.');
  assert.equal(misa.salmo.estrofas.length, 2);

  assert.ok(misa.segundaLectura);
  assert.equal(misa.segundaLectura.titulo, 'Dios envió a su Hijo, nacido de mujer');
  assert.ok(misa.segundaLectura.texto.includes('plenitud de los tiempos'));

  // Doble encabezado EVANGELIO sin sobrescribir Aclamación ni perder subtítulo
  assert.ok(misa.aclamacionEvangelio);
  assert.equal(misa.aclamacionEvangelio.cita, 'Heb 1, 1-2');
  assert.ok(misa.aclamacionEvangelio.texto.includes('Aleluya'));

  assert.ok(misa.evangelio);
  assert.equal(misa.evangelio.titulo, 'Los pastores encontraron a María, a José y al niño');
  assert.ok(misa.evangelio.texto.includes('pastores fueron rápidamente'));
  assert.equal(misa.evangelio.conclusion, 'Palabra del Señor.');

  assert.equal(misa.seDiceCredo, true);
  assert.ok(misa.oracionOfrendas?.includes('principio y término'));
  assert.ok(misa.prefacio?.startsWith('Prefacio I'));
  assert.ok(misa.notaPlegariaEucaristica?.startsWith('En las Plegarias eucarísticas'));
  assert.equal(misa.antifonaComunion?.cita, 'Heb 13, 8');
  assert.ok(misa.antifonaComunion?.texto.includes('ayer, hoy y siempre'));
  assert.ok(misa.oracionDespuesComunion?.includes('sacramento celestial'));

  const resumen = resumirParseoMisa(misa);
  assert.equal(resumen.cantidadLecturas, 2);
  assert.equal(resumen.tieneSalmo, true);
  assert.equal(resumen.tieneAclamacion, true);
  assert.equal(resumen.tieneEvangelio, true);
});
