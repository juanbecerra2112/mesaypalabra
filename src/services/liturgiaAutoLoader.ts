import {
  buildHoraUrls,
  guardarRamaFuncional,
} from '../config/liturgiaSource';
import type { HoraId, HoraLiturgica } from '../types/liturgiaHoras';
import {
  limpiarHtmlATextoPlano,
  parseTextoHora,
} from '../utils/parseLiturgiaHoras';

export type CodigoErrorCargaLiturgia = 'NOT_PUBLISHED' | 'NETWORK_OR_PARSE';

export class ErrorCargaLiturgia extends Error {
  public readonly code: CodigoErrorCargaLiturgia;
  public readonly url: string;
  public readonly status?: number;
  public readonly intentos: { url: string; status?: number; detalle: string }[];

  constructor(
    mensaje: string,
    url: string,
    status?: number,
    intentos: { url: string; status?: number; detalle: string }[] = [],
    code: CodigoErrorCargaLiturgia = status === 404 ? 'NOT_PUBLISHED' : 'NETWORK_OR_PARSE'
  ) {
    super(mensaje);
    this.name = 'ErrorCargaLiturgia';
    this.code = code;
    this.url = url;
    this.status = status;
    this.intentos = intentos;
  }
}

function normalizarNombreCharset(charset: string): string {
  const limpio = charset.trim().toLowerCase().replace(/^['"]|['"]$/g, '');
  if (
    limpio === 'latin1' ||
    limpio === 'latin-1' ||
    limpio === 'iso-8859-1' ||
    limpio === 'iso8859-1'
  ) {
    return 'windows-1252';
  }
  if (limpio === 'utf8') {
    return 'utf-8';
  }
  return limpio;
}

function detectarCharsetEnMeta(buffer: ArrayBuffer): string | null {
  const longitudCabecera = Math.min(buffer.byteLength, 4096);
  const bytesCabecera = new Uint8Array(buffer, 0, longitudCabecera);
  let cabecera = '';
  for (let i = 0; i < bytesCabecera.length; i += 1) {
    cabecera += String.fromCharCode(bytesCabecera[i]);
  }

  const metaCharset = /<meta[^>]+charset\s*=\s*["']?([a-zA-Z0-9._-]+)/i.exec(cabecera);
  if (metaCharset?.[1]) {
    return normalizarNombreCharset(metaCharset[1]);
  }

  const metaContentType =
    /<meta[^>]+content\s*=\s*["'][^"']*charset\s*=\s*([a-zA-Z0-9._-]+)/i.exec(cabecera);
  if (metaContentType?.[1]) {
    return normalizarNombreCharset(metaContentType[1]);
  }

  return null;
}

/**
 * Decodifica bytes HTML respetando `<meta charset=...>`, o intentando UTF-8
 * estricto con fallback a windows-1252 para preservar tildes, signos y eñes.
 */
export function decodificarHtmlBytes(buffer: ArrayBuffer): string {
  const charsetMeta = detectarCharsetEnMeta(buffer);

  if (charsetMeta) {
    try {
      const fatal = charsetMeta === 'utf-8';
      return new TextDecoder(charsetMeta, { fatal }).decode(buffer);
    } catch {
      // Continuar con fallback UTF-8 estricto -> windows-1252
    }
  }

  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder('windows-1252').decode(buffer);
  }
}

const ETIQUETAS_BLOQUE = new Set([
  'P',
  'DIV',
  'LI',
  'TR',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'BLOCKQUOTE',
  'SECTION',
  'ARTICLE',
  'HEADER',
  'FOOTER',
  'HR',
  'TABLE',
]);

function esLineaSelectorTamano(linea: string): boolean {
  const norm = linea
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  return /^tamano\s*:\s*a\s+a\s+a(?:\b|$)/.test(norm) || /^a\s+a\s+a$/.test(norm);
}

function esLineaNavegacionAbreviada(linea: string): boolean {
  const norm = linea
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
  const tokens = norm.split(/[\s|/·,.;\-–—]+/).filter(Boolean);
  if (tokens.length < 4 || tokens.length > 12) return false;
  const abrevs = new Set(['of', 'la', 'tr', 'sx', 'nn', 'vs', 'cm', 'hm', 'in']);
  const hits = tokens.filter((t) => abrevs.has(t)).length;
  return hits >= 4 && hits >= tokens.length - 1;
}

/**
 * Convierte HTML en texto limpio usando DOMParser en el navegador (sin insertar
 * HTML en el documento), eliminando `<script>`, `<style>`, `<nav>`, selector
 * "tamaño: A A A" y barra final "Of La Tr Sx Nn Vs Cm".
 */
export function htmlATextoLimpio(html: string): string {
  if (typeof DOMParser === 'undefined') {
    const limpio = limpiarHtmlATextoPlano(html);
    return limpio
      .split('\n')
      .filter((l) => !esLineaSelectorTamano(l) && !esLineaNavegacionAbreviada(l))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  doc
    .querySelectorAll('script, style, nav, noscript, template, svg, iframe')
    .forEach((nodo) => nodo.remove());

  // Eliminar nodos compactos que representen únicamente el selector "tamaño: A A A"
  // o enlaces de navegación abreviados "Of La Tr Sx Nn Vs Cm".
  doc.querySelectorAll('div, p, span, table, footer, header').forEach((el) => {
    const texto = (el.textContent ?? '').replace(/\s+/g, ' ').trim();
    if (!texto || texto.length > 60) return;
    if (esLineaSelectorTamano(texto) || esLineaNavegacionAbreviada(texto)) {
      el.remove();
    }
  });

  const fragmentos: string[] = [];

  const recorrer = (nodo: Node) => {
    if (nodo.nodeType === Node.TEXT_NODE) {
      const valor = (nodo.textContent ?? '').replace(/\u00A0/g, ' ');
      if (valor) fragmentos.push(valor);
      return;
    }

    if (nodo.nodeType !== Node.ELEMENT_NODE) return;

    const el = nodo as Element;
    const tag = el.tagName.toUpperCase();

    if (tag === 'BR') {
      fragmentos.push('\n');
      return;
    }

    const esBloque = ETIQUETAS_BLOQUE.has(tag);
    if (esBloque && fragmentos.length > 0) {
      const ultimo = fragmentos[fragmentos.length - 1];
      if (!ultimo.endsWith('\n')) {
        fragmentos.push('\n');
      }
    }

    for (const hijo of Array.from(el.childNodes)) {
      recorrer(hijo);
    }

    if (esBloque) {
      const salto =
        tag === 'P' || tag === 'DIV' || tag === 'LI' || /^H[1-4]$/.test(tag)
          ? '\n\n'
          : '\n';
      fragmentos.push(salto);
    }
  };

  if (doc.body) {
    recorrer(doc.body);
  }

  return fragmentos
    .join('')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((linea) => linea.replace(/[ \t]+/g, ' ').trim())
    .filter((linea) => !esLineaSelectorTamano(linea) && !esLineaNavegacionAbreviada(linea))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Descarga, decodifica, limpia y parsea una hora litúrgica recorriendo las
 * URLs candidatas (`main`/`master`, día con/sin cero inicial).
 * Recuerda la rama funcional en `localStorage` (`lh:workingBranch`).
 */
export async function fetchHoraDesdeGit(
  fecha: string,
  horaId: HoraId
): Promise<HoraLiturgica> {
  const urlsCandidatas = buildHoraUrls(fecha, horaId);
  const intentos: { url: string; status?: number; detalle: string }[] = [];

  for (const url of urlsCandidatas) {
    try {
      const respuesta = await fetch(url, {
        method: 'GET',
        cache: 'no-cache',
      });

      if (!respuesta.ok) {
        intentos.push({
          url,
          status: respuesta.status,
          detalle: `HTTP ${respuesta.status}`,
        });
        continue;
      }

      const buffer = await respuesta.arrayBuffer();
      const html = decodificarHtmlBytes(buffer);
      const textoLimpio = htmlATextoLimpio(html);

      if (!textoLimpio.trim()) {
        intentos.push({
          url,
          status: respuesta.status,
          detalle: 'Archivo vacío',
        });
        continue;
      }

      guardarRamaFuncional(url);

      const hora = parseTextoHora(textoLimpio, {
        fecha,
        horaId,
        fuente: url,
      });

      return {
        ...hora,
        origen: 'git',
      };
    } catch (error) {
      const detalle = error instanceof Error ? error.message : 'Fallo de red o CORS';
      intentos.push({ url, detalle });
    }
  }

  const principal = intentos[0] ?? {
    url: urlsCandidatas[0] ?? '',
    detalle: 'Sin intentos realizados',
  };
  const todosSon404 =
    intentos.length > 0 && intentos.every((item) => item.status === 404);

  if (todosSon404) {
    throw new ErrorCargaLiturgia(
      'Textos aún no disponibles para esta fecha en la fuente externa.',
      principal.url,
      404,
      intentos,
      'NOT_PUBLISHED'
    );
  }

  const codigoTexto = principal.status ? ` (HTTP ${principal.status})` : '';
  const mensaje = `No se pudo descargar la hora litúrgica desde el repositorio externo${codigoTexto}. Revisa la fecha o la conexión e inténtalo de nuevo.`;

  throw new ErrorCargaLiturgia(
    mensaje,
    principal.url,
    principal.status,
    intentos,
    'NETWORK_OR_PARSE'
  );
}
