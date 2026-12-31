export interface AntifonaMisa {
  cita?: string;
  texto: string;
}

export interface LecturaMisa {
  titulo?: string;
  cita: string;
  texto: string;
  conclusion?: string;
}

export interface SalmoMisa {
  cita: string;
  respuesta: string;
  estrofas: string[];
}

export interface AclamacionMisa {
  cita?: string;
  texto: string;
}

export interface MisaDiaria {
  fecha: string; // YYYY-MM-DD
  encabezadoFecha?: string;
  tiempoLiturgico?: string;
  celebracion: string;
  rango?: string;
  colorLiturgico?: string;
  martirologio?: string;
  antifonaEntrada?: AntifonaMisa;
  seDiceGloria: boolean;
  oracionColecta?: string;
  primeraLectura?: LecturaMisa;
  salmo?: SalmoMisa;
  segundaLectura?: LecturaMisa;
  aclamacionEvangelio?: AclamacionMisa;
  evangelio?: LecturaMisa;
  seDiceCredo: boolean;
  oracionOfrendas?: string;
  prefacio?: string;
  notaPlegariaEucaristica?: string;
  antifonaComunion?: AntifonaMisa;
  oracionDespuesComunion?: string;
  fuente: string;
  origen?: 'firestore' | 'proxy' | 'local' | 'manual';
}

export function buildFuenteEucaristiaDiaria(fechaYYYYMMDD: string): string {
  return `https://www.eucaristiadiaria.cl/dia_cal.php?fecha=${encodeURIComponent(
    fechaYYYYMMDD.trim()
  )}`;
}

export function obtenerSwatchColorMisa(color?: string): {
  etiqueta: string;
  bg: string;
  conBorde: boolean;
} | null {
  const norm = (color ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase();

  if (!norm) return null;
  if (norm.includes('blanco')) {
    return { etiqueta: 'Blanco', bg: '#F7F5EF', conBorde: true };
  }
  if (norm.includes('verde')) {
    return { etiqueta: 'Verde', bg: '#2E5A44', conBorde: false };
  }
  if (norm.includes('morado') || norm.includes('violeta')) {
    return { etiqueta: 'Morado', bg: '#5B3A6E', conBorde: false };
  }
  if (norm.includes('rojo')) {
    return { etiqueta: 'Rojo', bg: '#8B2626', conBorde: false };
  }
  if (norm.includes('rosa')) {
    return { etiqueta: 'Rosado', bg: '#C78A96', conBorde: false };
  }
  return { etiqueta: color!.trim(), bg: '#B08D57', conBorde: false };
}

export function formatearFechaMisaES(fechaYYYYMMDD: string): string {
  const limpia = fechaYYYYMMDD.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(limpia)) return fechaYYYYMMDD;
  const [anio, mes, dia] = limpia.split('-').map(Number);
  if (!anio || !mes || !dia) return fechaYYYYMMDD;
  const fechaLocal = new Date(anio, mes - 1, dia);
  if (Number.isNaN(fechaLocal.getTime())) return fechaYYYYMMDD;
  const texto = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(fechaLocal);
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
