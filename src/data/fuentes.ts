import type { FuenteOficial, NaturalezaFuente } from '../types/content';

export const DECLARACION_PROYECTO = {
  nombre: 'Mesa y Palabra',
  subtitulo: 'Iniciativa personal, gratuita y sin fines de lucro',
  resumenPortada:
    'Mesa y Palabra es un proyecto independiente, gratuito y sin fines de lucro creado por un católico ordinario (laico). Su único propósito es poner al alcance de cualquier persona las lecturas diarias, la oración y aquellos aspectos de la fe, la liturgia y la vida de la Iglesia Católica que suelen quedar ocultos para la asamblea, citando siempre fuentes oficiales aprobadas.',
  principiosEditoriales: [
    {
      titulo: 'Fidelidad verificable a fuentes oficiales',
      descripcion:
        'Cada explicación remite a su referencia exacta: libro, capítulo y versículo bíblico; numeral del Catecismo (CIC); canon vigente del Código de Derecho Canónico (can.); o numeral de la Instrucción General del Misal Romano (IGMR).',
    },
    {
      titulo: 'Neutralidad pedagógica sin sesgos ni polémicas',
      descripcion:
        'Este espacio evita debates partidistas, tendencias ideológicas o posturas personales presentadas como si fueran doctrina. Cuando se explica un gesto o norma, se busca claridad y serenidad.',
    },
    {
      titulo: 'Distinción transparente entre niveles de autoridad',
      descripcion:
        'No todo tiene el mismo rango dentro de la vida católica. Por ello distinguimos visiblemente entre Liturgia oficial, Doctrina (Catecismo), Norma jurídica (Derecho Canónico) y Devoción popular (como el Santo Rosario).',
    },
    {
      titulo: 'Acceso libre y lectura sin distracciones',
      descripcion:
        'Sin publicidad, sin suscripciones de pago y sin ventanas invasivas. Pensado tanto para quien entra a Misa por primera vez como para quien desea profundizar en lo que ya celebra cada domingo.',
    },
  ],
};

export const LEYENDA_NATURALEZA: Record<
  NaturalezaFuente,
  {
    etiqueta: string;
    descripcion: string;
    colorTextoLight: string;
    colorTextoDark: string;
    colorPuntoLight: string;
    colorPuntoDark: string;
  }
> = {
  liturgia: {
    etiqueta: 'Liturgia oficial',
    descripcion: 'Ritos, textos y signos públicos regulados por la Iglesia para el culto divino (Misal, Leccionario, IGMR).',
    colorTextoLight: 'text-[#1E3A5F]',
    colorTextoDark: 'dark:text-[#8FB2DE]',
    colorPuntoLight: 'bg-[#1E3A5F]',
    colorPuntoDark: 'dark:bg-[#8FB2DE]',
  },
  doctrina: {
    etiqueta: 'Doctrina · Catecismo',
    descripcion: 'Exposición orgánica de la fe católica según el Catecismo de la Iglesia Católica (CIC).',
    colorTextoLight: 'text-[#6E2C2C]',
    colorTextoDark: 'dark:text-[#DF9A9A]',
    colorPuntoLight: 'bg-[#6E2C2C]',
    colorPuntoDark: 'dark:bg-[#DF9A9A]',
  },
  norma: {
    etiqueta: 'Norma · Derecho Canónico',
    descripcion: 'Disciplina y organización jurídica vigente de la Iglesia latina (Código de Derecho Canónico de 1983).',
    colorTextoLight: 'text-[#365344]',
    colorTextoDark: 'dark:text-[#96BFA8]',
    colorPuntoLight: 'bg-[#365344]',
    colorPuntoDark: 'dark:bg-[#96BFA8]',
  },
  devocion: {
    etiqueta: 'Devoción popular',
    descripcion: 'Prácticas de oración recomendadas por la Iglesia que nutren la piedad personal sin ser parte de la liturgia oficial.',
    colorTextoLight: 'text-[#87652D]',
    colorTextoDark: 'dark:text-[#D4B277]',
    colorPuntoLight: 'bg-[#B08D57]',
    colorPuntoDark: 'dark:bg-[#D4B277]',
  },
  escritura: {
    etiqueta: 'Sagrada Escritura',
    descripcion: 'Canon católico completo de 73 libros inspirados (46 del Antiguo Testamento y 27 del Nuevo Testamento).',
    colorTextoLight: 'text-[#4B3F5E]',
    colorTextoDark: 'dark:text-[#C4B5DC]',
    colorPuntoLight: 'bg-[#4B3F5E]',
    colorPuntoDark: 'dark:bg-[#C4B5DC]',
  },
};

