import test from 'node:test';
import assert from 'node:assert/strict';
import {
  contarResumenParseo,
  limpiarHtmlATextoPlano,
  parseTextoHora,
} from './parseLiturgiaHoras';
import { sugerirHoraPorReloj } from '../types/liturgiaHoras';

const MUESTRA_LAUDES_TEXTO = `Laudes (Oración de la mañana)

INVOCACIÓN INICIAL
V. Señor, abre mis labios.
R. Y mi boca proclamará tu alabanza.

INVITATORIO
Ant. Venid, adoremos al Señor, rey de los reyes.
Salmo 94

Venid, aclamemos al Señor,
demos vítores a la Roca que nos salva.

Gloria al Padre, y al Hijo, y al Espíritu Santo.
Como era en el principio, ahora y siempre,
por los siglos de los siglos. Amén.

Himno: Oh sol de justicia
Es hora de despertar,
la noche se va alejando.

Con canto de gratitud
al Padre glorificamos.

SALMODIA
Ant 1. Oh Dios, tú eres mi Dios, por ti madrugo.
Salmo 62, 2-9
Oh Dios, tú eres mi Dios, por ti madrugo,
mi alma está sedienta de ti.

Porque tu gracia vale más que la vida,
te alabarán mis labios.

Gloria al Padre, y al Hijo, y al Espíritu Santo.
Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.
Ant. Oh Dios, tú eres mi Dios, por ti madrugo.

Ant 2. Criaturas todas del Señor, bendecid al Señor.
Cántico: Dn 3, 57-88. 56
Criaturas todas del Señor, bendecid al Señor,
ensalzadlo con himnos por los siglos.

No se dice Gloria al Padre.
Ant. Criaturas todas del Señor, bendecid al Señor.

Ant 3. Cantad al Señor un cántico nuevo.
Salmo 149
Cantad al Señor un cántico nuevo,
resuene su alabanza en la asamblea de los fieles.

Gloria al Padre, y al Hijo, y al Espíritu Santo.
Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.
Ant. Cantad al Señor un cántico nuevo.

LECTURA BREVE
Rm 12, 1-2
Os exhorto, hermanos, por la misericordia de Dios, a presentar vuestros cuerpos como hostia viva, santa, agradable a Dios.

RESPONSORIO BREVE
V. Cristo, Hijo de Dios vivo, ten piedad de nosotros.
R. Cristo, Hijo de Dios vivo, ten piedad de nosotros.

CÁNTICO EVANGÉLICO
Ant. Bendito sea el Señor, Dios de Israel.
Cántico de Zacarías (Lc 1, 68-79)
Bendito sea el Señor, Dios de Israel,
porque ha visitado y redimido a su pueblo.

Y a ti, niño, te llamarán profeta del Altísimo,
porque irás delante del Señor.

Gloria al Padre, y al Hijo, y al Espíritu Santo.
Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.
Ant. Bendito sea el Señor, Dios de Israel.

PRECES
Invoquemos a Cristo, la luz del mundo:
R. Señor, escúchanos.

Por la Iglesia extendida por toda la tierra, para que sea signo de unidad.
R. Señor, escúchanos.

Por los enfermos y quienes los cuidan con paciencia.
R. Señor, escúchanos.

Se pueden añadir algunas intenciones libres.

Terminemos nuestra oración diciendo juntos: Padre nuestro...

ORACION
Señor Dios nuestro, al comenzar este día te pedimos que ilumines nuestro corazón y nuestras obras. Por nuestro Señor Jesucristo, tu Hijo. Amén.

CONCLUSION
V. El Señor nos bendiga, nos guarde de todo mal y nos lleve a la vida eterna.
R. Amén.

Of La Tr Sx Nn Vs Cm`;

