/// <reference types="node" />
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BASE_URL =
  'https://raw.githubusercontent.com/danloi2/itercatholicum/main/src/shared/data/bibles/1823_torres_amat_es';

const DIR_BIBLIA = resolve('public/data/biblia');
const RUTA_INDEX = join(DIR_BIBLIA, 'index.json');
const ATRIBUCION_EDICION = 'Biblia de Félix Torres Amat (1823, dominio público)';

const PAUSA_REINTENTO_MS = 600;
const PAUSA_ENTRE_LIBROS_MS = 120;

interface EntradaIndex {
  id: string;
  orden: number;
  nombre: string;
  abreviatura: string;
  testamento: 'AT' | 'NT';
  grupo: string;
  cantidadCapitulos: number;
  alias?: string[];
  subtituloClasico?: string;
  esDeuterocanonico?: boolean;
  tieneAdicionesDeuterocanonicas?: boolean;
}

interface CapituloFuente {
  numerus: number;
  ctd_versus?: number;
  versus: Record<string, string>;
}

interface LibroFuente {
  id: string;
  acronymum_la?: string;
  acronymum_es?: string;
  nomen_la?: string;
  nomen_es?: string;
  versio?: string;
  licentia?: string;
  fons?: string;
  ctd_capitula?: number;
  ctd_versus?: number;
  capitula: CapituloFuente[];
}

interface LibroSalida {
  id: string;
  nombre: string;
  abreviatura: string;
  testamento: 'AT' | 'NT';
  edicion: string;
  capitulos: Record<string, Record<string, string>>;
}

/**
 * Mapeo explícito y determinista 1 a 1 entre los 73 archivos de
 * danloi2/itercatholicum (Torres Amat 1823) y los `id` reales de
 * `public/data/biblia/index.json`.
 */
const MAPA_ARCHIVOS_LIBROS: ReadonlyArray<readonly [archivo: string, libroId: string]> = [
  ['01-gen-ta-es.json', 'genesis'],
  ['02-ex-ta-es.json', 'exodo'],
  ['03-lev-ta-es.json', 'levitico'],
  ['04-num-ta-es.json', 'numeros'],
  ['05-dt-ta-es.json', 'deuteronomio'],
  ['06-jos-ta-es.json', 'josue'],
  ['07-jue-ta-es.json', 'jueces'],
  ['08-rut-ta-es.json', 'rut'],
  ['09-1sam-ta-es.json', '1-samuel'],
  ['10-2sam-ta-es.json', '2-samuel'],
  ['11-1re-ta-es.json', '1-reyes'],
  ['12-2re-ta-es.json', '2-reyes'],
  ['13-1cron-ta-es.json', '1-cronicas'],
  ['14-2cron-ta-es.json', '2-cronicas'],
  ['15-esd-ta-es.json', 'esdras'],
  ['16-neh-ta-es.json', 'nehemias'],
  ['17-tob-ta-es.json', 'tobias'],
  ['18-jdt-ta-es.json', 'judit'],
  ['19-est-ta-es.json', 'ester'],
  ['20-1mac-ta-es.json', '1-macabeos'],
  ['21-2mac-ta-es.json', '2-macabeos'],
  ['22-job-ta-es.json', 'job'],
  ['23-sal-ta-es.json', 'salmos'],
  ['24-prov-ta-es.json', 'proverbios'],
  ['25-ecl-ta-es.json', 'eclesiastes'],
  ['26-cant-ta-es.json', 'cantar'],
  ['27-sab-ta-es.json', 'sabiduria'],
  ['28-eclo-ta-es.json', 'eclesiastico'],
  ['29-is-ta-es.json', 'isaias'],
  ['30-jer-ta-es.json', 'jeremias'],
  ['31-lam-ta-es.json', 'lamentaciones'],
  ['32-bar-ta-es.json', 'baruc'],
  ['33-ez-ta-es.json', 'ezequiel'],
  ['34-dan-ta-es.json', 'daniel'],
  ['35-os-ta-es.json', 'oseas'],
  ['36-jl-ta-es.json', 'joel'],
  ['37-am-ta-es.json', 'amos'],
  ['38-abd-ta-es.json', 'abdias'],
  ['39-jon-ta-es.json', 'jonas'],
  ['40-miq-ta-es.json', 'miqueas'],
  ['41-nah-ta-es.json', 'nahum'],
  ['42-hab-ta-es.json', 'habacuc'],
  ['43-sof-ta-es.json', 'sofonias'],
  ['44-ag-ta-es.json', 'ageo'],
  ['45-zac-ta-es.json', 'zacarias'],
  ['46-mal-ta-es.json', 'malaquias'],
  ['47-mt-ta-es.json', 'mateo'],
  ['48-mc-ta-es.json', 'marcos'],
  ['49-lc-ta-es.json', 'lucas'],
  ['50-jn-ta-es.json', 'juan'],
  ['51-hch-ta-es.json', 'hechos'],
  ['52-rom-ta-es.json', 'romanos'],
  ['53-1cor-ta-es.json', '1-corintios'],
  ['54-2cor-ta-es.json', '2-corintios'],
  ['55-gal-ta-es.json', 'galatas'],
  ['56-ef-ta-es.json', 'efesios'],
  ['57-flp-ta-es.json', 'filipenses'],
  ['58-col-ta-es.json', 'colosenses'],
  ['59-1tes-ta-es.json', '1-tesalonicenses'],
  ['60-2tes-ta-es.json', '2-tesalonicenses'],
  ['61-1tim-ta-es.json', '1-timoteo'],
  ['62-2tim-ta-es.json', '2-timoteo'],
  ['63-tit-ta-es.json', 'tito'],
  ['64-flm-ta-es.json', 'filemon'],
  ['65-heb-ta-es.json', 'hebreos'],
  ['66-sant-ta-es.json', 'santiago'],
  ['67-1pe-ta-es.json', '1-pedro'],
  ['68-2pe-ta-es.json', '2-pedro'],
  ['69-1jn-ta-es.json', '1-juan'],
  ['70-2jn-ta-es.json', '2-juan'],
  ['71-3jn-ta-es.json', '3-juan'],
  ['72-jds-ta-es.json', 'judas'],
  ['73-ap-ta-es.json', 'apocalipsis'],
];

