import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import {
  ErrorCargaLiturgia,
  fetchHoraDesdeGit,
} from '../services/liturgiaAutoLoader';
import type { HoraId, HoraLiturgica } from '../types/liturgiaHoras';

export type OrigenDatosHora = 'cache' | 'firestore' | 'git' | 'ninguno';

export interface ResultadoCargaHora {
  estado: 'ok' | 'no-publicado' | 'no-encontrado' | 'sin-firebase' | 'error';
  hora: HoraLiturgica | null;
  origen: OrigenDatosHora;
  esOrigenExterno: boolean;
  urlConsultada?: string;
  mensaje?: string;
}

export interface ResumenFechaDisponible {
  fecha: string;
  horasDisponibles: HoraId[];
}

function claveCache(fecha: string, horaId: HoraId): string {
  return `lh:${fecha}:${horaId}`;
}

function claveOrigenCache(fecha: string, horaId: HoraId): string {
  return `lh_origen:${fecha}:${horaId}`;
}

function esFuenteUrlExterna(fuente?: string): boolean {
  if (!fuente) return false;
  return /^https?:\/\//i.test(fuente.trim());
}

function leerCacheHora(
  fecha: string,
  horaId: HoraId
): { hora: HoraLiturgica; esOrigenExterno: boolean } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(claveCache(fecha, horaId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as HoraLiturgica;
    if (
      parsed &&
      parsed.fecha === fecha &&
      parsed.horaId === horaId &&
      Array.isArray(parsed.salmodia)
    ) {
      const origenGuardado = window.localStorage.getItem(claveOrigenCache(fecha, horaId));
      const esExterno =
        origenGuardado === 'git' ||
        (origenGuardado !== 'firestore' && esFuenteUrlExterna(parsed.fuente));
      return { hora: parsed, esOrigenExterno: esExterno };
    }
  } catch {
    // Ignorar caché corrupta o entorno sin almacenamiento
  }
  return null;
}

function guardarCacheHora(hora: HoraLiturgica, origen: 'firestore' | 'git'): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(claveCache(hora.fecha, hora.horaId), JSON.stringify(hora));
    window.localStorage.setItem(claveOrigenCache(hora.fecha, hora.horaId), origen);
  } catch {
    // Ignorar si localStorage está lleno o bloqueado
  }
}

export function limpiarCacheHora(fecha: string, horaId: HoraId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(claveCache(fecha, horaId));
    window.localStorage.removeItem(claveOrigenCache(fecha, horaId));
  } catch {
    // Ignorar errores de almacenamiento
  }
}

function eliminarUndefined<T>(valor: T): T {
  if (Array.isArray(valor)) {
    return valor.map((item) => eliminarUndefined(item)) as unknown as T;
  }
  if (valor && typeof valor === 'object') {
    const salida: Record<string, unknown> = {};
    for (const [clave, val] of Object.entries(valor as Record<string, unknown>)) {
      if (val !== undefined) {
        salida[clave] = eliminarUndefined(val);
      }
    }
    return salida as T;
  }
  return valor;
}

/**
 * Orden de prioridad de lectura:
 * 1) Caché en `localStorage` (`lh:{fecha}:{horaId}`).
 * 2) Documento en Firestore (`liturgia_horas/{fecha}/horas/{horaId}`).
 * 3) Carga automática desde el repositorio externo (`fetchHoraDesdeGit`),
 *    guardando el resultado en `localStorage`.
 */
