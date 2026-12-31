export type TestamentoId = 'AT' | 'NT';

export type GrupoBiblico =
  | 'pentateuco'
  | 'historicos'
  | 'sapienciales'
  | 'profetas-mayores'
  | 'profetas-menores'
  | 'evangelios'
  | 'hechos'
  | 'paulinas'
  | 'catolicas'
  | 'apocalipsis';

export interface GrupoBiblicoMeta {
  id: GrupoBiblico;
  etiqueta: string;
  etiquetaCorta: string;
  testamento: TestamentoId;
  colorLight: string;
}

export const GRUPOS_BIBLICOS_META: GrupoBiblicoMeta[] = [
  {
    id: 'pentateuco',
    etiqueta: 'Pentateuco',
    etiquetaCorta: 'Pentateuco',
    testamento: 'AT',
    colorLight: '#1E3A5F',
  },
  {
    id: 'historicos',
    etiqueta: 'Históricos',
    etiquetaCorta: 'Históricos',
    testamento: 'AT',
    colorLight: '#7D5A2A',
  },
  {
    id: 'sapienciales',
    etiqueta: 'Sapienciales',
    etiquetaCorta: 'Sapienciales',
    testamento: 'AT',
    colorLight: '#365344',
  },
  {
    id: 'profetas-mayores',
    etiqueta: 'Profetas Mayores',
    etiquetaCorta: 'Profetas Mayores',
    testamento: 'AT',
    colorLight: '#6E2C2C',
  },
  {
    id: 'profetas-menores',
    etiqueta: 'Profetas Menores',
    etiquetaCorta: 'Profetas Menores',
    testamento: 'AT',
    colorLight: '#8A3B32',
  },
  {
    id: 'evangelios',
    etiqueta: 'Evangelios',
    etiquetaCorta: 'Evangelios',
    testamento: 'NT',
    colorLight: '#1E3A5F',
  },
  {
    id: 'hechos',
    etiqueta: 'Hechos',
    etiquetaCorta: 'Hechos',
    testamento: 'NT',
    colorLight: '#87652D',
  },
  {
    id: 'paulinas',
    etiqueta: 'Cartas Paulinas y Hebreos',
    etiquetaCorta: 'Paulinas',
    testamento: 'NT',
    colorLight: '#365344',
  },
  {
    id: 'catolicas',
    etiqueta: 'Cartas Católicas',
    etiquetaCorta: 'Católicas',
    testamento: 'NT',
    colorLight: '#4B3F5E',
  },
  {
    id: 'apocalipsis',
    etiqueta: 'Apocalipsis',
    etiquetaCorta: 'Apocalipsis',
    testamento: 'NT',
    colorLight: '#6E2C2C',
  },
];

export interface LibroMeta {
  id: string;
  orden: number;
  nombre: string;
  abreviatura: string;
  testamento: TestamentoId;
  grupo: GrupoBiblico;
  cantidadCapitulos: number;
  alias?: string[];
  subtituloClasico?: string;
  esDeuterocanonico?: boolean;
  tieneAdicionesDeuterocanonicas?: boolean;
}

export interface CapituloNormalizado {
  numero: number;
  versiculos: { numero: number; texto: string }[];
}

export interface LibroBiblico {
  id: string;
  nombre: string;
  abreviatura?: string;
  testamento?: TestamentoId;
  edicion?: string;
  capitulos:
    | Record<string, Record<string, string> | string[]>
    | Array<{
        numero: number;
        versiculos: Record<string, string> | Array<{ numero: number; texto: string }> | string[];
      }>;
}

export interface CitaBiblica {
  libroId: string;
  libroNombre: string;
  abreviatura: string;
  capitulo: number;
  versiculoInicio?: number;
  versiculoFin?: number;
  textoOriginal: string;
}

export interface MarcadorBiblico {
  id: string;
  libroId: string;
  libroNombre: string;
  abreviatura: string;
  capitulo: number;
  versiculoInicio?: number;
  versiculoFin?: number;
  etiqueta: string;
  creadoEn: string;
}

export interface UltimaLecturaBiblica {
  libroId: string;
  libroNombre: string;
  abreviatura: string;
  capitulo: number;
  versiculoInicio?: number;
  actualizadoEn: string;
}
