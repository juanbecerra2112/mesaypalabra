/// <reference types="node" />
import { load } from 'cheerio';
import { cert, getApps, initializeApp, type ServiceAccount } from 'firebase-admin/app';
import { FieldValue, getFirestore, type Firestore } from 'firebase-admin/firestore';
import { ARCHIVOS_HORA, MESES } from '../src/config/liturgiaSource';
import { HORAS_META, type HoraId, type HoraLiturgica } from '../src/types/liturgiaHoras';
import { parseTextoHora } from '../src/utils/parseLiturgiaHoras';
import { parseTextoMisaDiaria } from '../src/utils/parseMisaDiaria';

const USER_AGENT =
  'Mozilla/5.0 (compatible; MesaYPalabra/1.0; +iniciativa-laica-sin-fines-de-lucro)';

const RAMAS_GITHUB = ['main', 'master'] as const;
const PAUSA_MS = 1500;
const DIAS_FUTUROS_LECTURAS = 45;
const DIAS_FUTUROS_HORAS = 7;

const ZONA_HORARIA_CL = 'America/Santiago';

let ultimaDescargaHttpMs = 0;

function esperar(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function esFechaISOValida(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  const [anio, mes, dia] = fecha.split('-').map(Number);
  if (!Number.isInteger(anio) || !Number.isInteger(mes) || !Number.isInteger(dia)) {
    return false;
  }
  if (mes < 1 || mes > 12 || dia < 1 || dia > 31) return false;
  const comprobacion = new Date(Date.UTC(anio, mes - 1, dia));
  return (
    comprobacion.getUTCFullYear() === anio &&
    comprobacion.getUTCMonth() === mes - 1 &&
    comprobacion.getUTCDate() === dia
  );
}

function formatearFechaSantiago(fecha: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA_CL,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(fecha);
}

function generarRangoFechas(hoyCL: string, diasFuturos: number): string[] {
  const [anio, mes, dia] = hoyCL.split('-').map(Number);

  // Anclar en 12:00 UTC evita cualquier salto por cambio de horario en America/Santiago
  const fechas: string[] = [];
  for (let offset = 0; offset <= diasFuturos; offset += 1) {
    const d = new Date(Date.UTC(anio, mes - 1, dia + offset, 12, 0, 0));
    fechas.push(formatearFechaSantiago(d));
  }
  return fechas;
}

function obtenerVentanasASincronizar(): {
  hoyCL: string;
  fechasLecturas: string[];
  fechasHoras: string[];
} {
  const hoyCL = formatearFechaSantiago(new Date());
  const manual = (process.env.FECHA_MANUAL ?? '').trim();
  if (manual) {
    if (!esFechaISOValida(manual)) {
      throw new Error(
        `FECHA_MANUAL inválida ("${manual}"). Usa el formato YYYY-MM-DD.`
      );
    }
    return { hoyCL, fechasLecturas: [manual], fechasHoras: [manual] };
  }

  return {
    hoyCL,
    fechasLecturas: generarRangoFechas(hoyCL, DIAS_FUTUROS_LECTURAS),
    fechasHoras: generarRangoFechas(hoyCL, DIAS_FUTUROS_HORAS),
  };
}

function inicializarFirestore(): Firestore {
  const rawCred = (process.env.FIREBASE_SERVICE_ACCOUNT ?? '').trim();
  if (!rawCred) {
    throw new Error(
      'Falta la variable de entorno FIREBASE_SERVICE_ACCOUNT con el JSON de cuenta de servicio.'
    );
  }

  let parsed: ServiceAccount;
  try {
    parsed = JSON.parse(rawCred) as ServiceAccount;
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    throw new Error(`FIREBASE_SERVICE_ACCOUNT no es un JSON válido: ${msg}`);
  }

  if (getApps().length === 0) {
    initializeApp({
      credential: cert(parsed),
    });
  }

  const db = getFirestore();
  db.settings({ ignoreUndefinedProperties: true });
  return db;
}

function decodificarBytes(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

function esLineaNavegacionAbreviaturas(linea: string): boolean {
  const norm = linea
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
  if (!norm) return false;
  const tokens = norm.split(/[\s|/·,.;\-–—]+/).filter(Boolean);
  if (tokens.length < 4 || tokens.length > 12) return false;
  const abrevs = new Set(['of', 'la', 'tr', 'sx', 'nn', 'vs', 'cm', 'hm', 'in']);
  const hits = tokens.filter((t) => abrevs.has(t)).length;
  return hits >= 4 && hits >= tokens.length - 1;
}

function limpiarHtmlConCheerio(html: string): string {
  const $ = load(html);

  $('script, style, nav, footer, noscript').remove();

  $('br').replaceWith('\n');

  $('p, div, h1, h2, h3, h4, h5, h6, li, tr').each((_, el) => {
    $(el).append('\n\n');
  });

  const textoCrudo = $('body').length > 0 ? $('body').text() : $.root().text();

  return textoCrudo
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((linea) => linea.replace(/\u00A0/g, ' ').replace(/[ \t]+/g, ' ').trim())
    .filter((linea) => {
      if (!linea) return true;
      if (/^tama[nñ]o\s*:\s*a\s+a\s+a(?:\b|$)/i.test(linea)) return false;
      if (esLineaNavegacionAbreviaturas(linea)) return false;
      return true;
    })
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function fetchTextoLimpio(
  url: string
): Promise<{ ok: true; texto: string; status: number } | { ok: false; status: number }> {
  // Pausa de 1500 ms únicamente entre descargas HTTP reales
  if (ultimaDescargaHttpMs > 0) {
    const transcurrido = Date.now() - ultimaDescargaHttpMs;
    if (transcurrido < PAUSA_MS) {
      await esperar(PAUSA_MS - transcurrido);
    }
  }

  try {
    const respuesta = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8',
        'Accept-Language': 'es-ES,es;q=0.9',
      },
    });

    if (!respuesta.ok) {
      return { ok: false, status: respuesta.status };
    }

    const buffer = await respuesta.arrayBuffer();
    const html = decodificarBytes(buffer);
    const texto = limpiarHtmlConCheerio(html);
    return { ok: true, texto, status: respuesta.status };
  } finally {
    ultimaDescargaHttpMs = Date.now();
  }
}

