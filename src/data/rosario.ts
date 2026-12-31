import type {
  GrupoMisterios,
  OracionRosario,
  PasoRosario,
} from '../types/content';

export const IMAGEN_ROSARIO = '/src/assets/images/rosario_contemplativo_1797365020394.jpg';

export const NOTA_NATURALEZA_ROSARIO = {
  naturaleza: 'devocion' as const,
  etiqueta: 'Devoción popular',
  referencia: 'Directorio sobre la piedad popular y la liturgia, 197–202 · Rosarium Virginis Mariae',
  explicacion:
    'El Santo Rosario es una oración contemplativa de la piedad popular profundamente recomendada por la Iglesia. No sustituye a la liturgia oficial (la Santa Misa o la Liturgia de las Horas), sino que conduce a ella y ayuda a meditar los misterios de la vida de Cristo con María.',
};

export const ORACIONES_ROSARIO = {
  senalCruz: {
    id: 'senal-cruz',
    titulo: 'Señal de la Cruz',
    momento: 'Inicio en la Cruz',
    texto:
      'Por la señal de la Santa Cruz, de nuestros enemigos líbranos, Señor, Dios nuestro. En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.',
  },
  credo: {
    id: 'credo',
    titulo: 'Credo de los Apóstoles',
    momento: 'Inicio en la Cruz',
    texto:
      'Creo en Dios, Padre todopoderoso, Creador del cielo y de la tierra. Creo en Jesucristo, su único Hijo, nuestro Señor, que fue concebido por obra y gracia del Espíritu Santo, nació de santa María Virgen, padeció bajo el poder de Poncio Pilato, fue crucificado, muerto y sepultado, descendió a los infiernos, al tercer día resucitó de entre los muertos, subió a los cielos y está sentado a la derecha de Dios, Padre todopoderoso. Desde allí ha de venir a juzgar a vivos y muertos. Creo en el Espíritu Santo, la santa Iglesia católica, la comunión de los santos, el perdón de los pecados, la resurrección de la carne y la vida eterna. Amén.',
  },
  padrenuestro: {
    id: 'padre-nuestro',
    titulo: 'Padrenuestro',
    momento: 'Cuenta grande inicial y al comienzo de cada misterio',
    texto:
      'Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu reino; hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén.',
  },
  avemaria: {
    id: 'ave-maria',
    titulo: 'Avemaría',
    momento: 'Tres veces al inicio y diez veces en cada decena',
    texto:
      'Dios te salve, María, llena eres de gracia, el Señor es contigo. Bendita tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús. Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén.',
  },
  gloria: {
    id: 'gloria',
    titulo: 'Gloria',
    momento: 'Al concluir las Avemarías iniciales y cada decena',
    texto:
      'Gloria al Padre y al Hijo y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.',
  },
  jaculatoriaFatima: {
    id: 'jaculatoria-fatima',
    titulo: 'Jaculatoria de Fátima',
    momento: 'Después del Gloria de cada decena',
    texto:
      'Oh Jesús mío, perdona nuestros pecados, líbranos del fuego del infierno, lleva al cielo a todas las almas, especialmente a las más necesitadas de tu divina misericordia. Amén.',
  },
  salve: {
    id: 'salve',
    titulo: 'La Salve',
    momento: 'Al concluir las cinco decenas (en la medalla central)',
    texto:
      'Dios te salve, Reina y Madre de misericordia, vida, dulzura y esperanza nuestra; Dios te salve. A ti llamamos los desterrados hijos de Eva; a ti suspiramos, gimiendo y llorando, en este valle de lágrimas. Ea, pues, Señora, abogada nuestra, vuelve a nosotros esos tus ojos misericordiosos; y después de este destierro muéstranos a Jesús, fruto bendito de tu vientre. ¡Oh clementísima, oh piadosa, oh dulce Virgen María! Ruega por nosotros, Santa Madre de Dios, para que seamos dignos de alcanzar las promesas de nuestro Señor Jesucristo. Amén.',
  },
  oracionFinal: {
    id: 'oracion-final',
    titulo: 'Oración final del Rosario',
    momento: 'Cierre después de La Salve',
    texto:
      'Oremos. Oh Dios, cuyo Hijo unigénito, por medio de su vida, muerte y resurrección, nos alcanzó el premio de la salvación eterna, concédenos, te rogamos, que meditando estos misterios del Santísimo Rosario de la Bienaventurada Virgen María, imitemos lo que contienen y alcancemos lo que prometen. Por el mismo Jesucristo, nuestro Señor. Amén.',
  },
} as const;

