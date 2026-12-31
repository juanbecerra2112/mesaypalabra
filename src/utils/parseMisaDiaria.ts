import {
  buildFuenteEucaristiaDiaria,
  type AclamacionMisa,
  type AntifonaMisa,
  type LecturaMisa,
  type MisaDiaria,
  type SalmoMisa,
} from '../types/misaDiaria';

export interface ResumenParseoMisa {
  celebracion: string;
  rango?: string;
  colorLiturgico?: string;
  tieneMartirologio: boolean;
  tieneAntifonaEntrada: boolean;
  seDiceGloria: boolean;
  tieneColecta: boolean;
  cantidadLecturas: number;
  tieneSalmo: boolean;
  tieneAclamacion: boolean;
  tieneEvangelio: boolean;
  seDiceCredo: boolean;
  tieneOfrendas: boolean;
  tienePrefacio: boolean;
  tieneAntifonaComunion: boolean;
  tieneDespuesComunion: boolean;
}

const ENTIDADES_HTML: Record<string, string> = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  aacute: 'á',
  eacute: 'é',
  iacute: 'í',
  oacute: 'ó',
  uacute: 'ú',
  Aacute: 'Á',
  Eacute: 'É',
  Iacute: 'Í',
  Oacute: 'Ó',
  Uacute: 'Ú',
  ntilde: 'ñ',
  Ntilde: 'Ñ',
  uuml: 'ü',
  Uuml: 'Ü',
  iquest: '¿',
  iexcl: '¡',
  laquo: '«',
  raquo: '»',
  ldquo: '“',
  rdquo: '”',
  lsquo: '‘',
  rsquo: '’',
  mdash: '—',
  ndash: '–',
  hellip: '…',
  ordm: 'º',
  ordf: 'ª',
};

function normalizarClave(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function limpiarEspacios(linea: string): string {
  return linea.replace(/\u00A0/g, ' ').replace(/[ \t]+/g, ' ').trim();
}

function decodificarEntidades(texto: string): string {
  return texto
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&([a-zA-Z]+);/g, (original, name: string) =>
      name in ENTIDADES_HTML ? ENTIDADES_HTML[name] : original
    );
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
  'HR',
]);

function esLineaIgnorable(linea: string): boolean {
  const norm = normalizarClave(linea);
  if (!norm) return false;
  return (
    /^\(?\s*ver ordinario de la misa\s*\)?\.?$/.test(norm) ||
    /^ordinario de la misa$/.test(norm) ||
    /^volver arriba$/.test(norm) ||
    /^imprimir$/.test(norm)
  );
}

/**
 * Convierte HTML de `dia_cal.php` (o texto plano) en texto estructurado
 * preservando saltos de párrafo, sin ejecutar scripts ni inyectar HTML.
 */