test('parseTextoHora convierte correctamente un texto completo de Laudes e ignora navegación final', () => {
  const hora = parseTextoHora(MUESTRA_LAUDES_TEXTO, {
    fecha: '2026-12-31',
    horaId: 'laudes',
  });

  assert.equal(hora.titulo, 'Laudes');
  assert.equal(hora.subtitulo, 'Oración de la mañana');
  assert.equal(hora.fuente, 'Edición litúrgica en español (CEE)');

  // Invocación inicial
  assert.equal(hora.invocacion.length, 2);
  assert.deepEqual(hora.invocacion[0], { tipo: 'V', texto: 'Señor, abre mis labios.' });
  assert.deepEqual(hora.invocacion[1], {
    tipo: 'R',
    texto: 'Y mi boca proclamará tu alabanza.',
  });

  // Invitatorio sin duplicar Gloria
  assert.ok(hora.invitatorio);
  assert.equal(hora.invitatorio.incluirGloria, true);
  assert.equal(hora.invitatorio.antifona, 'Venid, adoremos al Señor, rey de los reyes.');
  assert.equal(hora.invitatorio.estrofas.length, 1);
  assert.ok(!hora.invitatorio.estrofas.flat().some((l) => l.includes('Gloria al Padre')));

  // Himno
  assert.ok(hora.himno);
  assert.equal(hora.himno.titulo, 'Oh sol de justicia');
  assert.equal(hora.himno.estrofas.length, 2);

  // Salmodia: 3 bloques exactos
  assert.equal(hora.salmodia.length, 3);
  assert.equal(hora.salmodia[0].incluirGloria, true);
  assert.equal(hora.salmodia[0].estrofas.length, 2);
  assert.equal(hora.salmodia[0].antifonaInicial, 'Oh Dios, tú eres mi Dios, por ti madrugo.');
  assert.equal(hora.salmodia[0].antifonaFinal, 'Oh Dios, tú eres mi Dios, por ti madrugo.');
  assert.ok(!hora.salmodia[0].estrofas.flat().some((l) => l.includes('Gloria al Padre')));

  // Bloque 2 (Daniel 3): sin Gloria al Padre + rúbrica conservada
  assert.equal(hora.salmodia[1].incluirGloria, false);
  assert.equal(hora.salmodia[1].rubrica, 'No se dice Gloria al Padre.');
  assert.equal(hora.salmodia[1].cita, 'Dn 3, 57-88. 56');
  assert.ok(!hora.salmodia[1].estrofas.flat().some((l) => l.includes('No se dice Gloria')));

  // Bloque 3
  assert.equal(hora.salmodia[2].incluirGloria, true);
  assert.equal(hora.salmodia[2].titulo, 'Salmo 149');

  // Lectura breve y responsorio
  assert.equal(hora.lecturaBreve?.cita, 'Rm 12, 1-2');
  assert.ok(hora.lecturaBreve?.texto.includes('hostia viva, santa, agradable a Dios.'));
  assert.equal(hora.responsorio?.length, 2);

  // Cántico evangélico
  assert.ok(hora.canticoEvangelico);
  assert.equal(hora.canticoEvangelico.cita, 'Lc 1, 68-79');
  assert.equal(hora.canticoEvangelico.incluirGloria, true);
  assert.equal(hora.canticoEvangelico.estrofas.length, 2);

  // Preces
  assert.ok(hora.preces);
  assert.equal(hora.preces.introduccion, 'Invoquemos a Cristo, la luz del mundo:');
  assert.equal(hora.preces.respuesta, 'Señor, escúchanos.');
  assert.equal(hora.preces.intenciones.length, 2);
  assert.equal(hora.preces.rubrica, 'Se pueden añadir algunas intenciones libres.');
  assert.equal(
    hora.preces.transicionPadreNuestro,
    'Terminemos nuestra oración diciendo juntos: Padre nuestro...'
  );

  // Oración y conclusión sin línea de navegación final
  assert.ok(hora.oracion.includes('ilumines nuestro corazón y nuestras obras.'));
  assert.ok(!hora.oracion.includes('Of La Tr'));
  assert.equal(hora.conclusion.length, 2);
  assert.ok(!hora.conclusion.some((p) => p.texto.includes('Of La Tr')));

  const resumen = contarResumenParseo(hora);
  assert.equal(resumen.bloquesSalmodia, 3);
  assert.equal(resumen.intencionesPreces, 2);
  assert.ok(resumen.seccionesDetectadas.length >= 9);
});

test('limpiarHtmlATextoPlano elimina etiquetas y scripts y decodifica entidades', () => {
  const html = `
    <div>
      <script>alert("x")</script>
      <h3>INVOCACI&Oacute;N INICIAL</h3>
      <p>V. Dios m&iacute;o, ven en mi auxilio.<br/>R. Se&ntilde;or, date prisa en socorrerme.</p>
      <p>Of&nbsp;La&nbsp;Tr&nbsp;Sx&nbsp;Nn&nbsp;Vs&nbsp;Cm</p>
    </div>
  `;
  const limpio = limpiarHtmlATextoPlano(html);
  assert.ok(!limpio.includes('<'));
  assert.ok(!limpio.includes('alert'));
  assert.ok(limpio.includes('INVOCACIÓN INICIAL'));
  assert.ok(limpio.includes('Señor, date prisa en socorrerme.'));

  const hora = parseTextoHora(html, { fecha: '2026-12-31', horaId: 'tercia' });
  assert.equal(hora.invocacion.length, 2);
  assert.equal(hora.conclusion.length, 0);
});

test('sugerirHoraPorReloj asigna correctamente según la hora del dispositivo', () => {
  assert.equal(sugerirHoraPorReloj(new Date(2026, 0, 1, 7, 30)), 'laudes');
  assert.equal(sugerirHoraPorReloj(new Date(2026, 0, 1, 12, 15)), 'sexta');
  assert.equal(sugerirHoraPorReloj(new Date(2026, 0, 1, 15, 0)), 'nona');
  assert.equal(sugerirHoraPorReloj(new Date(2026, 0, 1, 18, 45)), 'visperas');
  assert.equal(sugerirHoraPorReloj(new Date(2026, 0, 1, 22, 10)), 'completas');
  assert.equal(sugerirHoraPorReloj(new Date(2026, 0, 1, 2, 0)), 'completas');
});

test('parseTextoHora captura seccionesExtra para Completas y Oficio sin perder texto', () => {
  const completas = `COMPLETAS
tamaño: A A A

INVOCACIÓN INICIAL
V. Dios mío, ven en mi auxilio.
R. Señor, date prisa en socorrerme.

EXAMEN DE CONCIENCIA
Haz una breve pausa en silencio.

ACTO PENITENCIAL
Yo confieso ante Dios todopoderoso.

ORACION
Visita, Señor, esta habitación.

ANTÍFONA FINAL
Bajo tu amparo nos acogemos.

Of La Tr Sx Nn Vs Cm`;

  const parsed = parseTextoHora(completas, {
    fecha: '2026-12-31',
    horaId: 'completas',
  });

  assert.equal(parsed.invocacion.length, 2);
  assert.ok(parsed.oracion.includes('Visita, Señor'));
  assert.ok(parsed.seccionesExtra && parsed.seccionesExtra.length === 3);
  assert.equal(parsed.seccionesExtra[0].titulo, 'EXAMEN DE CONCIENCIA');
  assert.equal(parsed.seccionesExtra[1].titulo, 'ACTO PENITENCIAL');
  assert.equal(parsed.seccionesExtra[2].titulo, 'ANTÍFONA FINAL');
});