export const ORACIONES_ESQUEMA_ROSARIO: OracionRosario[] = [
  ORACIONES_ROSARIO.senalCruz,
  ORACIONES_ROSARIO.credo,
  ORACIONES_ROSARIO.padrenuestro,
  ORACIONES_ROSARIO.avemaria,
  ORACIONES_ROSARIO.gloria,
  ORACIONES_ROSARIO.jaculatoriaFatima,
  ORACIONES_ROSARIO.salve,
  ORACIONES_ROSARIO.oracionFinal,
];

export const GRUPOS_MISTERIOS: GrupoMisterios[] = [
  {
    id: 'gozosos',
    nombre: 'Misterios Gozosos',
    nombreSingular: 'Misterio Gozoso',
    diasSemanaTexto: 'Lunes y Sábado',
    diasIndices: [1, 6],
    descripcion:
      'Contemplan la encarnación y la infancia de Jesús, marcados por el gozo silencioso que brota de la acogida fiel de la Palabra.',
    misterios: [
      {
        numero: 1,
        titulo: 'La Anunciación del Ángel a María',
        citaBiblica: 'Lc 1, 26-38',
        textoBiblicoBreve:
          'El ángel Gabriel fue enviado por Dios a una virgen llamada María y le dijo: «Alégrate, llena de gracia, el Señor está contigo; concebirás y darás a luz un hijo, al que pondrás por nombre Jesús». María respondió: «He aquí la esclava del Señor; hágase en mí según tu palabra».',
        fruto: 'Humildad y disponibilidad confiada ante la voluntad de Dios',
      },
      {
        numero: 2,
        titulo: 'La Visitación de María a su prima Isabel',
        citaBiblica: 'Lc 1, 39-56',
        textoBiblicoBreve:
          'En aquellos días María se puso en camino y fue aprisa a la montaña, entró en casa de Zacarías y saludó a Isabel. Al oír su saludo, el niño saltó de alegría en su seno e Isabel exclamó llena del Espíritu Santo: «¡Bendita tú entre las mujeres y bendito el fruto de tu vientre!».',
        fruto: 'Caridad solícita y servicio alegre hacia el prójimo',
      },
      {
        numero: 3,
        titulo: 'El Nacimiento de Jesús en Belén',
        citaBiblica: 'Lc 2, 1-14',
        textoBiblicoBreve:
          'Mientras estaban en Belén le llegó a María el tiempo del parto, dio a luz a su hijo primogénito, lo envolvió en pañales y lo acostó en un pesebre porque no tenían sitio en la posada. Un ángel anunció a los pastores: «Hoy os ha nacido un Salvador, que es el Cristo Señor».',
        fruto: 'Desprendimiento interior y espíritu de pobreza evangélica',
      },
      {
        numero: 4,
        titulo: 'La Presentación del Niño Jesús en el Templo',
        citaBiblica: 'Lc 2, 22-35',
        textoBiblicoBreve:
          'José y María llevaron a Jesús a Jerusalén para presentarlo al Señor. El anciano Simeón lo tomó en sus brazos y bendijo a Dios diciendo: «Ahora, Señor, puedes dejar a tu siervo irse en paz, porque mis ojos han visto a tu Salvador, luz para alumbrar a las naciones».',
        fruto: 'Obediencia fiel y pureza de corazón',
      },
      {
        numero: 5,
        titulo: 'El Niño Jesús perdido y hallado en el Templo',
        citaBiblica: 'Lc 2, 41-52',
        textoBiblicoBreve:
          'Al cabo de tres días de búsqueda angustiada, María y José encontraron a Jesús en el Templo sentado en medio de los maestros, escuchándolos y haciéndoles preguntas. Él les respondió: «¿Por qué me buscabais? ¿No sabíais que yo debía estar en las cosas de mi Padre?».',
        fruto: 'Búsqueda perseverante de Dios en la vida ordinaria',
      },
    ],
  },
  {
    id: 'luminosos',
    nombre: 'Misterios Luminosos',
    nombreSingular: 'Misterio Luminoso',
    diasSemanaTexto: 'Jueves',
    diasIndices: [4],
    descripcion:
      'Propuestos por san Juan Pablo II en 2002 (Rosarium Virginis Mariae, 19–21), contemplan la vida pública de Jesús como luz del mundo.',
    misterios: [
      {
        numero: 1,
        titulo: 'El Bautismo de Jesús en el Jordán',
        citaBiblica: 'Mt 3, 13-17',
        textoBiblicoBreve:
          'Apenas se bautizó Jesús, salió del agua; se abrieron los cielos y vio que el Espíritu de Dios bajaba como una paloma y se posaba sobre él. Y una voz desde los cielos dijo: «Este es mi Hijo amado, en quien me complazco».',
        fruto: 'Fidelidad viva a las promesas de nuestro Bautismo',
      },
      {
        numero: 2,
        titulo: 'La autorrevelación de Jesús en las bodas de Caná',
        citaBiblica: 'Jn 2, 1-12',
        textoBiblicoBreve:
          'Al faltar el vino en las bodas de Caná de Galilea, la madre de Jesús le dijo: «No tienen vino», y luego indicó a los sirvientes: «Haced lo que él os diga». Jesús transformó el agua en vino nuevo, inaugurando sus signos y manifestando su gloria ante sus discípulos.',
        fruto: 'Confianza filial en la intercesión de María y docilidad a Cristo',
      },
      {
        numero: 3,
        titulo: 'El anuncio del Reino de Dios invitando a la conversión',
        citaBiblica: 'Mc 1, 14-15',
        textoBiblicoBreve:
          'Jesús marchó a Galilea proclamando la Buena Noticia de Dios y diciendo: «El tiempo se ha cumplido y el Reino de Dios está cerca; convertíos y creed en el Evangelio». Con palabras y curaciones reveló el rostro misericordioso del Padre.',
        fruto: 'Conversión sincera del corazón y confianza en la misericordia',
      },
      {
        numero: 4,
        titulo: 'La Transfiguración del Señor',
        citaBiblica: 'Lc 9, 28-36',
        textoBiblicoBreve:
          'Subió Jesús al monte a orar con Pedro, Juan y Santiago; mientras oraba, el aspecto de su rostro cambió y sus vestidos brillaban con fulgor. Desde la nube resonó una voz: «Este es mi Hijo, el Elegido; escuchadle».',
        fruto: 'Deseo de santidad y escucha contemplativa de la Palabra',
      },
      {
        numero: 5,
        titulo: 'La institución de la Eucaristía',
        citaBiblica: 'Lc 22, 14-20',
        textoBiblicoBreve:
          'Durante la última Cena, Jesús tomó pan, dio gracias, lo partió y se lo dio diciendo: «Esto es mi cuerpo, que se entrega por vosotros; haced esto en memoria mía». Del mismo modo tomó el cáliz, sellando con su sangre la Nueva Alianza.',
        fruto: 'Amor profundo, reverencia y gratitud hacia la Eucaristía',
      },
    ],
  },
  {
    id: 'dolorosos',
    nombre: 'Misterios Dolorosos',
    nombreSingular: 'Misterio Doloroso',
    diasSemanaTexto: 'Martes y Viernes',
    diasIndices: [2, 5],
    descripcion:
      'Acompañan la Pasión de Cristo, revelación suprema del amor que se entrega hasta el extremo por la salvación de todos.',
    misterios: [
      {
        numero: 1,
        titulo: 'La oración de Jesús en el Huerto de Getsemaní',
        citaBiblica: 'Lc 22, 39-46',
        textoBiblicoBreve:
          'Retirado a orar en el monte de los Olivos, Jesús se puso de rodillas y suplicó en agonía: «Padre, si quieres, aparta de mí este cáliz; pero no se haga mi voluntad, sino la tuya». Su sudor se volvió como gotas espesas de sangre que caían en tierra.',
        fruto: 'Contrición verdadera y perseverancia en la oración en la prueba',
      },
      {
        numero: 2,
        titulo: 'La flagelación del Señor',
        citaBiblica: 'Jn 19, 1 · Is 53, 5',
        textoBiblicoBreve:
          'Pilato tomó entonces a Jesús y mandó azotarlo. El Inocente soportó en silencio los golpes y humillaciones, cumpliendo la palabra del profeta: «Él soportó el castigo que nos trae la paz, y con sus llagas hemos sido curados».',
        fruto: 'Templanza, dominio de los sentidos y respeto a la dignidad corporal',
      },
      {
        numero: 3,
        titulo: 'La coronación de espinas',
        citaBiblica: 'Mt 27, 27-31',
        textoBiblicoBreve:
          'Los soldados trenzaron una corona de espinas, se la pusieron sobre la cabeza y le colocaron una caña en la mano derecha. Doblando la rodilla se burlaban diciendo: «¡Salve, Rey de los judíos!», mientras Jesús respondía con mansedumbre serena.',
        fruto: 'Valentía moral y humildad frente a la incomprensión',
      },
      {
        numero: 4,
        titulo: 'Jesús con la cruz a cuestas camino del Calvario',
        citaBiblica: 'Jn 19, 17 · Lc 23, 26-31',
        textoBiblicoBreve:
          'Cargando él mismo con su cruz, salió Jesús hacia el lugar llamado Calvario. En el camino, Simón de Cirene fue llamado a ayudarle a llevar el madero, y Jesús dirigió palabras de compasión a las mujeres de Jerusalén que lloraban por él.',
        fruto: 'Paciencia y fortaleza para llevar las pruebas cotidianas',
      },
      {
        numero: 5,
        titulo: 'La crucifixión y muerte de nuestro Señor',
        citaBiblica: 'Lc 23, 33-46 · Jn 19, 25-30',
        textoBiblicoBreve:
          'Clavado en la cruz, Jesús pidió perdón para quienes lo crucificaban, nos confió a María como Madre junto al discípulo amado y, clamando con voz fuerte: «Padre, en tus manos encomiendo mi espíritu», entregó su vida por nuestra salvación.',
        fruto: 'Amor redentor, perdón generoso y salvación de las almas',
      },
    ],
  },
  {
    id: 'gloriosos',
    nombre: 'Misterios Gloriosos',
    nombreSingular: 'Misterio Glorioso',
    diasSemanaTexto: 'Miércoles y Domingo',
    diasIndices: [3, 0],
    descripcion:
      'Elevan la mirada hacia la victoria pascual de Cristo, el don del Espíritu Santo y la esperanza firme de la vida eterna.',
    misterios: [
      {
        numero: 1,
        titulo: 'La Resurrección del Señor',
        citaBiblica: 'Lc 24, 1-8',
        textoBiblicoBreve:
          'El primer día de la semana, muy de mañana, las mujeres hallaron corrida la piedra del sepulcro y no encontraron el cuerpo del Señor. Dos mensajeros vestidos de luz les anunciaron: «¿Por qué buscáis entre los muertos al que vive? No está aquí: ha resucitado».',
        fruto: 'Fe viva y alegría pascual en Cristo resucitado',
      },
      {
        numero: 2,
        titulo: 'La Ascensión del Señor al Cielo',
        citaBiblica: 'Hch 1, 6-11 · Lc 24, 50-53',
        textoBiblicoBreve:
          'Jesús llevó a los discípulos cerca de Betania, levantó las manos y los bendijo. Mientras los bendecía, fue elevado al cielo y una nube lo ocultó a sus ojos, enviándolos a ser sus testigos hasta los confines de la tierra.',
        fruto: 'Esperanza cristiana y anhelo del Reino definitivo',
      },
      {
        numero: 3,
        titulo: 'La venida del Espíritu Santo en Pentecostés',
        citaBiblica: 'Hch 2, 1-4 · Hch 1, 14',
        textoBiblicoBreve:
          'Reunidos en oración perseverante junto a María, la madre de Jesús, descendió sobre los apóstoles un viento impetuoso y lenguas como de fuego que se posaron sobre cada uno. Todos quedaron llenos del Espíritu Santo y comenzaron a anunciar las maravillas de Dios.',
        fruto: 'Docilidad al Espíritu Santo y testimonio valiente de la fe',
      },
      {
        numero: 4,
        titulo: 'La Asunción de la Virgen María al Cielo',
        citaBiblica: 'Lc 1, 48-49 · Ap 12, 1',
        textoBiblicoBreve:
          'Al concluir el curso de su vida terrena, María —inmaculada y Madre del Salvador— fue elevada en cuerpo y alma a la gloria celestial (CIC 966), cumpliendo su cántico de gratitud: «Porque el Poderoso ha hecho obras grandes en mí».',
        fruto: 'Gracia de una buena muerte y devoción filial hacia María',
      },
      {
        numero: 5,
        titulo: 'La Coronación de María como Reina de todo lo creado',
        citaBiblica: 'Ap 12, 1 · Sal 45 (44), 10',
        textoBiblicoBreve:
          'Apareció en el cielo una gran señal: una mujer vestida del sol, con la luna bajo sus pies y una corona de doce estrellas sobre su cabeza. Exaltada por su Hijo junto a su trono, intercede maternalmente por la Iglesia peregrina.',
        fruto: 'Perseverancia final y confianza en la comunión de los santos',
      },
    ],
  },
];