function tieneContenidoHora(hora: HoraLiturgica): boolean {
  return (
    hora.salmodia.length > 0 ||
    Boolean(hora.himno && (hora.himno.estrofas.length > 0 || hora.himno.titulo)) ||
    Boolean(hora.lecturaBreve && hora.lecturaBreve.texto.trim().length > 0) ||
    Boolean(hora.canticoEvangelico && hora.canticoEvangelico.estrofas.length > 0) ||
    hora.oracion.trim().length > 0 ||
    Boolean(hora.seccionesExtra && hora.seccionesExtra.length > 0)
  );
}

async function sincronizarMisaDiaria(
  db: Firestore,
  fecha: string,
  forceSync: boolean
): Promise<boolean> {
  const ref = db.collection('lecturas').doc(fecha);

  if (!forceSync) {
    const snap = await ref.get();
    if (snap.exists) {
      console.log(`[lecturas/${fecha}] Ya existe en Firestore (omitida).`);
      return true;
    }
  }

  const url = `https://www.eucaristiadiaria.cl/dia_cal.php?fecha=${fecha}`;
  console.log(`[lecturas/${fecha}] Descargando ${url}`);

  try {
    const res = await fetchTextoLimpio(url);
    if (!res.ok) {
      console.warn(`[lecturas/${fecha}] HTTP ${res.status} desde fuente.`);
      return false;
    }

    const misa = parseTextoMisaDiaria(res.texto, fecha, url);
    if (!misa.primeraLectura && !misa.evangelio) {
      console.warn(
        `[lecturas/${fecha}] Parseo sin primeraLectura ni evangelio (no se guardó).`
      );
      return false;
    }

    await ref.set(
      {
        ...misa,
        origen: 'firestore',
        actualizadoEn: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    console.log(
      `[lecturas/${fecha}] Guardada ("${misa.celebracion}").`
    );
    return true;
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.warn(`[lecturas/${fecha}] Error al sincronizar: ${msg}`);
    return false;
  }
}

async function descargarHoraGitHub(
  fecha: string,
  horaId: HoraId
): Promise<{ hora: HoraLiturgica; url: string } | { notFound: true; url: string } | { error: string; url: string }> {
  const [anio, mesNum, diaNum] = fecha.split('-').map(Number);
  const mes = MESES[mesNum - 1];
  const dia = String(diaNum).padStart(2, '0');
  const archivo = ARCHIVOS_HORA[horaId];

  let ultimaUrl = '';
  let solo404 = true;
  let ultimoError = '';

  for (const rama of RAMAS_GITHUB) {
    const url = `https://raw.githubusercontent.com/liturgiadelashoras/liturgiadelashoras.github.io/${rama}/sync/${anio}/${mes}/${dia}/${archivo}`;
    ultimaUrl = url;

    try {
      const res = await fetchTextoLimpio(url);
      if (res.ok) {
        const hora = parseTextoHora(res.texto, {
          fecha,
          horaId,
          fuente: url,
        });
        if (!tieneContenidoHora(hora)) {
          solo404 = false;
          ultimoError = 'Contenido parseado vacío';
          continue;
        }
        return { hora, url };
      }

      if (res.status !== 404) {
        solo404 = false;
        ultimoError = `HTTP ${res.status}`;
      }
    } catch (error) {
      solo404 = false;
      ultimoError = error instanceof Error ? error.message : String(error);
    }
  }

  if (solo404) {
    return { notFound: true, url: ultimaUrl };
  }
  return { error: ultimoError || 'No disponible', url: ultimaUrl };
}

async function sincronizarLiturgiaHoras(
  db: Firestore,
  fecha: string,
  forceSync: boolean,
  esDiaFuturo: boolean
): Promise<number> {
  const refDia = db.collection('liturgia_horas').doc(fecha);
  const horasDisponibles = new Set<HoraId>();
  let guardadasNuevas = 0;

  for (const meta of HORAS_META) {
    const horaId = meta.id;
    const refHora = refDia.collection('horas').doc(horaId);

    if (!forceSync) {
      const snap = await refHora.get();
      if (snap.exists) {
        horasDisponibles.add(horaId);
        console.log(`[liturgia_horas/${fecha}/${horaId}] Ya existe (omitida).`);
        continue;
      }
    }

    const resultado = await descargarHoraGitHub(fecha, horaId);
    if ('hora' in resultado) {
      await refHora.set(
        {
          ...resultado.hora,
          origen: 'firestore',
          actualizadoEn: FieldValue.serverTimestamp(),
        },
        { merge: true }
      );
      horasDisponibles.add(horaId);
      guardadasNuevas += 1;
      console.log(`[liturgia_horas/${fecha}/${horaId}] Guardada.`);
    } else if ('notFound' in resultado) {
      if (esDiaFuturo) {
        console.log(
          `[liturgia_horas/${fecha}/${horaId}] Día futuro aún no publicado (404, omitida sin error).`
        );
      } else {
        console.log(
          `[liturgia_horas/${fecha}/${horaId}] No publicada aún (404).`
        );
      }
    } else {
      console.warn(
        `[liturgia_horas/${fecha}/${horaId}] Error (${resultado.error}) en ${resultado.url}`
      );
    }
  }

  if (horasDisponibles.size > 0) {
    const ordenadas = HORAS_META.map((m) => m.id).filter((id) =>
      horasDisponibles.has(id)
    );
    await refDia.set(
      {
        fecha,
        horasDisponibles: ordenadas,
        actualizadoEn: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );
    console.log(
      `[liturgia_horas/${fecha}] Índice actualizado (${ordenadas.length}/7 horas).`
    );
  }

  return guardadasNuevas;
}

async function main(): Promise<void> {
  const forceSync =
    String(process.env.FORCE_SYNC ?? '').trim().toLowerCase() === 'true';
  const { hoyCL, fechasLecturas, fechasHoras } = obtenerVentanasASincronizar();

  console.log(
    `Iniciando sincronización (${ZONA_HORARIA_CL}) · force=${forceSync}\n` +
      `  lecturas (${fechasLecturas.length} día(s)): ${fechasLecturas[0]} → ${fechasLecturas[fechasLecturas.length - 1]}\n` +
      `  liturgia_horas (${fechasHoras.length} día(s)): ${fechasHoras[0]} → ${fechasHoras[fechasHoras.length - 1]}`
  );

  const db = inicializarFirestore();

  console.log('\n=== Ventana Lecturas del Día ===');
  for (const fecha of fechasLecturas) {
    await sincronizarMisaDiaria(db, fecha, forceSync);
  }

  console.log('\n=== Ventana Liturgia de las Horas ===');
  for (const fecha of fechasHoras) {
    const esDiaFuturo = fecha > hoyCL;
    await sincronizarLiturgiaHoras(db, fecha, forceSync, esDiaFuturo);
  }

  console.log('\nSincronización finalizada.');
}

main().catch((error) => {
  const msg = error instanceof Error ? error.message : String(error);
  console.error(`Error fatal en sincronización: ${msg}`);
  process.exitCode = 1;
});
