export type HoraId =
  | 'oficio'
  | 'laudes'
  | 'tercia'
  | 'sexta'
  | 'nona'
  | 'visperas'
  | 'completas';

export interface BloqueSalmodia {
  indice: number;
  antifonaInicial: string;
  titulo: string;
  cita?: string;
  estrofas: string[][];
  incluirGloria: boolean;
  rubrica?: string;
  antifonaFinal: string;
}

export interface ParVR {
  tipo: 'V' | 'R' | 'rubrica';
  texto: string;
}

export interface InvitatorioHora {
  antifona: string;
  titulo: string;
  estrofas: string[][];
  incluirGloria: boolean;
}

export interface HimnoHora {
  titulo: string;
  estrofas: string[][];
}

export interface LecturaBreveHora {
  cita: string;
  texto: string;
}

export interface CanticoEvangelicoHora {
  antifonaInicial: string;
  titulo: string;
  cita?: string;
  estrofas: string[][];
  incluirGloria: boolean;
  antifonaFinal: string;
}

export interface PrecesHora {
  introduccion: string;
  respuesta: string;
  intenciones: string[];
  rubrica?: string;
  transicionPadreNuestro?: string;
}

export interface SeccionExtraHora {
  titulo: string;
  bloques: string[];
}

export interface HoraLiturgica {
  fecha: string; // YYYY-MM-DD
  horaId: HoraId;
  titulo: string;
  subtitulo?: string;
  tiempoLiturgico?: string;
  colorLiturgico?: string;
  fuente: string;
  edicion?: string;
  origen?: 'git' | 'firestore' | 'manual';
  invocacion: ParVR[];
  invitatorio?: InvitatorioHora;
  himno?: HimnoHora;
  salmodia: BloqueSalmodia[];
  lecturaBreve?: LecturaBreveHora;
  responsorio?: ParVR[];
  canticoEvangelico?: CanticoEvangelicoHora;
  preces?: PrecesHora;
  oracion: string;
  conclusion: ParVR[];
  seccionesExtra?: SeccionExtraHora[];
}

export interface HoraMetaInfo {
  id: HoraId;
  nombre: string;
  etiquetaCorta: string;
  subtituloTradicional: string;
  horarioOrientativo: string;
}

export const FUENTE_DEFECTO_CEE = 'Edición litúrgica en español (CEE)';

export const HORAS_META: HoraMetaInfo[] = [
  {
    id: 'oficio',
    nombre: 'Oficio de lectura',
    etiquetaCorta: 'Oficio',
    subtituloTradicional: 'Lectura bíblica y patrística',
    horarioOrientativo: 'A cualquier hora',
  },
  {
    id: 'laudes',
    nombre: 'Laudes',
    etiquetaCorta: 'Laudes',
    subtituloTradicional: 'Oración de la mañana',
    horarioOrientativo: '05:00 – 10:59',
  },
  {
    id: 'tercia',
    nombre: 'Tercia',
    etiquetaCorta: 'Tercia',
    subtituloTradicional: 'Hora intermedia (mañana)',
    horarioOrientativo: 'Alrededor de las 09:00',
  },
  {
    id: 'sexta',
    nombre: 'Sexta',
    etiquetaCorta: 'Sexta',
    subtituloTradicional: 'Hora intermedia (mediodía)',
    horarioOrientativo: 'Alrededor de las 12:00',
  },
  {
    id: 'nona',
    nombre: 'Nona',
    etiquetaCorta: 'Nona',
    subtituloTradicional: 'Hora intermedia (tarde)',
    horarioOrientativo: 'Alrededor de las 15:00',
  },
  {
    id: 'visperas',
    nombre: 'Vísperas',
    etiquetaCorta: 'Vísperas',
    subtituloTradicional: 'Oración de la tarde',
    horarioOrientativo: '17:00 – 20:59',
  },
  {
    id: 'completas',
    nombre: 'Completas',
    etiquetaCorta: 'Completas',
    subtituloTradicional: 'Oración de la noche',
    horarioOrientativo: '21:00 – 04:59',
  },
];

export const MAPA_HORAS_META: Record<HoraId, HoraMetaInfo> = HORAS_META.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<HoraId, HoraMetaInfo>
);

export const OPCIONES_COLOR_LITURGICO = [
  { id: 'verde', etiqueta: 'Verde', swatch: '#2E5A44' },
  { id: 'morado', etiqueta: 'Morado', swatch: '#5B3A6E' },
  { id: 'blanco', etiqueta: 'Blanco', swatch: '#E8E3D5' },
  { id: 'rojo', etiqueta: 'Rojo', swatch: '#8B2626' },
  { id: 'rosa', etiqueta: 'Rosa', swatch: '#B87B87' },
] as const;

export function sugerirHoraPorReloj(fecha: Date = new Date()): HoraId {
  const h = fecha.getHours();
  if (h >= 5 && h <= 10) return 'laudes';
  if (h >= 11 && h <= 16) {
    if (h === 11 || h === 12 || h === 13) return 'sexta';
    return 'nona';
  }
  if (h >= 17 && h <= 20) return 'visperas';
  return 'completas';
}

export function formatearFechaISOLocal(fecha: Date = new Date()): string {
  const year = fecha.getFullYear();
  const month = String(fecha.getMonth() + 1).padStart(2, '0');
  const day = String(fecha.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatearFechaLargaES(fechaISO: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fechaISO.trim());
  if (!match) return fechaISO;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(date.getTime())) return fechaISO;
  const formatted = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}