export async function obtenerHoraLiturgica(
  fecha: string,
  horaId: HoraId,
  opciones?: { forzarRed?: boolean }
): Promise<ResultadoCargaHora> {
  // 1) Caché localStorage
  if (!opciones?.forzarRed) {
    const enCache = leerCacheHora(fecha, horaId);
    if (enCache) {
      return {
        estado: 'ok',
        hora: enCache.hora,
        origen: 'cache',
        esOrigenExterno: enCache.esOrigenExterno,
        urlConsultada: esFuenteUrlExterna(enCache.hora.fuente)
          ? enCache.hora.fuente
          : undefined,
      };
    }
  }

  // 2) Firestore (si está configurado)
  if (isFirebaseConfigured && db) {
    try {
      const ref = doc(db, 'liturgia_horas', fecha, 'horas', horaId);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        const data = snap.data() as HoraLiturgica;
        const horaNormalizada: HoraLiturgica = {
          ...data,
          fecha: data.fecha || fecha,
          horaId: data.horaId || horaId,
          invocacion: Array.isArray(data.invocacion) ? data.invocacion : [],
          salmodia: Array.isArray(data.salmodia) ? data.salmodia : [],
          oracion: typeof data.oracion === 'string' ? data.oracion : '',
          conclusion: Array.isArray(data.conclusion) ? data.conclusion : [],
        };

        guardarCacheHora(horaNormalizada, 'firestore');
        return {
          estado: 'ok',
          hora: horaNormalizada,
          origen: 'firestore',
          esOrigenExterno: false,
        };
      }
    } catch {
      // Si Firestore falla o no hay permiso aún, continuar con carga automática externa
    }
  }

  // 3) Carga automática desde repositorio Git externo
  try {
    const horaExterna = await fetchHoraDesdeGit(fecha, horaId);
    guardarCacheHora(horaExterna, 'git');
    return {
      estado: 'ok',
      hora: horaExterna,
      origen: 'git',
      esOrigenExterno: true,
      urlConsultada: horaExterna.fuente,
    };
  } catch (error) {
    // Nunca guardar respuestas 404 ni errores en localStorage.
    if (error instanceof ErrorCargaLiturgia) {
      if (error.code === 'NOT_PUBLISHED') {
        return {
          estado: 'no-publicado',
          hora: null,
          origen: 'ninguno',
          esOrigenExterno: true,
          urlConsultada: error.url,
          mensaje: error.message,
        };
      }
      return {
        estado: 'error',
        hora: null,
        origen: 'ninguno',
        esOrigenExterno: true,
        urlConsultada: error.url,
        mensaje: error.message,
      };
    }
    const detalle =
      error instanceof Error ? error.message : 'Error inesperado al cargar la hora.';
    return {
      estado: 'error',
      hora: null,
      origen: 'ninguno',
      esOrigenExterno: true,
      mensaje: detalle,
    };
  }
}

/**
 * Guarda una hora litúrgica en `liturgia_horas/{YYYY-MM-DD}/horas/{horaId}`,
 * actualiza el índice de fecha y refresca la caché local como copia de Firestore.
 */
export async function guardarHoraLiturgica(hora: HoraLiturgica): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    throw new Error(
      'Firebase no está configurado. Completa las variables VITE_FIREBASE_* en .env para guardar en Firestore.'
    );
  }

  const limpio = eliminarUndefined(hora);
  const refHora = doc(db, 'liturgia_horas', hora.fecha, 'horas', hora.horaId);
  await setDoc(refHora, {
    ...limpio,
    actualizadoEn: new Date().toISOString(),
  });

  // Índice ligero por fecha para mostrar qué fechas tienen horas cargadas
  const refFecha = doc(db, 'liturgia_horas', hora.fecha);
  await setDoc(
    refFecha,
    {
      fecha: hora.fecha,
      horasDisponibles: arrayUnion(hora.horaId),
      actualizadoEn: new Date().toISOString(),
    },
    { merge: true }
  );

  guardarCacheHora(limpio, 'firestore');
}

/**
 * Lista hasta 14 fechas recientes registradas en `liturgia_horas`.
 */
export async function listarFechasDisponibles(): Promise<ResumenFechaDisponible[]> {
  if (!isFirebaseConfigured || !db) return [];

  try {
    const q = query(
      collection(db, 'liturgia_horas'),
      orderBy('fecha', 'desc'),
      limit(14)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data() as { fecha?: string; horasDisponibles?: HoraId[] };
        return {
          fecha: data.fecha || d.id,
          horasDisponibles: Array.isArray(data.horasDisponibles) ? data.horasDisponibles : [],
        };
      })
      .filter((item) => /^\d{4}-\d{2}-\d{2}$/.test(item.fecha));
  } catch {
    return [];
  }
}
