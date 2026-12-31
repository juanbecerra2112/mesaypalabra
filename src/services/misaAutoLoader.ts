import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { decodificarHtmlBytes } from './liturgiaAutoLoader';
import {
  buildFuenteEucaristiaDiaria,
  type MisaDiaria,
} from '../types/misaDiaria';
import { parseTextoMisaDiaria } from '../utils/parseMisaDiaria';
import { DIAS_LECTURAS } from '../data/lecturas';
import type { DiaLecturas } from '../types/content';

export type EstadoCargaMisa = 'ok' | 'sin-datos' | 'error';

export interface ResultadoCargaMisa {
  estado: EstadoCargaMisa;
  misa: MisaDiaria | null;
  origen: 'cache' | 'firestore' | 'proxy' | 'local' | 'ninguno';
  mensaje?: string;
}

function claveCacheMisa(fecha: string): string {
  return `misa:${fecha}`;
}

export function obtenerFechaHoyLocalISO(): string {
  const ahora = new Date();
  const anio = ahora.getFullYear();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${anio}-${mes}-${dia}`;
}

export function validarFechaISO(fecha: string): boolean {
  const limpia = fecha.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(limpia)) return false;
  const [anio, mes, dia] = limpia.split('-').map(Number);
  return (
    Number.isInteger(anio) &&
    Number.isInteger(mes) &&
    mes >= 1 &&
    mes <= 12 &&
    Number.isInteger(dia) &&
    dia >= 1 &&
    dia <= 31
  );
}

function leerCacheMisa(fecha: string): MisaDiaria | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(claveCacheMisa(fecha));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MisaDiaria;
    if (parsed && parsed.fecha === fecha && typeof parsed.celebracion === 'string') {
      return parsed;
    }
  } catch {
    // Ignorar caché corrupta o entorno sin almacenamiento
  }
  return null;
}

function guardarCacheMisa(misa: MisaDiaria): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(claveCacheMisa(misa.fecha), JSON.stringify(misa));
  } catch {
    // Ignorar si localStorage no está disponible
  }
}

function eliminarUndefined<T>(valor: T): T {
  if (Array.isArray(valor)) {
    return valor.map((item) => eliminarUndefined(item)) as unknown as T;
  }
  if (valor && typeof valor === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(valor as Record<string, unknown>)) {
      if (v !== undefined) out[k] = eliminarUndefined(v);
    }
    return out as T;
  }
  return valor;
}

/**
 * Convierte uno de los días de ejemplo locales (`DIAS_LECTURAS`) a `MisaDiaria`
 * para mantener respaldo offline sereno y coherente.
 */
export function convertirDiaLocalAMisa(dia: DiaLecturas, fecha: string): MisaDiaria {
  const primera = dia.lecturas.find((l) => l.tipo === 'Primera Lectura');
  const salmo = dia.lecturas.find((l) => l.tipo === 'Salmo Responsorial');
  const segunda = dia.lecturas.find((l) => l.tipo === 'Segunda Lectura');
  const evangelio = dia.lecturas.find((l) => l.tipo === 'Evangelio');

  return {
    fecha,
    tiempoLiturgico: dia.tiempoLiturgico,
    celebracion: dia.tituloCelebracion,
    rango: dia.gradoLiturgico,
    colorLiturgico: dia.colorNombre.split(' ')[0],
    seDiceGloria: dia.id === 'domingo-iii-adviento' ? false : false,
    seDiceCredo: dia.id === 'domingo-iii-adviento',
    ...(primera
      ? {
          primeraLectura: {
            titulo: primera.tituloEditorial,
            cita: primera.referencia,
            texto: [primera.encabezadoLiturgico, ...primera.parrafos].join('\n\n'),
            conclusion: primera.cierreLiturgico,
          },
        }
      : {}),
    ...(salmo
      ? {
          salmo: {
            cita: salmo.referencia,
            respuesta: salmo.respuestaSalmo ?? '',
            estrofas: salmo.parrafos,
          },
        }
      : {}),
    ...(segunda
      ? {
          segundaLectura: {
            titulo: segunda.tituloEditorial,
            cita: segunda.referencia,
            texto: [segunda.encabezadoLiturgico, ...segunda.parrafos].join('\n\n'),
            conclusion: segunda.cierreLiturgico,
          },
        }
      : {}),
    ...(evangelio
      ? {
          evangelio: {
            titulo: evangelio.tituloEditorial,
            cita: evangelio.referencia,
            texto: [evangelio.encabezadoLiturgico, ...evangelio.parrafos].join('\n\n'),
            conclusion: evangelio.cierreLiturgico,
          },
        }
      : {}),
    fuente: buildFuenteEucaristiaDiaria(fecha),
    origen: 'local',
  };
}

function esShellSpa(textoHtml: string): boolean {
  return (
    textoHtml.includes('<div id="root"></div>') ||
    textoHtml.includes('/src/main.tsx') ||
    textoHtml.includes('id="root"')
  );
}

/**
 * Consulta únicamente el proxy propio del mismo dominio (`/api/lecturas?fecha=...`)
 * para evitar problemas de CORS sin depender de proxies de terceros.
 */
export async function fetchMisaViaProxy(fecha: string): Promise<MisaDiaria> {
  if (!validarFechaISO(fecha)) {
    throw new Error(`Fecha inválida (${fecha}). Usa el formato YYYY-MM-DD.`);
  }

  const respuesta = await fetch(`/api/lecturas?fecha=${encodeURIComponent(fecha)}`, {
    method: 'GET',
    cache: 'no-cache',
  });

  if (!respuesta.ok) {
    throw new Error(
      `El endpoint /api/lecturas no está disponible o devolvió HTTP ${respuesta.status}.`
    );
  }

  const buffer = await respuesta.arrayBuffer();
  const html = decodificarHtmlBytes(buffer);

  if (!html.trim() || esShellSpa(html)) {
    throw new Error(
      'El endpoint /api/lecturas todavía no está activo en este entorno (recibió HTML genérico).'
    );
  }

  const misa = parseTextoMisaDiaria(html, fecha, buildFuenteEucaristiaDiaria(fecha));
  if (!misa.primeraLectura && !misa.evangelio && !misa.oracionColecta) {
    throw new Error(
      'La respuesta de /api/lecturas no contenía una estructura reconocible de Misa diaria.'
    );
  }

  return {
    ...misa,
    origen: 'proxy',
  };
}

/**
 * Prioridad de carga para Lecturas del Día:
 * 1) `localStorage` (`misa:{fecha}`).
 * 2) Firestore `lecturas/{fecha}`.
 * 3) Proxy propio `/api/lecturas?fecha={fecha}` (UTF-8 estricto -> windows-1252).
 * 4) Estado sereno / datos de respaldo locales si aún no hay proxy o documento.
 */
export async function obtenerMisaDiaria(
  fecha: string,
  opciones?: { forzarRed?: boolean }
): Promise<ResultadoCargaMisa> {
  if (!validarFechaISO(fecha)) {
    return {
      estado: 'error',
      misa: null,
      origen: 'ninguno',
      mensaje: 'Fecha inválida. Usa el formato AAAA-MM-DD.',
    };
  }

  // 1) Caché localStorage
  if (!opciones?.forzarRed) {
    const enCache = leerCacheMisa(fecha);
    if (enCache) {
      return {
        estado: 'ok',
        misa: enCache,
        origen: 'cache',
      };
    }
  }

  // 2) Firestore lecturas/{fecha}
  if (isFirebaseConfigured && db) {
    try {
      const ref = doc(db, 'lecturas', fecha);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data() as MisaDiaria;
        if (data && typeof data.celebracion === 'string') {
          const normalizada: MisaDiaria = {
            ...data,
            fecha: data.fecha || fecha,
            seDiceGloria: Boolean(data.seDiceGloria),
            seDiceCredo: Boolean(data.seDiceCredo),
            fuente: data.fuente || buildFuenteEucaristiaDiaria(fecha),
            origen: 'firestore',
          };
          guardarCacheMisa(normalizada);
          return {
            estado: 'ok',
            misa: normalizada,
            origen: 'firestore',
          };
        }
      }
    } catch {
      // Continuar al proxy propio si Firestore falla o no hay permiso aún
    }
  }

  // 3) Proxy propio del mismo dominio (/api/lecturas)
  try {
    const misaProxy = await fetchMisaViaProxy(fecha);
    guardarCacheMisa(misaProxy);
    return {
      estado: 'ok',
      misa: misaProxy,
      origen: 'proxy',
    };
  } catch {
    // 4) Respaldo sereno sin proxies de terceros
    const ejemploCoincidente = DIAS_LECTURAS.find((d) => d.id === fecha);
    if (ejemploCoincidente) {
      return {
        estado: 'ok',
        misa: convertirDiaLocalAMisa(ejemploCoincidente, fecha),
        origen: 'local',
      };
    }

    return {
      estado: 'sin-datos',
      misa: null,
      origen: 'ninguno',
      mensaje:
        'Aún no hay lecturas guardadas para esta fecha. Puedes pegarlas y publicarlas desde /admin, activar el proxy /api/lecturas en el despliegue o explorar los ejemplos de referencia disponibles.',
    };
  }
}

/**
 * Guarda una `MisaDiaria` en Firestore (`lecturas/{fecha}`) y actualiza la caché local.
 */
export async function guardarMisaDiaria(misa: MisaDiaria): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    throw new Error(
      'Firebase no está configurado. Completa las variables VITE_FIREBASE_* en .env para guardar en Firestore.'
    );
  }
  if (!validarFechaISO(misa.fecha)) {
    throw new Error('Selecciona una fecha válida en formato AAAA-MM-DD.');
  }

  const limpio = eliminarUndefined({
    ...misa,
    origen: 'firestore' as const,
  });

  await setDoc(doc(db, 'lecturas', misa.fecha), {
    ...limpio,
    actualizadoEn: new Date().toISOString(),
  });

  guardarCacheMisa(limpio);
}
