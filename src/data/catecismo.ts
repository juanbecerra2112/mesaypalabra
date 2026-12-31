import type { FichaCatecismo, PilarCatecismoInfo } from '../types/content';

export const PILARES_CATECISMO: PilarCatecismoInfo[] = [
  {
    id: 'profesion-fe',
    parteNumero: 'Primera Parte',
    titulo: 'La Profesión de la Fe',
    subtitulo: 'El Credo: creer en Dios Padre, Hijo y Espíritu Santo',
    rangoNumerales: 'CIC 26–1065',
  },
  {
    id: 'sacramentos',
    parteNumero: 'Segunda Parte',
    titulo: 'La Celebración del Misterio Cristiano',
    subtitulo: 'La Liturgia y los siete Sacramentos de la Iglesia',
    rangoNumerales: 'CIC 1066–1690',
  },
  {
    id: 'vida-cristo',
    parteNumero: 'Tercera Parte',
    titulo: 'La Vida en Cristo',
    subtitulo: 'La vocación del ser humano, la conciencia y los Mandamientos',
    rangoNumerales: 'CIC 1691–2557',
  },
  {
    id: 'oracion',
    parteNumero: 'Cuarta Parte',
    titulo: 'La Oración Cristiana',
    subtitulo: 'El diálogo vivo con Dios y el Padre Nuestro',
    rangoNumerales: 'CIC 2558–2865',
  },
];