export function limpiarHtmlMisa(rawInput: string): string {
  const tieneEtiquetas = /<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s+[^>]*)?\/?>/.test(rawInput);

  if (tieneEtiquetas && typeof DOMParser !== 'undefined') {
    const parser = new DOMParser();
    const doc = parser.parseFromString(rawInput, 'text/html');

    doc
      .querySelectorAll('script, style, nav, header, footer, noscript, iframe, svg, form, menu')
      .forEach((nodo) => nodo.remove());

    const fragmentos: string[] = [];

    const recorrer = (nodo: Node) => {
      if (nodo.nodeType === Node.TEXT_NODE) {
        const val = (nodo.textContent ?? '').replace(/\u00A0/g, ' ');
        if (val) fragmentos.push(val);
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
      if (esBloque && fragmentos.length > 0 && !fragmentos[fragmentos.length - 1].endsWith('\n')) {
        fragmentos.push('\n');
      }

      for (const hijo of Array.from(el.childNodes)) {
        recorrer(hijo);
      }

      if (esBloque) {
        fragmentos.push(tag === 'P' || tag === 'DIV' || /^H[1-6]$/.test(tag) ? '\n\n' : '\n');
      }
    };

    if (doc.body) recorrer(doc.body);

    return fragmentos
      .join('')
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map(limpiarEspacios)
      .filter((l) => !esLineaIgnorable(l))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  let texto = rawInput.replace(/\r\n?/g, '\n');
  if (tieneEtiquetas) {
    texto = texto
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi, '')
      .replace(/<header\b[^>]*>[\s\S]*?<\/header>/gi, '')
      .replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:p|div|li|tr|h[1-6]|blockquote|section|article)>/gi, '\n\n')
      .replace(/<[^>]+>/g, '');
    texto = decodificarEntidades(texto);
  } else if (/&(?:[a-zA-Z]+|#\d+|#x[0-9a-fA-F]+);/.test(texto)) {
    texto = decodificarEntidades(texto);
  }

  return texto
    .split('\n')
    .map(limpiarEspacios)
    .filter((l) => !esLineaIgnorable(l))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function esInicioLectura(linea: string): boolean {
  const norm = normalizarClave(linea);
  return (
    norm.startsWith('lectura del ') ||
    norm.startsWith('lectura de la ') ||
    norm.startsWith('lectura de los ') ||
    norm.startsWith('comienzo de ')
  );
}

function esInicioEvangelio(linea: string): boolean {
  const limpia = linea.replace(/^[+✝✠•\-]\s*/, '');
  const norm = normalizarClave(limpia);
  return (
    norm.startsWith('evangelio de nuestro senor jesucristo segun') ||
    norm.startsWith('lectura del santo evangelio segun') ||
    norm.startsWith('comienzo del santo evangelio segun') ||
    norm.startsWith('conclusion del santo evangelio segun') ||
    /^evangelio segun san\b/.test(norm)
  );
}

function esEncabezadoRangoOColor(linea: string): {
  rango?: string;
  colorLiturgico?: string;
} {
  const norm = normalizarClave(linea);
  const rangoMatch =
    /\b(solemnidad|fiesta|memoria obligatoria|memoria libre|memoria|feria)\b/.exec(norm);
  const colorMatch = /\b(blanco|verde|morado|rojo|rosado|rosa)\b/.exec(norm);

  const mapaRango: Record<string, string> = {
    solemnidad: 'Solemnidad',
    fiesta: 'Fiesta',
    'memoria obligatoria': 'Memoria obligatoria',
    'memoria libre': 'Memoria libre',
    memoria: 'Memoria libre',
    feria: 'Feria',
  };

  const mapaColor: Record<string, string> = {
    blanco: 'Blanco',
    verde: 'Verde',
    morado: 'Morado',
    rojo: 'Rojo',
    rosado: 'Rosado',
    rosa: 'Rosado',
  };

  return {
    ...(rangoMatch ? { rango: mapaRango[rangoMatch[1]] } : {}),
    ...(colorMatch ? { colorLiturgico: mapaColor[colorMatch[1]] } : {}),
  };
}

function separarCitaAlFinal(linea: string): { texto: string; cita?: string } {
  // Ej.: "Antífona de comunión Heb 13, 8" o "Antífona de comunión (cf. Lc 2, 19)"
  const paren = /^(.*?)\s*\(([^)]*\d+[^)]*)\)\s*$/.exec(linea);
  if (paren && paren[1].trim()) {
    return {
      texto: limpiarEspacios(paren[1]),
      cita: limpiarEspacios(paren[2]),
    };
  }
  const citaFinal = /^(.*?)\s+((?:cf\.\s*)?(?:[1-3]\s*)?[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{0,5}\.?\s+\d+[\d\s,\-–.;:a-z]*)$/i.exec(
    linea
  );
  if (citaFinal && citaFinal[1].trim().length > 0) {
    return {
      texto: limpiarEspacios(citaFinal[1]),
      cita: limpiarEspacios(citaFinal[2]),
    };
  }
  return { texto: limpiarEspacios(linea) };
}