const INTENCIONES_AVEMARIAS_INICIALES = [
  'Por el aumento de la virtud teologal de la Fe.',
  'Por el aumento de la virtud teologal de la Esperanza.',
  'Por el aumento de la virtud teologal de la Caridad.',
];

/**
 * Construye la secuencia completa y ordenada de los 67 pasos del Santo Rosario:
 * Cruz inicial (1) + Padrenuestro inicial (1) + 3 Avemarías iniciales (3) + Gloria inicial (1)
 * + 5 decenas × (Anuncio del Misterio y Padrenuestro [1] + 10 Avemarías [10] + Gloria y Jaculatoria [1])
 * + La Salve y Oración final (1).
 */
export function generarPasosRosario(grupoMisterios: GrupoMisterios): PasoRosario[] {
  const pasos: PasoRosario[] = [];
  let indice = 0;

  pasos.push({
    indice: indice++,
    id: 'cruz',
    tipo: 'cruz',
    etiquetaCorta: 'Cruz inicial',
    tituloPaso: 'Señal de la Cruz y Credo de los Apóstoles',
    intencion:
      'Nos ponemos con serenidad en la presencia de Dios y profesamos la fe de la Iglesia.',
  });

  pasos.push({
    indice: indice++,
    id: 'padrenuestro-inicial',
    tipo: 'padrenuestro_inicial',
    etiquetaCorta: 'Padrenuestro inicial',
    tituloPaso: 'Padrenuestro inicial',
    intencion:
      'Ofrecemos este primer Padrenuestro por las intenciones del Papa y por toda la Iglesia.',
  });

  for (let i = 1; i <= 3; i++) {
    pasos.push({
      indice: indice++,
      id: `avemaria-inicial-${i}`,
      tipo: 'avemaria_inicial',
      etiquetaCorta: `Avemaría inicial ${i} de 3`,
      tituloPaso: `Avemaría inicial (${i} de 3)`,
      intencion: INTENCIONES_AVEMARIAS_INICIALES[i - 1],
      numeroAvemaria: i,
    });
  }

  pasos.push({
    indice: indice++,
    id: 'gloria-inicial',
    tipo: 'gloria_inicial',
    etiquetaCorta: 'Gloria inicial',
    tituloPaso: 'Gloria al Padre',
    intencion:
      'Alabamos a la Santísima Trinidad antes de comenzar la contemplación de los cinco misterios.',
  });

  for (const misterio of grupoMisterios.misterios) {
    const decena = misterio.numero;

    pasos.push({
      indice: indice++,
      id: `decena-${decena}-misterio`,
      tipo: 'misterio_anuncio',
      etiquetaCorta: `${decena}.º Misterio`,
      tituloPaso: `${decena}.º ${grupoMisterios.nombreSingular}: ${misterio.titulo}`,
      decena,
      misterio,
    });

    for (let ave = 1; ave <= 10; ave++) {
      pasos.push({
        indice: indice++,
        id: `decena-${decena}-ave-${ave}`,
        tipo: 'avemaria_decena',
        etiquetaCorta: `Decena ${decena} · Avemaría ${ave}/10`,
        tituloPaso: `Avemaría ${ave} de 10`,
        decena,
        numeroAvemaria: ave,
        misterio,
      });
    }

    pasos.push({
      indice: indice++,
      id: `decena-${decena}-gloria`,
      tipo: 'gloria_decena',
      etiquetaCorta: `Gloria · Decena ${decena}`,
      tituloPaso: `Gloria y Jaculatoria de Fátima (${decena}.ª decena)`,
      decena,
      misterio,
    });
  }

  pasos.push({
    indice: indice++,
    id: 'salve-final',
    tipo: 'salve_final',
    etiquetaCorta: 'La Salve y Oración final',
    tituloPaso: 'La Salve y Oración final del Rosario',
    intencion:
      'Concluimos agradeciendo a Dios y poniéndonos bajo el amparo maternal de María.',
  });

  return pasos;
}