function esperar(ms: number): Promise<void> {
  return new Promise((resolvePromise) => {
    setTimeout(resolvePromise, ms);
  });
}

function limpiarTextoVersiculo(raw: string): string {
  return raw
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\?\./g, '?')
    .replace(/!\./g, '!')
    .trim();
}

async function descargarJsonConReintento(url: string): Promise<LibroFuente> {
  let ultimoError: unknown;

  for (let intento = 1; intento <= 2; intento += 1) {
    try {
      const respuesta = await fetch(url, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'User-Agent': 'MesaYPalabra-BibliaImport/1.0',
        },
      });

      if (!respuesta.ok) {
        throw new Error(`HTTP ${respuesta.status} ${respuesta.statusText}`);
      }

      const data = (await respuesta.json()) as LibroFuente;
      if (!data || !Array.isArray(data.capitula)) {
        throw new Error('Estructura JSON inválida (falta arreglo capitula).');
      }
      return data;
    } catch (error) {
      ultimoError = error;
      if (intento === 1) {
        await esperar(PAUSA_REINTENTO_MS);
      }
    }
  }

  const detalle = ultimoError instanceof Error ? ultimoError.message : String(ultimoError);
  throw new Error(`No se pudo descargar ${url}: ${detalle}`);
}

function validarMapeoContraIndice(indice: EntradaIndex[]): Map<string, EntradaIndex> {
  if (MAPA_ARCHIVOS_LIBROS.length !== 73) {
    throw new Error(
      `El mapeo debe tener exactamente 73 entradas (actual: ${MAPA_ARCHIVOS_LIBROS.length}).`
    );
  }

  const porId = new Map<string, EntradaIndex>();
  for (const entrada of indice) {
    if (porId.has(entrada.id)) {
      throw new Error(`ID duplicado en index.json: ${entrada.id}`);
    }
    porId.set(entrada.id, entrada);
  }

  const archivosVistos = new Set<string>();
  const idsVistos = new Set<string>();

  for (const [archivo, libroId] of MAPA_ARCHIVOS_LIBROS) {
    if (archivosVistos.has(archivo)) {
      throw new Error(`Archivo duplicado en mapeo: ${archivo}`);
    }
    archivosVistos.add(archivo);

    if (idsVistos.has(libroId)) {
      throw new Error(`ID de libro duplicado en mapeo: ${libroId}`);
    }
    idsVistos.add(libroId);

    if (!porId.has(libroId)) {
      throw new Error(`El id "${libroId}" (archivo ${archivo}) no existe en index.json.`);
    }
  }

  for (const entrada of indice) {
    if (!idsVistos.has(entrada.id)) {
      throw new Error(`Falta mapeo para el libro del índice: ${entrada.id}`);
    }
  }

  return porId;
}