function unirParrafos(lineas: string[]): string {
  const parrafos: string[] = [];
  let actual: string[] = [];
  for (const raw of lineas) {
    const l = limpiarEspacios(raw);
    if (!l) {
      if (actual.length > 0) {
        parrafos.push(actual.join(' '));
        actual = [];
      }
      continue;
    }
    actual.push(l);
  }
  if (actual.length > 0) parrafos.push(actual.join(' '));
  return parrafos.join('\n\n');
}

function parsearAntifona(lineas: string[], citaCabecera?: string): AntifonaMisa | undefined {
  const noVacias = lineas.map(limpiarEspacios).filter(Boolean);
  if (noVacias.length === 0) return undefined;

  let cita = citaCabecera;
  let inicio = 0;

  if (!cita && noVacias.length >= 2 && noVacias[0].length <= 45 && /\d+/.test(noVacias[0])) {
    cita = noVacias[0];
    inicio = 1;
  }

  const texto = unirParrafos(lineas.slice(inicio));
  if (!texto) return undefined;
  return { ...(cita ? { cita } : {}), texto };
}

function parsearSalmo(lineas: string[], citaCabecera?: string): SalmoMisa | undefined {
  const noVacias = lineas.map(limpiarEspacios).filter(Boolean);
  if (noVacias.length === 0) return undefined;

  let cita = citaCabecera ?? '';
  let respuesta = '';
  const cuerpo: string[] = [];
  let empezoEstrofas = false;

  for (const l of lineas) {
    const limpia = limpiarEspacios(l);
    if (!limpia) {
      if (empezoEstrofas) cuerpo.push('');
      continue;
    }

    if (!cita && !empezoEstrofas && limpia.length <= 55 && /\d+/.test(limpia) && !/^[R℟][/.]?\.?\s/.test(limpia)) {
      cita = limpia;
      continue;
    }

    const matchR = /^(?:[R℟][/.]?\.?)\s*(.+)$/.exec(limpia);
    if (matchR && !respuesta) {
      respuesta = limpiarEspacios(matchR[1]);
      empezoEstrofas = true;
      continue;
    }

    if (matchR && respuesta) {
      // Omitir repeticiones exactas de la misma respuesta si se intercalan entre estrofas
      if (normalizarClave(matchR[1]) === normalizarClave(respuesta)) {
        cuerpo.push('');
        continue;
      }
    }

    empezoEstrofas = true;
    cuerpo.push(limpia);
  }

  const estrofas: string[][] = [];
  let actual: string[] = [];
  for (const l of cuerpo) {
    if (!l) {
      if (actual.length > 0) {
        estrofas.push(actual);
        actual = [];
      }
      continue;
    }
    actual.push(l);
  }
  if (actual.length > 0) estrofas.push(actual);

  return {
    cita,
    respuesta,
    estrofas: estrofas.map((e) => e.join('\n')).filter(Boolean),
  };
}

