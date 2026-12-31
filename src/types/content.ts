export type SeccionId =
  | 'inicio'
  | 'rosario'
  | 'liturgia-horas'
  | 'lecturas'
  | 'biblia'
  | 'liturgia'
  | 'catecismo'
  | 'canonico'
  | 'proyecto';

export type TamanoFuente = 'normal' | 'grande' | 'muy-grande';
export type TemaLectura = 'claro' | 'oscuro';

/**
 * Distinción editorial obligatoria en toda la web entre fuentes de diferente naturaleza.
 */
export type NaturalezaFuente = 'liturgia' | 'doctrina' | 'norma' | 'devocion' | 'escritura';

export type ColorLiturgico = 'verde' | 'morado' | 'blanco' | 'rojo' | 'rosa';

export interface InfoDiaLiturgico {
  fechaFormateada: string;
  diaSemanaIndice: number; // 0 = Domingo ... 6 = Sábado
  diaSemanaNombre: string;
  tiempoLiturgico: string;
  colorLiturgico: ColorLiturgico;
  colorEtiqueta: string;
  significadoColor: string;
  referenciaLiturgica: string;
}

export type GrupoMisteriosId = 'gozosos' | 'luminosos' | 'dolorosos' | 'gloriosos';

export interface MisterioRosario {
  numero: number;
  titulo: string;
  citaBiblica: string;
  textoBiblicoBreve: string;
  fruto: string;
}

export interface GrupoMisterios {
  id: GrupoMisteriosId;
  nombre: string;
  nombreSingular: string;
  diasSemanaTexto: string;
  diasIndices: number[];
  descripcion: string;
  misterios: MisterioRosario[];
}

export interface OracionRosario {
  id: string;
  titulo: string;
  momento: string;
  texto: string;
}

export type TipoPasoRosario =
  | 'cruz'
  | 'padrenuestro_inicial'
  | 'avemaria_inicial'
  | 'gloria_inicial'
  | 'misterio_anuncio'
  | 'avemaria_decena'
  | 'gloria_decena'
  | 'salve_final';

export interface PasoRosario {
  indice: number;
  id: string;
  tipo: TipoPasoRosario;
  etiquetaCorta: string;
  tituloPaso: string;
  intencion?: string;
  decena?: number; // 1 a 5
  numeroAvemaria?: number; // 1 a 10 (o 1 a 3 en las iniciales)
  misterio?: MisterioRosario;
}

export interface LecturaBiblica {
  tipo: 'Primera Lectura' | 'Salmo Responsorial' | 'Segunda Lectura' | 'Evangelio';
  referencia: string;
  tituloEditorial: string;
  encabezadoLiturgico: string;
  respuestaSalmo?: string;
  parrafos: string[];
  cierreLiturgico: string;
}

export interface DiaLecturas {
  id: string;
  etiquetaCorta: string;
  tituloCelebracion: string;
  tiempoLiturgico: string;
  colorLiturgico: ColorLiturgico;
  colorNombre: string;
  gradoLiturgico: string;
  lecturas: LecturaBiblica[];
  contextoCelebracion: {
    explicacionColor: string;
    queOcurreEnAmbonYAltar: string;
    citaLiturgica: string;
    catecismoRelacionadoId: string;
    catecismoCita: string;
    catecismoResumen: string;
  };
}

export type Testamento = 'AT' | 'NT';

export type BloqueBiblicoId =
  | 'pentateuco'
  | 'historicos'
  | 'sapienciales'
  | 'profeticos'
  | 'evangelios'
  | 'hechos'
  | 'paulinas'
  | 'catolicas'
  | 'apocalipsis';

export interface BloqueBiblicoInfo {
  id: BloqueBiblicoId;
  nombre: string;
  testamento: Testamento;
  descripcion: string;
  colorIndicadorLight: string;
  colorIndicadorDark: string;
}

export interface LibroBiblico {
  id: string;
  orden: number;
  nombre: string;
  sigla: string;
  testamento: Testamento;
  bloque: BloqueBiblicoId;
  capitulos: number;
  esDeuterocanonico: boolean;
  tieneAdicionesDeuterocanonicas?: boolean;
  notaDeuterocanonico?: string;
  generoLiterario: string;
  temaCentral: string;
  dondeSeLeeEnMisa: string;
  citaDestacada: string;
}

export type SubcategoriaLiturgia = 'libros' | 'vasos' | 'manteleria-ornamentos';

export interface FichaLiturgia {
  id: string;
  nombre: string;
  subcategoria: SubcategoriaLiturgia;
  subcategoriaEtiqueta: string;
  resumenCorto: string;
  queEs: string;
  usoEnMisa: string;
  citaOficial: string;
  naturaleza: 'liturgia';
  notaObservacion: string;
  imagen?: string;
  imagenAlt?: string;
}

export type PilarCatecismoId =
  | 'profesion-fe'
  | 'sacramentos'
  | 'vida-cristo'
  | 'oracion';

export interface PilarCatecismoInfo {
  id: PilarCatecismoId;
  parteNumero: string;
  titulo: string;
  subtitulo: string;
  rangoNumerales: string;
}

export interface FichaCatecismo {
  id: string;
  pilar: PilarCatecismoId;
  titulo: string;
  citaExacta: string;
  citasComplementarias: string[];
  extractoFiel: string;
  explicacionPedagogica: string;
  relacionVidaCotidiana: string;
  palabrasClave: string[];
  naturaleza: 'doctrina';
}

export interface FichaCanonica {
  id: string;
  area: string;
  titulo: string;
  canonPrincipal: string;
  canonesRelacionados: string[];
  explicacionClara: string;
  aplicacionPractica: string;
  naturaleza: 'norma';
}

export interface FuenteOficial {
  id: string;
  titulo: string;
  naturaleza: NaturalezaFuente;
  abreviatura: string;
  autoridad: string;
  descripcion: string;
  ejemploCita: string;
}
