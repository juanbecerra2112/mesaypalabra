import type { HoraId } from '../types/liturgiaHoras';

/**
 * URLs base raw de GitHub (compatibles con CORS en navegador).
 * Se prueban `main` y `master`, recordando en localStorage la rama que responda 200.
 */
export const REPO_RAW_BASES = [
  'https://raw.githubusercontent.com/liturgiadelashoras/liturgiadelashoras.github.io/main/sync',
  'https://raw.githubusercontent.com/liturgiadelashoras/liturgiadelashoras.github.io/master/sync',
] as const;

export const CLAVE_RAMA_FUNCIONAL = 'lh:workingBranch';

/**
 * Abreviaturas confirmadas de los meses en la ruta `{YYYY}/{mes}/{DD}/{archivo}.htm`.
 */
export const MESES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
] as const;

/**
 * Nombres confirmados de los 7 archivos de la Liturgia de las Horas
 * (en minúscula y sin tilde).
 */
export const ARCHIVOS_HORA: Record<HoraId, string> = {
  oficio: 'oficio.htm',
  laudes: 'laudes.htm',
  tercia: 'tercia.htm',
  sexta: 'sexta.htm',
  nona: 'nona.htm',
  visperas: 'visperas.htm',
  completas: 'completas.htm',
};

function leerRamaFuncional(): 'main' | 'master' | null {
  if (typeof window === 'undefined') return null;
  try {
    const guardada = window.localStorage.getItem(CLAVE_RAMA_FUNCIONAL);
    if (guardada === 'main' || guardada === 'master') return guardada;
  } catch {
    // Entorno sin localStorage disponible
  }
  return null;
}

export function guardarRamaFuncional(url: string): void {
  if (typeof window === 'undefined') return;
  try {
    if (url.includes('/main/sync/')) {
      window.localStorage.setItem(CLAVE_RAMA_FUNCIONAL, 'main');
    } else if (url.includes('/master/sync/')) {
      window.localStorage.setItem(CLAVE_RAMA_FUNCIONAL, 'master');
    }
  } catch {
    // Ignorar errores de almacenamiento
  }
}

function obtenerBasesOrdenadas(): string[] {
  const preferida = leerRamaFuncional();
  if (!preferida) return [...REPO_RAW_BASES];

  return [...REPO_RAW_BASES].sort((a, b) => {
    const aMatch = a.includes(`/${preferida}/sync`);
    const bMatch = b.includes(`/${preferida}/sync`);
    if (aMatch === bMatch) return 0;
    return aMatch ? -1 : 1;
  });
}

/**
 * Construye las URLs candidatas `{base}/{YYYY}/{mes}/{DD}/{archivo}`.
 * Parsea la fecha directamente como números (nunca con `new Date(fechaYYYYMMDD)`)
 * para evitar desfases de zona horaria (ej. UTC-3 en Chile).
 * Los días siempre llevan 2 dígitos (`01`–`31`).
 */
export function buildHoraUrls(fechaYYYYMMDD: string, horaId: HoraId): string[] {
  const limpia = fechaYYYYMMDD.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(limpia)) {
    throw new Error(`Fecha inválida (${fechaYYYYMMDD}). Usa el formato YYYY-MM-DD.`);
  }

  const [anio, mesNum, diaNum] = limpia.split('-').map(Number);

  if (!Number.isInteger(mesNum) || mesNum < 1 || mesNum > 12) {
    throw new Error(`Mes inválido en la fecha ${fechaYYYYMMDD}.`);
  }
  if (!Number.isInteger(diaNum) || diaNum < 1 || diaNum > 31) {
    throw new Error(`Día inválido en la fecha ${fechaYYYYMMDD}.`);
  }

  const mes = MESES[mesNum - 1];
  const dia = String(diaNum).padStart(2, '0');
  const archivo = ARCHIVOS_HORA[horaId];
  const bases = obtenerBasesOrdenadas();

  return bases.map(
    (base) => `${base.replace(/\/+$/, '')}/${anio}/${mes}/${dia}/${archivo}`
  );
}

/**
 * Devuelve la primera URL candidata para una fecha y hora.
 */
export function buildHoraUrl(fechaYYYYMMDD: string, horaId: HoraId): string {
  return buildHoraUrls(fechaYYYYMMDD, horaId)[0];
}