function esReferenciaCorta(linea: string): boolean {
  const l = limpiarEspacios(linea);
  if (!l || l.length > 55) return false;
  return /\d+/.test(l) && /^(?:cf\.\s*)?(?:[1-3]\s*)?[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{0,8}\.?\s+\d+/i.test(l);
}

function parsearLecturasYCierre(
  lineas: string[],
  etiquetaCierre: 'Palabra de Dios.' | 'Palabra del Señor.'
): { lectura: LecturaMisa } | null {
  const noVacias = lineas.map(limpiarEspacios).filter(Boolean);
  if (noVacias.length === 0) return null;

  let cita = '';
  let conclusion: string | undefined;
  const textoLineas: string[] = [];

  for (let i = 0; i < lineas.length; i += 1) {
    const l = limpiarEspacios(lineas[i]);
    if (!l) {
      if (textoLineas.length > 0) textoLineas.push('');
      continue;
    }
    const norm = normalizarClave(l);
    if (
      norm === normalizarClave(etiquetaCierre) ||
      norm === 'palabra de dios' ||
      norm === 'palabra del senor'
    ) {
      conclusion = l.endsWith('.') ? l : `${l}.`;
      continue;
    }
    if (!cita && textoLineas.length === 0 && esReferenciaCorta(l)) {
      cita = l;
      continue;
    }
    textoLineas.push(l);
  }

  return {
    lectura: {
      cita,
      texto: unirParrafos(textoLineas),
      ...(conclusion ? { conclusion } : {}),
    },
  };
}

/**
 * Parsea el HTML completo o texto plano de `eucaristiadiaria.cl/dia_cal.php`
 * hacia la estructura tipada `MisaDiaria`, conservando el texto litúrgico original.
 */
export function parseTextoMisaDiaria(
  rawInput: string,
  fecha: string,
  fuente?: string
): MisaDiaria {
  const textoLimpio = limpiarHtmlMisa(rawInput);
  const lineas = textoLimpio.split('\n');

  let encabezadoFecha: string | undefined;
  let tiempoLiturgico: string | undefined;
  let celebracion = '';
  let rango: string | undefined;
  let colorLiturgico: string | undefined;
  let martirologio: string | undefined;
  let antifonaEntrada: AntifonaMisa | undefined;
  let seDiceGloria = false;
  let oracionColecta: string | undefined;
  let primeraLectura: LecturaMisa | undefined;
  let salmo: SalmoMisa | undefined;
  let segundaLectura: LecturaMisa | undefined;
  let aclamacionEvangelio: AclamacionMisa | undefined;
  let evangelio: LecturaMisa | undefined;
  let seDiceCredo = false;
  let oracionOfrendas: string | undefined;
  let prefacio: string | undefined;
  let notaPlegariaEucaristica: string | undefined;
  let antifonaComunion: AntifonaMisa | undefined;
  let oracionDespuesComunion: string | undefined;

  type Modo =
    | 'pre'
    | 'cabecera'
    | 'martirologio'
    | 'antifonaEntrada'
    | 'colecta'
    | 'palabra'
    | 'salmo'
    | 'aclamacion'
    | 'evangelioBloque'
    | 'ofrendas'
    | 'eucaristica'
    | 'antifonaComunion'
    | 'despuesComunion';

  let modo: Modo = 'pre';
  let buffer: string[] = [];
  let citaBuffer: string | undefined;
  let vioPrimeraLectura = false;
  let tituloPendienteLectura: string | undefined;
  let lecturaActiva: 'primera' | 'segunda' | 'evangelio' | null = null;
  let lecturaLineas: string[] = [];
  let lecturaCita = '';
  let vioRangoCabecera = false;

  const cerrarLecturaActiva = (conclusionExplicita?: string) => {
    if (!lecturaActiva) return;
    const cierre =
      conclusionExplicita ??
      (lecturaActiva === 'evangelio' ? 'Palabra del Señor.' : 'Palabra de Dios.');
    const cuerpoTexto = unirParrafos(lecturaLineas);
    const obj: LecturaMisa = {
      ...(tituloPendienteLectura ? { titulo: tituloPendienteLectura } : {}),
      cita: lecturaCita,
      texto: cuerpoTexto,
      conclusion: cierre,
    };

    if (lecturaActiva === 'primera') {
      primeraLectura = obj;
      vioPrimeraLectura = true;
    } else if (lecturaActiva === 'segunda') {
      segundaLectura = obj;
    } else if (lecturaActiva === 'evangelio') {
      evangelio = obj;
    }

    lecturaActiva = null;
    lecturaLineas = [];
    lecturaCita = '';
    tituloPendienteLectura = undefined;
  };

  const vaciarBuffer = () => {
    if (buffer.every((l) => !limpiarEspacios(l))) {
      buffer = [];
      citaBuffer = undefined;
      return;
    }

    if (modo === 'cabecera') {
      const noVacias = buffer.map(limpiarEspacios).filter(Boolean);
      for (const l of noVacias) {
        const norm = normalizarClave(l);
        if (!encabezadoFecha && /^(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/.test(norm)) {
          encabezadoFecha = l;
          continue;
        }
        if (!tiempoLiturgico && /^tiempo\b/.test(norm)) {
          tiempoLiturgico = l;
          continue;
        }
        const metaRC = esEncabezadoRangoOColor(l);
        if (metaRC.rango || metaRC.colorLiturgico) {
          if (metaRC.rango && !rango) rango = metaRC.rango;
          if (metaRC.colorLiturgico && !colorLiturgico) colorLiturgico = metaRC.colorLiturgico;
          vioRangoCabecera = true;
          // Si la línea no era únicamente rango/color, usarla también como celebración
          const pareceSoloMeta = l.length <= 45;
          if (pareceSoloMeta) continue;
        }
        if (!celebracion) {
          celebracion = l;
        } else if (!vioRangoCabecera && !rango && l.length <= 50) {
          celebracion = `${celebracion} — ${l}`;
        }
      }
    } else if (modo === 'martirologio') {
      martirologio = unirParrafos(buffer);
    } else if (modo === 'antifonaEntrada') {
      antifonaEntrada = parsearAntifona(buffer, citaBuffer);
    } else if (modo === 'colecta') {
      oracionColecta = unirParrafos(buffer);
    } else if (modo === 'salmo') {
      salmo = parsearSalmo(buffer, citaBuffer);
    } else if (modo === 'aclamacion') {
      const texto = unirParrafos(buffer);
      if (texto) {
        aclamacionEvangelio = {
          ...(citaBuffer ? { cita: citaBuffer } : {}),
          texto,
        };
      }
    } else if (modo === 'ofrendas') {
      oracionOfrendas = unirParrafos(buffer);
    } else if (modo === 'antifonaComunion') {
      antifonaComunion = parsearAntifona(buffer, citaBuffer);
    } else if (modo === 'despuesComunion') {
      oracionDespuesComunion = unirParrafos(buffer);
    } else if (modo === 'evangelioBloque' && !evangelio) {
      // Respaldo si llegó bloque de Evangelio sin prefijo "+ Evangelio..."
      const parsed = parsearLecturasYCierre(buffer, 'Palabra del Señor.');
      if (parsed && parsed.lectura.texto) {
        evangelio = {
          ...(tituloPendienteLectura ? { titulo: tituloPendienteLectura } : {}),
          ...parsed.lectura,
        };
        tituloPendienteLectura = undefined;
      }
    }

    buffer = [];
    citaBuffer = undefined;
  };

  let ultimaLineaNoVaciaEnPalabra = '';

  for (let i = 0; i < lineas.length; i += 1) {
    const raw = lineas[i];
    const l = limpiarEspacios(raw);
    const norm = normalizarClave(l);

    if (!l) {
      if (lecturaActiva) {
        lecturaLineas.push('');
      } else {
        buffer.push('');
      }
      continue;
    }

    // Encabezados estructurales globales (prioridad máxima)
    if (/^ritos iniciales\b/.test(norm)) {
      cerrarLecturaActiva();
      vaciarBuffer();
      modo = 'cabecera';
      continue;
    }

    if (/^del martirologio romano\b/.test(norm)) {
      cerrarLecturaActiva();
      vaciarBuffer();
      modo = 'martirologio';
      continue;
    }

    if (/^antifona de entrada\b/.test(norm)) {
      cerrarLecturaActiva();
      vaciarBuffer();
      const resto = l.replace(/^ant[ií]fona de entrada\s*[:.\-–—]?\s*/i, '').trim();
      if (resto) {
        const sep = separarCitaAlFinal(resto);
        citaBuffer = sep.cita ?? (/\d+/.test(resto) && resto.length <= 40 ? resto : undefined);
        if (!citaBuffer && sep.texto) buffer.push(sep.texto);
      }
      modo = 'antifonaEntrada';
      continue;
    }

    if (/^(?:se dice\s+)?gloria\.?$/.test(norm) || /^se dice gloria\b/.test(norm)) {
      seDiceGloria = true;
      continue;
    }

    if (/^oracion colecta\b/.test(norm)) {
      cerrarLecturaActiva();
      vaciarBuffer();
      modo = 'colecta';
      continue;
    }

    if (/^liturgia de la palabra\b/.test(norm)) {
      cerrarLecturaActiva();
      vaciarBuffer();
      modo = 'palabra';
      ultimaLineaNoVaciaEnPalabra = '';
      continue;
    }

    if (/^salmo responsorial\b/.test(norm)) {
      if (lecturaActiva) cerrarLecturaActiva();
      vaciarBuffer();
      const resto = l.replace(/^salmo responsorial\s*[:.\-–—]?\s*/i, '').trim();
      citaBuffer = resto || undefined;
      modo = 'salmo';
      ultimaLineaNoVaciaEnPalabra = '';
      continue;
    }

    if (/^aclamacion al evangelio\b/.test(norm) || /^aclamacion antes del evangelio\b/.test(norm)) {
      if (lecturaActiva) cerrarLecturaActiva();
      vaciarBuffer();
      const resto = l
        .replace(/^aclamaci[oó]n (?:al|antes del) evangelio\s*[:.\-–—]?\s*/i, '')
        .trim();
      citaBuffer = resto || undefined;
      modo = 'aclamacion';
      ultimaLineaNoVaciaEnPalabra = '';
      continue;
    }

    // Doble encabezado "EVANGELIO": el primero suele preceder a Aclamación; el segundo precede al texto
    if (/^evangelio\s*:?$/.test(norm)) {
      if (lecturaActiva) cerrarLecturaActiva();
      vaciarBuffer();
      modo = 'evangelioBloque';
      tituloPendienteLectura = undefined;
      ultimaLineaNoVaciaEnPalabra = '';
      continue;
    }

    if (/^liturgia eucaristica\b/.test(norm)) {
      if (lecturaActiva) cerrarLecturaActiva();
      vaciarBuffer();
      modo = 'eucaristica';
      continue;
    }

    if (/^oracion sobre las ofrendas\b/.test(norm)) {
      if (lecturaActiva) cerrarLecturaActiva();
      vaciarBuffer();
      modo = 'ofrendas';
      continue;
    }

    if (/^antifona de comunion\b/.test(norm)) {
      if (lecturaActiva) cerrarLecturaActiva();
      vaciarBuffer();
      const resto = l.replace(/^ant[ií]fona de comuni[oó]n\s*[:.\-–—]?\s*/i, '').trim();
      if (resto) {
        citaBuffer = /\d+/.test(resto) && resto.length <= 45 ? resto : undefined;
        if (!citaBuffer) buffer.push(resto);
      }
      modo = 'antifonaComunion';
      continue;
    }

    if (/^oracion despues de la comunion\b/.test(norm)) {
      if (lecturaActiva) cerrarLecturaActiva();
      vaciarBuffer();
      modo = 'despuesComunion';
      continue;
    }

    // Rúbricas y líneas especiales de la Liturgia de la Palabra / Eucarística
    if (!lecturaActiva && (/^(?:se dice\s+)?credo\.?$/.test(norm) || /^profesion de fe\b/.test(norm))) {
      seDiceCredo = true;
      continue;
    }

    if (norm.startsWith('prefacio')) {
      if (lecturaActiva) cerrarLecturaActiva();
      vaciarBuffer();
      prefacio = l;
      modo = 'eucaristica';
      continue;
    }

    if (norm.startsWith('en las plegarias eucaristicas')) {
      if (lecturaActiva) cerrarLecturaActiva();
      vaciarBuffer();
      notaPlegariaEucaristica = l;
      modo = 'eucaristica';
      continue;
    }

    // Dentro de una lectura activa (1.ª, 2.ª o Evangelio)
    if (lecturaActiva) {
      if (norm === 'palabra de dios' || norm === 'palabra de dios.') {
        cerrarLecturaActiva('Palabra de Dios.');
        modo = 'palabra';
        ultimaLineaNoVaciaEnPalabra = '';
        continue;
      }
      if (norm === 'palabra del senor' || norm === 'palabra del senor.') {
        cerrarLecturaActiva('Palabra del Señor.');
        modo = 'palabra';
        ultimaLineaNoVaciaEnPalabra = '';
        continue;
      }
      if (
        !lecturaCita &&
        lecturaLineas.every((x) => !limpiarEspacios(x)) &&
        esReferenciaCorta(l)
      ) {
        lecturaCita = l;
        continue;
      }
      lecturaLineas.push(l);
      continue;
    }

    // Inicio de 1.ª o 2.ª lectura
    if (
      (modo === 'palabra' || modo === 'salmo' || modo === 'pre' || modo === 'cabecera') &&
      esInicioLectura(l)
    ) {
      if (modo === 'salmo') {
        // Quitar líneas vacías al final del buffer del salmo y verificar si la última
        // línea (tras una línea en blanco) es en realidad el título temático de la 2.ª lectura.
        let endIdx = buffer.length - 1;
        while (endIdx >= 0 && !limpiarEspacios(buffer[endIdx])) {
          endIdx -= 1;
        }
        if (endIdx >= 0) {
          const candidata = limpiarEspacios(buffer[endIdx]);
          const lineaAnterior = endIdx > 0 ? limpiarEspacios(buffer[endIdx - 1]) : '';
          if (
            candidata &&
            !lineaAnterior &&
            !/^[R℟][/.]?\.?\s/.test(candidata) &&
            !/^(primera|segunda)\s+lectura\b/i.test(normalizarClave(candidata))
          ) {
            ultimaLineaNoVaciaEnPalabra = candidata;
            buffer = buffer.slice(0, endIdx);
          }
        }
      }
      vaciarBuffer();
      const tituloPrevio =
        ultimaLineaNoVaciaEnPalabra &&
        !esReferenciaCorta(ultimaLineaNoVaciaEnPalabra) &&
        !/^(primera|segunda)\s+lectura\b/i.test(normalizarClave(ultimaLineaNoVaciaEnPalabra))
          ? ultimaLineaNoVaciaEnPalabra
          : undefined;
      tituloPendienteLectura = tituloPrevio;
      lecturaActiva = vioPrimeraLectura ? 'segunda' : 'primera';
      lecturaLineas = [l];
      // Revisar si la línea previa era en realidad una cita bíblica suelta
      if (!tituloPrevio && esReferenciaCorta(ultimaLineaNoVaciaEnPalabra)) {
        lecturaCita = ultimaLineaNoVaciaEnPalabra;
      } else {
        lecturaCita = '';
      }
      continue;
    }

    // Inicio explícito del Evangelio (ej. "+ Evangelio de nuestro Señor Jesucristo según...")
    if (esInicioEvangelio(l)) {
      vaciarBuffer();
      tituloPendienteLectura =
        ultimaLineaNoVaciaEnPalabra && !esReferenciaCorta(ultimaLineaNoVaciaEnPalabra)
          ? ultimaLineaNoVaciaEnPalabra
          : tituloPendienteLectura;
      lecturaActiva = 'evangelio';
      lecturaLineas = [l];
      lecturaCita = esReferenciaCorta(ultimaLineaNoVaciaEnPalabra)
        ? ultimaLineaNoVaciaEnPalabra
        : '';
      continue;
    }

    // Etiquetas "PRIMERA LECTURA", "SEGUNDA LECTURA" opcionales
    if (/^(primera|segunda)\s+lectura\b/.test(norm)) {
      vaciarBuffer();
      const resto = l.replace(/^(primera|segunda)\s+lectura\s*[:.\-–—]?\s*/i, '').trim();
      ultimaLineaNoVaciaEnPalabra = resto || '';
      modo = 'palabra';
      continue;
    }

    // Acumular líneas según el modo actual
    if (modo === 'palabra' || modo === 'evangelioBloque') {
      // Detectar si viene la cita antes del subtítulo o subtítulo antes de "+ Evangelio"
      if (modo === 'evangelioBloque') {
        if (!esReferenciaCorta(l) && !/^(aleluya|gloria y honor)/i.test(norm)) {
          ultimaLineaNoVaciaEnPalabra = l;
          buffer.push(l);
        } else {
          ultimaLineaNoVaciaEnPalabra = l;
          buffer.push(l);
        }
      } else {
        ultimaLineaNoVaciaEnPalabra = l;
      }
      continue;
    }

    if (modo === 'pre') {
      // Si el texto pegado no traía literalmente "RITOS INICIALES", capturar cabecera automáticamente
      if (!encabezadoFecha && /^(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/.test(norm)) {
        modo = 'cabecera';
        buffer.push(l);
        continue;
      }
      if (!tiempoLiturgico && /^tiempo\b/.test(norm)) {
        modo = 'cabecera';
        buffer.push(l);
        continue;
      }
    }

    buffer.push(l);
  }

  cerrarLecturaActiva();
  vaciarBuffer();

  // Limpiar cita de Evangelio/Lecturas si venían incrustadas en la primera línea
  if (evangelio && !evangelio.cita && aclamacionEvangelio?.cita) {
    // No copiar la cita de la aclamación al evangelio automáticamente; mantener exactitud
  }

  return {
    fecha,
    ...(encabezadoFecha ? { encabezadoFecha } : {}),
    ...(tiempoLiturgico ? { tiempoLiturgico } : {}),
    celebracion: celebracion || 'Celebración del día',
    ...(rango ? { rango } : {}),
    ...(colorLiturgico ? { colorLiturgico } : {}),
    ...(martirologio ? { martirologio } : {}),
    ...(antifonaEntrada ? { antifonaEntrada } : {}),
    seDiceGloria,
    ...(oracionColecta ? { oracionColecta } : {}),
    ...(primeraLectura ? { primeraLectura } : {}),
    ...(salmo ? { salmo } : {}),
    ...(segundaLectura ? { segundaLectura } : {}),
    ...(aclamacionEvangelio ? { aclamacionEvangelio } : {}),
    ...(evangelio ? { evangelio } : {}),
    seDiceCredo,
    ...(oracionOfrendas ? { oracionOfrendas } : {}),
    ...(prefacio ? { prefacio } : {}),
    ...(notaPlegariaEucaristica ? { notaPlegariaEucaristica } : {}),
    ...(antifonaComunion ? { antifonaComunion } : {}),
    ...(oracionDespuesComunion ? { oracionDespuesComunion } : {}),
    fuente: fuente?.trim() || buildFuenteEucaristiaDiaria(fecha),
  };
}

export function resumirParseoMisa(misa: MisaDiaria): ResumenParseoMisa {
  const cantidadLecturas = (misa.primeraLectura ? 1 : 0) + (misa.segundaLectura ? 1 : 0);
  return {
    celebracion: misa.celebracion,
    rango: misa.rango,
    colorLiturgico: misa.colorLiturgico,
    tieneMartirologio: Boolean(misa.martirologio),
    tieneAntifonaEntrada: Boolean(misa.antifonaEntrada),
    seDiceGloria: misa.seDiceGloria,
    tieneColecta: Boolean(misa.oracionColecta),
    cantidadLecturas,
    tieneSalmo: Boolean(misa.salmo),
    tieneAclamacion: Boolean(misa.aclamacionEvangelio),
    tieneEvangelio: Boolean(misa.evangelio),
    seDiceCredo: misa.seDiceCredo,
    tieneOfrendas: Boolean(misa.oracionOfrendas),
    tienePrefacio: Boolean(misa.prefacio),
    tieneAntifonaComunion: Boolean(misa.antifonaComunion),
    tieneDespuesComunion: Boolean(misa.oracionDespuesComunion),
  };
}