async function main(): Promise<void> {
  if (!existsSync(RUTA_INDEX)) {
    throw new Error(`No se encontró ${RUTA_INDEX}`);
  }

  const indice = JSON.parse(readFileSync(RUTA_INDEX, 'utf8')) as EntradaIndex[];
  if (!Array.isArray(indice)) {
    throw new Error('public/data/biblia/index.json debe ser un arreglo de libros.');
  }

  const mapaIndice = validarMapeoContraIndice(indice);
  mkdirSync(DIR_BIBLIA, { recursive: true });

  let librosGuardados = 0;
  let totalCapitulos = 0;
  let totalVersiculos = 0;
  let totalAvisos = 0;
  let totalBytes = 0;
  let indexModificado = false;
  let hayErrorFatal = false;

  console.log('Iniciando importación de los 73 libros (Félix Torres Amat, 1823)...');

  for (let i = 0; i < MAPA_ARCHIVOS_LIBROS.length; i += 1) {
    const [archivo, libroId] = MAPA_ARCHIVOS_LIBROS[i];
    const meta = mapaIndice.get(libroId)!;
    const url = `${BASE_URL}/${archivo}`;

    try {
      const fuente = await descargarJsonConReintento(url);

      // Ordenar capítulos numéricamente por `numerus` ascendente
      const capitulosOrdenados = [...fuente.capitula].sort(
        (a, b) => Number(a.numerus) - Number(b.numerus)
      );

      if (capitulosOrdenados.length === 0) {
        console.error(`[ERROR] ${libroId} (${archivo}): no contiene capítulos.`);
        hayErrorFatal = true;
        continue;
      }

      const capitulosSalida: Record<string, Record<string, string>> = {};
      let versiculosLibro = 0;

      for (const cap of capitulosOrdenados) {
        const numCap = Number(cap.numerus);
        if (!Number.isFinite(numCap) || numCap < 1) {
          console.error(`[ERROR] ${libroId}: número de capítulo inválido (${cap.numerus}).`);
          hayErrorFatal = true;
          continue;
        }

        const clavesVersos = Object.keys(cap.versus ?? {}).sort(
          (a, b) => Number(a) - Number(b)
        );

        const mapaVersos: Record<string, string> = {};
        let ultimoNum = 0;

        for (const clave of clavesVersos) {
          const numVerso = Number(clave);
          const textoRaw = cap.versus[clave];
          if (!Number.isFinite(numVerso) || numVerso < 1) {
            console.warn(`[AVISO] ${libroId} ${numCap}: clave de versículo inválida "${clave}".`);
            totalAvisos += 1;
            continue;
          }

          if (numVerso > ultimoNum + 1) {
            console.warn(
              `[AVISO] ${libroId} ${numCap}: salto en numeración de versículos (${ultimoNum} → ${numVerso}).`
            );
            totalAvisos += 1;
          }
          ultimoNum = numVerso;

          const textoLimpio = limpiarTextoVersiculo(String(textoRaw ?? ''));
          if (!textoLimpio) {
            console.warn(`[AVISO] ${libroId} ${numCap},${numVerso}: texto vacío.`);
            totalAvisos += 1;
            continue;
          }

          mapaVersos[String(numVerso)] = textoLimpio;
          versiculosLibro += 1;
        }

        if (Object.keys(mapaVersos).length === 0) {
          console.error(`[ERROR] ${libroId} cap. ${numCap}: quedó vacío tras la limpieza.`);
          hayErrorFatal = true;
        }

        capitulosSalida[String(numCap)] = mapaVersos;
      }

      if (meta.cantidadCapitulos !== capitulosOrdenados.length) {
        console.log(
          `[INDEX] ${meta.id}: cantidadCapitulos ${meta.cantidadCapitulos} → ${capitulosOrdenados.length}`
        );
        meta.cantidadCapitulos = capitulosOrdenados.length;
        indexModificado = true;
      }

      const salida: LibroSalida = {
        id: meta.id,
        nombre: meta.nombre,
        abreviatura: meta.abreviatura,
        testamento: meta.testamento,
        edicion: ATRIBUCION_EDICION,
        capitulos: capitulosSalida,
      };

      const jsonCompacto = JSON.stringify(salida);
      const rutaSalida = join(DIR_BIBLIA, `${meta.id}.json`);
      writeFileSync(rutaSalida, jsonCompacto, 'utf8');

      const bytes = Buffer.byteLength(jsonCompacto, 'utf8');
      totalBytes += bytes;
      totalCapitulos += capitulosOrdenados.length;
      totalVersiculos += versiculosLibro;
      librosGuardados += 1;

      console.log(
        `[OK] (${librosGuardados}/73) ${meta.id}.json · ${capitulosOrdenados.length} cap. · ${versiculosLibro} vers.`
      );
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      console.error(`[ERROR] ${libroId} (${archivo}): ${msg}`);
      hayErrorFatal = true;
    }

    if (i < MAPA_ARCHIVOS_LIBROS.length - 1) {
      await esperar(PAUSA_ENTRE_LIBROS_MS);
    }
  }

  if (indexModificado) {
    writeFileSync(RUTA_INDEX, `${JSON.stringify(indice, null, 2)}\n`, 'utf8');
    console.log('[INDEX] public/data/biblia/index.json actualizado con conteos reales.');
  }

  const pesoMB = (totalBytes / (1024 * 1024)).toFixed(2);
  console.log(
    `\nResumen final:\n` +
      `  Libros guardados: ${librosGuardados}/73\n` +
      `  Capítulos totales: ${totalCapitulos}\n` +
      `  Versículos totales: ${totalVersiculos}\n` +
      `  Avisos: ${totalAvisos}\n` +
      `  Peso total: ${pesoMB} MB`
  );

  if (hayErrorFatal || librosGuardados !== 73) {
    process.exit(1);
  }
}

main().catch((error) => {
  const msg = error instanceof Error ? error.message : String(error);
  console.error(`[FATAL] ${msg}`);
  process.exit(1);
});