export const FICHAS_CATECISMO: FichaCatecismo[] = [
  {
    id: 'cic-27',
    pilar: 'profesion-fe',
    titulo: 'El deseo de Dios inscrito en el corazón humano',
    citaExacta: 'CIC 27',
    citasComplementarias: ['CIC 28', 'CIC 30'],
    extractoFiel:
      'El deseo de Dios está inscrito en el corazón del hombre, porque el hombre ha sido creado por Dios y para Dios; y Dios no cesa de atraer al hombre hacia sí, y solo en Dios encontrará el hombre la verdad y la dicha que no cesa de buscar.',
    explicacionPedagogica:
      'El Catecismo no comienza con normas, sino con la pregunta humana por el sentido. Antes de formular dogmas, reconoce que toda búsqueda sincera de verdad, belleza y plenitud apunta hacia el Creador.',
    relacionVidaCotidiana:
      'Ayuda a acercarse a la fe sin miedo a las preguntas: dudar, buscar y preguntarse por el propósito de la vida forma parte del camino hacia Dios.',
    palabrasClave: ['deseo de Dios', 'búsqueda', 'sentido', 'corazón humano', 'creación'],
    naturaleza: 'doctrina',
  },
  {
    id: 'cic-524',
    pilar: 'profesion-fe',
    titulo: 'El sentido del Tiempo de Adviento',
    citaExacta: 'CIC 524',
    citasComplementarias: ['CIC 522', 'CIC 523'],
    extractoFiel:
      'Al celebrar anualmente la liturgia de Adviento, la Iglesia actualiza esta espera del Mesías: participando en la larga preparación de la primera venida del Salvador, los fieles renuevan el ardiente deseo de su segunda venida.',
    explicacionPedagogica:
      'El Adviento no es una simple cuenta regresiva hacia diciembre; posee una doble mirada: recordar la humildad del nacimiento en Belén y despertar la vigilancia serena ante la venida definitiva de Cristo.',
    relacionVidaCotidiana:
      'Invita a vivir estas semanas con mayor sobriedad, escucha de la Escritura y gestos concretos de espera activa, en contraste con el apresuramiento exterior.',
    palabrasClave: ['Adviento', 'espera', 'Mesías', 'Navidad', 'año litúrgico'],
    naturaleza: 'doctrina',
  },
  {
    id: 'cic-1324',
    pilar: 'sacramentos',
    titulo: 'La Eucaristía, fuente y culmen de toda la vida cristiana',
    citaExacta: 'CIC 1324',
    citasComplementarias: ['CIC 1325', 'CIC 1327'],
    extractoFiel:
      'La Eucaristía es «fuente y culmen de toda la vida cristiana». Los demás sacramentos, como también todos los ministerios eclesiales y las obras de apostolado, están unidos a la Eucaristía y a ella se ordenan.',
    explicacionPedagogica:
      'Citando la constitución Lumen Gentium del Concilio Vaticano II, el Catecismo enseña que la Misa no es una devoción más entre otras: en la Eucaristía está contenido todo el bien espiritual de la Iglesia, es decir, Cristo mismo.',
    relacionVidaCotidiana:
      'Comprender esto transforma el modo de asistir a Misa: no vamos solo a cumplir un rito externo, sino a unir nuestra semana entera al sacrificio y a la mesa del Señor.',
    palabrasClave: ['Eucaristía', 'Misa', 'fuente y culmen', 'sacramentos', 'comunión'],
    naturaleza: 'doctrina',
  },
  {
    id: 'cic-1349',
    pilar: 'sacramentos',
    titulo: 'Una sola mesa: la Palabra de Dios y el Cuerpo de Cristo',
    citaExacta: 'CIC 1349',
    citasComplementarias: ['CIC 1346', 'CIC 1348'],
    extractoFiel:
      'La Liturgia de la Palabra comprende los escritos de los profetas, es decir, el Antiguo Testamento, y las memorias de los Apóstoles, es decir, sus cartas y los Evangelios. La Liturgia de la Palabra y la Liturgia Eucarística constituyen un solo acto de culto.',
    explicacionPedagogica:
      'La Misa se articula en dos grandes mesas inseparables: la mesa de la Palabra (en el ambón) y la mesa del Pan eucarístico (en el altar). Escuchar las lecturas prepara el corazón para recibir el sacramento.',
    relacionVidaCotidiana:
      'Leer con calma las lecturas del día antes de acudir a la iglesia permite escuchar mejor en el ambón y participar de la celebración sin prisas.',
    palabrasClave: ['Liturgia de la Palabra', 'ambón', 'altar', 'lecturas', 'Misa'],
    naturaleza: 'doctrina',
  },
  {
    id: 'cic-1776',
    pilar: 'vida-cristo',
    titulo: 'La conciencia moral, núcleo más secreto de la persona',
    citaExacta: 'CIC 1776',
    citasComplementarias: ['CIC 1700', 'CIC 1783'],
    extractoFiel:
      'En lo más profundo de su conciencia descubre el hombre una ley que él no se da a sí mismo, sino a la que debe obedecer y cuya voz resuena, cuando es necesario, en los oídos de su corazón, llamándole siempre a amar y a hacer el bien y a evitar el mal.',
    explicacionPedagogica:
      'La moral católica no se reduce a una lista externa de prohibiciones: parte de la dignidad de cada persona y del deber de formar rectamente la propia conciencia a la luz de la Palabra de Dios y la razón.',
    relacionVidaCotidiana:
      'Invita a examinar nuestras decisiones cotidianas con honestidad, buscando coherencia entre lo que creemos y cómo tratamos a los demás.',
    palabrasClave: ['conciencia', 'moral', 'dignidad humana', 'bien', 'libertad'],
    naturaleza: 'doctrina',
  },
  {
    id: 'cic-2559',
    pilar: 'oracion',
    titulo: 'La oración como elevación del alma y don de humildad',
    citaExacta: 'CIC 2559',
    citasComplementarias: ['CIC 2558', 'CIC 2708'],
    extractoFiel:
      '«La oración es la elevación del alma a Dios o la petición a Dios de bienes convenientes» (san Juan Damasceno). ¿Desde dónde hablamos cuando oramos? ¿Desde la altura de nuestro orgullo y de nuestra propia voluntad, o desde «lo más profundo» (Sal 130, 1) de un corazón humilde y contrito?',
    explicacionPedagogica:
      'La oración cristiana no requiere fórmulas complicadas ni elocuencia académica; su punto de partida real es la humildad que reconoce que necesitamos a Dios.',
    relacionVidaCotidiana:
      'Tanto al rezar un salmo, meditar un misterio del Rosario o guardar unos minutos de silencio, lo decisivo es la sinceridad ante Dios.',
    palabrasClave: ['oración', 'humildad', 'diálogo con Dios', 'contemplación', 'silencio'],
    naturaleza: 'doctrina',
  },
];