export const FUENTES_OFICIALES: FuenteOficial[] = [
  {
    id: 'biblia-catolica',
    titulo: 'Sagrada Biblia (Canon Católico de 73 libros)',
    naturaleza: 'escritura',
    abreviatura: 'AT / NT',
    autoridad: 'Canon definido por la Tradición y el Concilio de Trento · Ediciones litúrgicas aprobadas por las Conferencias Episcopales',
    descripcion:
      'Referencia escriturística completa de los 46 libros del Antiguo Testamento (incluidos los siete libros deuterocanónicos) y los 27 del Nuevo Testamento, citados siempre por libro, capítulo y versículo.',
    ejemploCita: 'Lc 24, 13-35 · Is 35, 1-6a',
  },
  {
    id: 'catecismo',
    titulo: 'Catecismo de la Iglesia Católica',
    naturaleza: 'doctrina',
    abreviatura: 'CIC',
    autoridad: 'Promulgado por san Juan Pablo II (Const. Ap. Fidei Depositum, 1992; edición típica latina, 1997)',
    descripcion:
      'Texto de referencia seguro y auténtico para la enseñanza de la doctrina católica, estructurado en cuatro partes: Profesión de la fe, Sacramentos, Vida en Cristo y Oración cristiana.',
    ejemploCita: 'CIC 1324 · CIC 2559',
  },
  {
    id: 'igmr',
    titulo: 'Instrucción General del Misal Romano',
    naturaleza: 'liturgia',
    abreviatura: 'IGMR',
    autoridad: 'Congregación para el Culto Divino y la Disciplina de los Sacramentos (3.ª edición típica del Misal Romano)',
    descripcion:
      'Documento normativo y explicativo que describe el sentido teológico y el desarrollo concreto de cada parte de la Santa Misa, los ministerios, el altar, los vasos sagrados, los libros y los ornamentos.',
    ejemploCita: 'IGMR 117 · IGMR 327',
  },
  {
    id: 'olm',
    titulo: 'Ordenación de las Lecturas de la Misa',
    naturaleza: 'liturgia',
    abreviatura: 'OLM',
    autoridad: 'Prenotandos oficiales del Leccionario Romano (2.ª edición típica, 1981)',
    descripcion:
      'Expone los principios pastorales y litúrgicos de la proclamación de la Palabra de Dios en la Misa y la distribución de los ciclos de lectura dominicales y feriales.',
    ejemploCita: 'OLM 10 · OLM 35',
  },
  {
    id: 'cdc-1983',
    titulo: 'Código de Derecho Canónico',
    naturaleza: 'norma',
    abreviatura: 'can.',
    autoridad: 'Promulgado por san Juan Pablo II (Const. Ap. Sacrae Disciplinae Leges, 1983, con actualizaciones vigentes)',
    descripcion:
      'Conjunto sistemático de normas que ordenan la vida común, los derechos y deberes de los fieles, la estructura de las parroquias y diócesis y la celebración válida y lícita de los sacramentos en la Iglesia latina.',
    ejemploCita: 'can. 515 · can. 849',
  },
  {
    id: 'directorio-piedad-popular',
    titulo: 'Directorio sobre la piedad popular y la liturgia & Rosarium Virginis Mariae',
    naturaleza: 'devocion',
    abreviatura: 'DPPL / RVM',
    autoridad: 'Congregación para el Culto Divino (2001) · Carta Apostólica de san Juan Pablo II (2002)',
    descripcion:
      'Ofrecen los criterios pastorales para armonizar las devociones populares —en particular el Santo Rosario— con la centralidad de la liturgia oficial de la Iglesia.',
    ejemploCita: 'DPPL 197–202 · RVM 19–21',
  },
];
