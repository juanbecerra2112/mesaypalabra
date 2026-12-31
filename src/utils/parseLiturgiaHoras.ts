import {
  FUENTE_DEFECTO_CEE,
  MAPA_HORAS_META,
  type BloqueSalmodia,
  type CanticoEvangelicoHora,
  type HimnoHora,
  type HoraId,
  type HoraLiturgica,
  type InvitatorioHora,
  type LecturaBreveHora,
  type ParVR,
  type PrecesHora,
  type SeccionExtraHora,
} from '../types/liturgiaHoras';

export interface MetaParseoHora {
  fecha: string;
  horaId: HoraId;
  fuente?: string;
}

export interface ResumenParseoHora {
  seccionesDetectadas: string[];
  bloquesSalmodia: number;
  totalEstrofas: number;
  paresVR: number;
  intencionesPreces: number;
  tieneCanticoEvangelico: boolean;
  tieneInvitatorio: boolean;
  tieneHimno: boolean;
  tieneLecturaBreve: boolean;
  rubricasDetectadas: number;
}

type SeccionClave =
  | 'encabezado'
  | 'invocacion'
  | 'invitatorio'
  | 'himno'
  | 'salmodia'
  | 'lecturaBreve'
  | 'responsorio'
  | 'canticoEvangelico'
  | 'preces'
  | 'oracion'
  | 'conclusion'
  | 'extra';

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

function decodificarEntidadesHtml(texto: string): string {
  return texto
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&([a-zA-Z]+);/g, (original, name: string) => {
      return name in ENTIDADES_HTML ? ENTIDADES_HTML[name] : original;
    });
}

function normalizarEspaciosLinea(linea: string): string {
  return linea.replace(/\u00A0/g, ' ').replace(/[ \t]+/g, ' ').trim();
}

/**
 * Limpia etiquetas HTML de forma segura (sin ejecutar ni inyectar marcado) y
 * normaliza saltos de línea conservando las estrofas y palabras originales.
 */
export function limpiarHtmlATextoPlano(rawText: string): string {
  let texto = rawText.replace(/\r\n?/g, '\n');

  const tieneEtiquetas = /<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s+[^>]*)?\/?>/.test(texto);
  if (tieneEtiquetas) {
    texto = texto
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:p|div|li|tr|h[1-6]|blockquote|section|article|header|footer)>/gi, '\n\n')
      .replace(/<(?:p|div|li|tr|h[1-6]|blockquote|section|article|header|footer)\b[^>]*>/gi, '')
      .replace(/<[^>]+>/g, '');
    texto = decodificarEntidadesHtml(texto);
  } else if (/&(?:[a-zA-Z]+|#\d+|#x[0-9a-fA-F]+);/.test(texto)) {
    texto = decodificarEntidadesHtml(texto);
  }

  const lineas = texto
    .split('\n')
    .map(normalizarEspaciosLinea)
    .filter((l) => !/^tama[nñ]o\s*:\s*a\s+a\s+a(?:\b|$)/i.test(l));
  const resultado = lineas.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  return resultado;
}

function esLineaNavegacionFinal(linea: string): boolean {
  const norm = normalizarClave(linea);
  if (!norm) return false;
  const tokens = norm.split(/[\s|/·,.;\-–—]+/).filter(Boolean);
  if (tokens.length < 4 || tokens.length > 12) return false;
  const abreviaturas = new Set(['of', 'la', 'tr', 'sx', 'nn', 'vs', 'cm', 'hm', 'in']);
  const coincidencias = tokens.filter((t) => abreviaturas.has(t)).length;
  return coincidencias >= 4 && coincidencias >= tokens.length - 1;
}

const TITULOS_HORA_EN_MAYUSCULAS = new Set([
  'oficio',
  'oficio de lectura',
  'laudes',
  'tercia',
  'sexta',
  'nona',
  'visperas',
  'completas',
  'hora intermedia',
]);

function esEncabezadoExtraConocido(linea: string): boolean {
  const norm = normalizarClave(linea).replace(/[:.\-–—]+$/, '').trim();
  return (
    norm === 'examen de conciencia' ||
    norm === 'acto penitencial' ||
    norm === 'primera lectura' ||
    norm === 'segunda lectura' ||
    norm === 'lectura patristica' ||
    norm === 'lectura biblica' ||
    norm === 'te deum' ||
    norm === 'antifona final' ||
    norm === 'antifona mariana' ||
    norm === 'oracion conclusiva' ||
    norm === 'oracion final' ||
    norm === 'oracion de la noche' ||
    norm === 'bendicion'
  );
}

function esEncabezadoMayusculasGenerico(linea: string): boolean {
  const limpia = linea.trim().replace(/[:]+$/, '').trim();
  if (limpia.length < 4 || limpia.length > 72) return false;
  if (/[.!?…]$/.test(limpia) && limpia.length > 35) return false;

  const norm = normalizarClave(limpia);
  if (TITULOS_HORA_EN_MAYUSCULAS.has(norm)) return false;
  if (/^(?:ant|salmo|cantico|v|r|gloria|no se dice)\b/.test(norm)) return false;

  const letras = limpia.replace(/[^a-zA-ZÁÉÍÓÚÜÑáéíóúüñ]/g, '');
  if (letras.length < 4) return false;
  const mayusculas = limpia.replace(/[^A-ZÁÉÍÓÚÜÑ]/g, '');
  return mayusculas.length / letras.length >= 0.85 && !/\d{2,}/.test(limpia);
}

function detectarEncabezadoSeccion(
  linea: string
): { seccion: SeccionClave; restoInline: string; tituloOriginal?: string } | null {
  const limpia = linea.trim();
  if (!limpia || limpia.length > 85) return null;

  const norm = normalizarClave(limpia).replace(/^[*#_\-–—\s]+/, '');

  const coincidencia = (patron: RegExp, seccion: SeccionClave) => {
    const m = patron.exec(norm);
    if (!m) return null;
    const colonIdx = limpia.indexOf(':');
    const restoInline =
      colonIdx >= 0 ? normalizarEspaciosLinea(limpia.slice(colonIdx + 1)) : '';
    return { seccion, restoInline, tituloOriginal: limpia.replace(/:$/, '').trim() };
  };

  const conocida =
    coincidencia(/^invocacion inicial(?:\s*[:.\-–—].*)?$/, 'invocacion') ??
    coincidencia(/^invitatorio(?:\s*[:.\-–—].*)?$/, 'invitatorio') ??
    coincidencia(/^himno(?:\s*[:.\-–—].*)?$/, 'himno') ??
    coincidencia(/^salmodia(?:\s*[:.\-–—].*)?$/, 'salmodia') ??
    coincidencia(/^lectura breve(?:\s*[:.\-–—].*)?$/, 'lecturaBreve') ??
    coincidencia(/^responsorio(?: breve)?(?:\s*[:.\-–—].*)?$/, 'responsorio') ??
    coincidencia(/^cantico evangelico(?:\s*[:.\-–—].*)?$/, 'canticoEvangelico') ??
    coincidencia(/^preces(?:\s*[:.\-–—].*)?$/, 'preces') ??
    coincidencia(/^oracion(?:\s*[:.\-–—].*)?$/, 'oracion') ??
    coincidencia(/^conclusion(?:\s*[:.\-–—].*)?$/, 'conclusion');

  if (conocida) return conocida;

  if (esEncabezadoExtraConocido(limpia) || esEncabezadoMayusculasGenerico(limpia)) {
    const colonIdx = limpia.indexOf(':');
    const tituloOriginal =
      colonIdx >= 0 ? normalizarEspaciosLinea(limpia.slice(0, colonIdx)) : limpia;
    const restoInline =
      colonIdx >= 0 ? normalizarEspaciosLinea(limpia.slice(colonIdx + 1)) : '';
    return { seccion: 'extra', restoInline, tituloOriginal };
  }

  return null;
}

function esSubtituloParentesis(linea: string): boolean {
  const t = linea.trim();
  return t.length >= 4 && t.startsWith('(') && t.endsWith(')');
}

function esFraseNoGloria(linea: string): boolean {
  const norm = normalizarClave(linea);
  return /^no se dice gloria al padre\.?$/.test(norm) || /^se omite el gloria al padre\.?$/.test(norm);
}

function esInicioGloria(linea: string): boolean {
  const norm = normalizarClave(linea);
  return /^gloria al padre[\s,]+y?[\s,]*al hijo/.test(norm);
}

function esContinuacionGloria(linea: string): boolean {
  const norm = normalizarClave(linea);
  return (
    /^como era en el principio/.test(norm) ||
    /^por los siglos de los siglos/.test(norm) ||
    /^amen\.?$/.test(norm)
  );
}

function esRubricaConocida(linea: string): boolean {
  const norm = normalizarClave(linea);
  if (esSubtituloParentesis(linea)) return true;
  if (esFraseNoGloria(linea)) return true;
  return (
    norm.startsWith('se pueden anadir algunas intenciones libres') ||
    norm.startsWith('se pueden anadir intenciones libres') ||
    norm.startsWith('si se reza en comun') ||
    norm.startsWith('cuando se dice en privado') ||
    norm.startsWith('en ausencia de') ||
    norm.startsWith('el que preside') ||
    norm.startsWith('se dice esta oracion')
  );
}

function dividirEnEstrofas(lineas: string[]): string[][] {
  const estrofas: string[][] = [];
  let actual: string[] = [];

  for (const linea of lineas) {
    const limpia = normalizarEspaciosLinea(linea);
    if (!limpia) {
      if (actual.length > 0) {
        estrofas.push(actual);
        actual = [];
      }
      continue;
    }
    actual.push(limpia);
  }
  if (actual.length > 0) {
    estrofas.push(actual);
  }
  return estrofas;
}

function quitarGloriaDeLineas(lineas: string[]): {
  lineasLimpias: string[];
  incluirGloria: boolean;
  rubrica?: string;
} {
  let incluirGloria = false;
  let rubrica: string | undefined;
  const resultado: string[] = [];
  let omitiendoGloria = false;

  for (let i = 0; i < lineas.length; i += 1) {
    const limpia = normalizarEspaciosLinea(lineas[i]);
    if (!limpia) {
      if (!omitiendoGloria) resultado.push('');
      continue;
    }

    if (esFraseNoGloria(limpia)) {
      incluirGloria = false;
      rubrica = rubrica ? `${rubrica} ${limpia}` : limpia;
      omitiendoGloria = false;
      continue;
    }

    if (esInicioGloria(limpia)) {
      incluirGloria = true;
      omitiendoGloria = true;
      continue;
    }

    if (omitiendoGloria && esContinuacionGloria(limpia)) {
      continue;
    }

    omitiendoGloria = false;
    resultado.push(limpia);
  }

  return { lineasLimpias: resultado, incluirGloria, rubrica };
}

function parsearParesVR(lineas: string[]): ParVR[] {
  const pares: ParVR[] = [];

  for (const raw of lineas) {
    const linea = normalizarEspaciosLinea(raw);
    if (!linea) continue;

    // Si en una misma línea vienen V. ... R. ...
    const splitVR = /^(?:[V℣][./]?\.?\s*)(.+?)\s+(?:[R℟][./]?\.?\s*)(.+)$/.exec(linea);
    if (splitVR) {
      pares.push({ tipo: 'V', texto: normalizarEspaciosLinea(splitVR[1]) });
      pares.push({ tipo: 'R', texto: normalizarEspaciosLinea(splitVR[2]) });
      continue;
    }

    const matchV = /^(?:[V℣][/.]?\.?)\s+(.+)$/.exec(linea);
    if (matchV) {
      pares.push({ tipo: 'V', texto: normalizarEspaciosLinea(matchV[1]) });
      continue;
    }

    const matchR = /^(?:[R℟][/.]?\.?)\s+(.+)$/.exec(linea);
    if (matchR) {
      pares.push({ tipo: 'R', texto: normalizarEspaciosLinea(matchR[1]) });
      continue;
    }

    if (esRubricaConocida(linea)) {
      pares.push({ tipo: 'rubrica', texto: linea });
      continue;
    }

    if (pares.length > 0 && (pares[pares.length - 1].tipo === 'V' || pares[pares.length - 1].tipo === 'R')) {
      pares[pares.length - 1].texto = `${pares[pares.length - 1].texto} ${linea}`;
    } else {
      pares.push({ tipo: 'rubrica', texto: linea });
    }
  }

  return pares;
}

function extraerAntifonaPrefijo(linea: string): { numero?: number; texto: string } | null {
  const numerada = /^Ant\.?\s*(\d+)\s*[.:]\s*(.*)$/i.exec(linea);
  if (numerada) {
    return {
      numero: Number.parseInt(numerada[1], 10),
      texto: normalizarEspaciosLinea(numerada[2]),
    };
  }
  const simple = /^(?:Ant\.?|Ant[ií]fona)\s*[.:]?\s+(.*)$/i.exec(linea);
  if (simple && (/^Ant\b/i.test(linea) || /^Ant[ií]fona\b/i.test(linea))) {
    // Asegurar que no confunda palabras que comienzan con "Ant" como "Antes"
    if (/^Ant(?:\.|\s|:|\d)/i.test(linea) || /^Ant[ií]fona(?:\.|\s|:)/i.test(linea)) {
      return { texto: normalizarEspaciosLinea(simple[1]) };
    }
  }
  return null;
}

function esTituloSalmoOCantico(linea: string): boolean {
  const norm = normalizarClave(linea);
  return (
    /^(?:salmo|cantico|canto)\b/.test(norm) ||
    /^(?:dn|lc|ex|is|ap|ef|col|flp|dt|1\s*sm|2\s*sm|1\s*cr|jr|tb|si|sab)\s+\d+/i.test(norm)
  );
}

function extraerCitaSalmo(titulo: string, lineaSiguiente?: string): { titulo: string; cita?: string } {
  // Ej.: "Cántico: Dn 3, 57-88. 56" o "Cántico de Zacarías (Lc 1, 68-79)"
  const parenMatch = /^(.*?)\s*\(([^)]*\d+[^)]*)\)\s*$/.exec(titulo);
  if (parenMatch) {
    return {
      titulo: normalizarEspaciosLinea(parenMatch[1]),
      cita: normalizarEspaciosLinea(parenMatch[2]),
    };
  }

  const colonMatch = /^(C[áa]ntico[^:]*|Salmo[^:]*):\s*(.+)$/i.exec(titulo);
  if (colonMatch) {
    return {
      titulo: normalizarEspaciosLinea(colonMatch[1]),
      cita: normalizarEspaciosLinea(colonMatch[2]),
    };
  }

  const salmoNumMatch = /^(Salmo\s+\d+(?:,\s*[\d\-.,\s]+)?)$/i.exec(titulo);
  if (salmoNumMatch) {
    return {
      titulo: normalizarEspaciosLinea(titulo),
      cita: normalizarEspaciosLinea(titulo).replace(/^Salmo/i, 'Sal'),
    };
  }

  if (lineaSiguiente && /^(?:[1-3]\s*)?[A-ZÁÉÍÓÚÑ][a-záéíóúñ]{0,4}\.?\s+\d+[\s,\-–.;:\da-z]*$/.test(lineaSiguiente)) {
    return {
      titulo,
      cita: lineaSiguiente,
    };
  }

  return { titulo };
}

function parsearInvitatorio(lineas: string[]): InvitatorioHora | undefined {
  const noVacias = lineas.filter((l) => l.trim().length > 0);
  if (noVacias.length === 0) return undefined;

  let antifona = '';
  let titulo = 'Salmo invitatorio';
  const resto: string[] = [];
  let enCuerpo = false;

  for (const linea of lineas) {
    const limpia = normalizarEspaciosLinea(linea);
    if (!limpia) {
      if (enCuerpo) resto.push('');
      continue;
    }

    if (!enCuerpo) {
      const ant = extraerAntifonaPrefijo(limpia);
      if (ant) {
        antifona = ant.texto;
        continue;
      }
      if (esTituloSalmoOCantico(limpia) && titulo === 'Salmo invitatorio') {
        titulo = limpia;
        continue;
      }
      enCuerpo = true;
    }

    // Omitir antífona repetida idéntica al final si aparece con prefijo Ant.
    const antFinal = extraerAntifonaPrefijo(limpia);
    if (enCuerpo && antFinal) {
      if (!antifona) antifona = antFinal.texto;
      continue;
    }

    resto.push(limpia);
  }

  const { lineasLimpias, incluirGloria } = quitarGloriaDeLineas(resto);
  const estrofas = dividirEnEstrofas(lineasLimpias);

  return {
    antifona,
    titulo,
    estrofas,
    incluirGloria,
  };
}

function parsearHimno(lineas: string[], restoInline: string): HimnoHora | undefined {
  let titulo = restoInline ? normalizarEspaciosLinea(restoInline) : '';
  const cuerpo: string[] = [];
  let empezoCuerpo = Boolean(titulo);

  // Si no hubo título inline, verificar si la primera línea corta parece título
  if (!titulo) {
    let primerIdx = -1;
    for (let i = 0; i < lineas.length; i += 1) {
      if (lineas[i].trim()) {
        primerIdx = i;
        break;
      }
    }
    if (primerIdx >= 0) {
      const primera = normalizarEspaciosLinea(lineas[primerIdx]);
      const siguiente = primerIdx + 1 < lineas.length ? lineas[primerIdx + 1].trim() : '';
      // Si tras la primera línea hay línea en blanco o termina en dos puntos, tratarla como título
      if (siguiente === '' || primera.endsWith(':')) {
        titulo = primera.replace(/:$/, '').trim();
        for (let i = primerIdx + 1; i < lineas.length; i += 1) {
          cuerpo.push(lineas[i]);
        }
        empezoCuerpo = true;
      }
    }
  }

  if (!empezoCuerpo || restoInline) {
    cuerpo.push(...lineas);
  }

  const estrofas = dividirEnEstrofas(cuerpo);
  if (!titulo && estrofas.length === 0) return undefined;

  return {
    titulo: titulo || 'Himno',
    estrofas,
  };
}

function parsearBloqueSalmodia(rawLineas: string[], indice: number): BloqueSalmodia | null {
  const sinVacias = rawLineas.filter((l) => l.trim().length > 0);
  if (sinVacias.length === 0) return null;

  let antifonaInicial = '';
  let antifonaFinal = '';
  let titulo = `Salmo ${indice}`;
  let cita: string | undefined;
  let rubrica: string | undefined;
  const lineasCuerpo: string[] = [];
  let enCuerpo = false;

  for (let i = 0; i < rawLineas.length; i += 1) {
    const limpia = normalizarEspaciosLinea(rawLineas[i]);
    if (!limpia) {
      if (enCuerpo) lineasCuerpo.push('');
      continue;
    }

    const ant = extraerAntifonaPrefijo(limpia);
    if (ant) {
      if (!enCuerpo && !antifonaInicial) {
        antifonaInicial = ant.texto;
        continue;
      }
      // Si ya estamos en el cuerpo o ya existe antífona inicial, es la antífona final
      antifonaFinal = ant.texto;
      continue;
    }

    if (!enCuerpo && !esTituloSalmoOCantico(limpia) && esSubtituloParentesis(limpia)) {
      rubrica = rubrica ? `${rubrica} ${limpia}` : limpia;
      continue;
    }

    if (!enCuerpo && esTituloSalmoOCantico(limpia) && titulo === `Salmo ${indice}`) {
      let siguienteNoVacia: string | undefined;
      for (let j = i + 1; j < rawLineas.length; j += 1) {
        const cand = normalizarEspaciosLinea(rawLineas[j]);
        if (cand) {
          siguienteNoVacia = cand;
          break;
        }
      }
      const extraido = extraerCitaSalmo(limpia, siguienteNoVacia);
      titulo = extraido.titulo;
      cita = extraido.cita;
      if (cita && siguienteNoVacia === cita) {
        i += 1;
      }
      continue;
    }

    if (!enCuerpo && esFraseNoGloria(limpia)) {
      rubrica = rubrica ? `${rubrica} ${limpia}` : limpia;
      continue;
    }

    enCuerpo = true;
    lineasCuerpo.push(limpia);
  }

  // Si la primera línea de estrofa es en realidad una cita suelta entre paréntesis
  if (!cita && lineasCuerpo.length > 0 && esSubtituloParentesis(lineasCuerpo[0])) {
    const contenido = lineasCuerpo[0].slice(1, -1).trim();
    if (/\d+/.test(contenido) && contenido.length <= 40) {
      cita = contenido;
      lineasCuerpo.shift();
    }
  }

  const { lineasLimpias, incluirGloria, rubrica: rubricaGloria } =
    quitarGloriaDeLineas(lineasCuerpo);

  const rubricas: string[] = [];
  if (rubrica) rubricas.push(rubrica);
  if (rubricaGloria) rubricas.push(rubricaGloria);

  // Separar posibles rúbricas finales dentro de lineasLimpias (ej. subtítulos entre paréntesis)
  const cuerpoFinal: string[] = [];
  for (const l of lineasLimpias) {
    if (l && (esSubtituloParentesis(l) || esFraseNoGloria(l))) {
      rubricas.push(l);
      continue;
    }
    cuerpoFinal.push(l);
  }

  const estrofas = dividirEnEstrofas(cuerpoFinal);
  if (!antifonaInicial && !antifonaFinal && estrofas.length === 0) return null;

  return {
    indice,
    antifonaInicial,
    titulo,
    ...(cita ? { cita } : {}),
    estrofas,
    incluirGloria,
    ...(rubricas.length > 0 ? { rubrica: rubricas.join(' ') } : {}),
    antifonaFinal: antifonaFinal || antifonaInicial,
  };
}

function parsearSalmodia(lineas: string[]): BloqueSalmodia[] {
  const tieneNumeradas = lineas.some((l) => {
    const ant = extraerAntifonaPrefijo(normalizarEspaciosLinea(l));
    return Boolean(ant && typeof ant.numero === 'number');
  });

  const grupos: string[][] = [];
  let actual: string[] = [];
  let vioCuerpoEnActual = false;
  let vioAntifonaFinalEnActual = false;

  const cerrarGrupo = () => {
    if (actual.some((l) => l.trim().length > 0)) {
      grupos.push(actual);
    }
    actual = [];
    vioCuerpoEnActual = false;
    vioAntifonaFinalEnActual = false;
  };

  for (const raw of lineas) {
    const limpia = normalizarEspaciosLinea(raw);
    const ant = limpia ? extraerAntifonaPrefijo(limpia) : null;

    if (ant) {
      if (tieneNumeradas) {
        if (typeof ant.numero === 'number' && actual.some((l) => l.trim().length > 0)) {
          cerrarGrupo();
        }
      } else {
        // Sin numeración: si ya cerramos un bloque con antífona final, un nuevo Ant. abre otro bloque
        if (vioAntifonaFinalEnActual) {
          cerrarGrupo();
        } else if (vioCuerpoEnActual) {
          actual.push(raw);
          vioAntifonaFinalEnActual = true;
          continue;
        }
      }
      actual.push(raw);
      continue;
    }

    if (limpia && actual.length > 0 && !esTituloSalmoOCantico(limpia) && !esRubricaConocida(limpia)) {
      vioCuerpoEnActual = true;
    }
    actual.push(raw);
  }
  cerrarGrupo();

  const bloques: BloqueSalmodia[] = [];
  grupos.forEach((grupo, idx) => {
    const bloque = parsearBloqueSalmodia(grupo, idx + 1);
    if (bloque) bloques.push(bloque);
  });

  return bloques;
}

function parsearLecturaBreve(lineas: string[]): LecturaBreveHora | undefined {
  const noVacias = lineas.map(normalizarEspaciosLinea).filter(Boolean);
  if (noVacias.length === 0) return undefined;

  let cita = '';
  let inicioTexto = 0;

  if (
    noVacias.length >= 2 &&
    noVacias[0].length <= 45 &&
    /\d+/.test(noVacias[0])
  ) {
    cita = noVacias[0];
    inicioTexto = 1;
  }

  const texto = noVacias.slice(inicioTexto).join(' ');
  return { cita, texto };
}

function parsearCanticoEvangelico(lineas: string[], horaId: HoraId): CanticoEvangelicoHora | undefined {
  const bloque = parsearBloqueSalmodia(lineas, 1);
  if (!bloque) return undefined;

  let titulo = bloque.titulo;
  let cita = bloque.cita;

  if (titulo === 'Salmo 1') {
    if (horaId === 'laudes') {
      titulo = 'Cántico de Zacarías (Benedictus)';
      cita = cita ?? 'Lc 1, 68-79';
    } else if (horaId === 'visperas') {
      titulo = 'Cántico de la Virgen María (Magnificat)';
      cita = cita ?? 'Lc 1, 46-55';
    } else if (horaId === 'completas') {
      titulo = 'Cántico de Simeón (Nunc Dimittis)';
      cita = cita ?? 'Lc 2, 29-32';
    } else {
      titulo = 'Cántico evangélico';
    }
  }

  return {
    antifonaInicial: bloque.antifonaInicial,
    titulo,
    ...(cita ? { cita } : {}),
    estrofas: bloque.estrofas,
    incluirGloria: bloque.incluirGloria,
    antifonaFinal: bloque.antifonaFinal,
  };
}

function parsearPreces(lineas: string[]): PrecesHora | undefined {
  const noVacias = lineas.map(normalizarEspaciosLinea).filter(Boolean);
  if (noVacias.length === 0) return undefined;

  const rubricas: string[] = [];
  const transiciones: string[] = [];
  const candidatas: string[] = [];

  for (const linea of noVacias) {
    const norm = normalizarClave(linea);

    if (
      norm.includes('intenciones libres') ||
      (esSubtituloParentesis(linea) && !norm.includes('padre nuestro'))
    ) {
      rubricas.push(linea);
      continue;
    }

    if (norm.includes('padre nuestro')) {
      transiciones.push(linea);
      continue;
    }

    candidatas.push(linea);
  }

  // Detectar respuesta recurrente (por prefijo R. o por repetición exacta)
  let respuesta = '';
  const frecuencias = new Map<string, { conteo: number; original: string }>();

  for (const l of candidatas) {
    const matchR = /^(?:[R℟][/.]?\.?)\s+(.+)$/.exec(l);
    if (matchR) {
      respuesta = normalizarEspaciosLinea(matchR[1]);
      break;
    }
    const key = normalizarClave(l);
    const prev = frecuencias.get(key);
    frecuencias.set(key, { conteo: (prev?.conteo ?? 0) + 1, original: prev?.original ?? l });
  }

  if (!respuesta) {
    let maxConteo = 1;
    for (const entry of frecuencias.values()) {
      if (entry.conteo > maxConteo && entry.original.length <= 90) {
        maxConteo = entry.conteo;
        respuesta = entry.original;
      }
    }
  }

  // Reconstruir introduccion e intenciones preservando párrafos originales
  const bloquesCrudos: string[] = [];
  let buffer: string[] = [];
  const respNorm = respuesta ? normalizarClave(respuesta) : '';

  const vaciarBuffer = () => {
    if (buffer.length > 0) {
      bloquesCrudos.push(buffer.join(' '));
      buffer = [];
    }
  };

  for (const raw of lineas) {
    const linea = normalizarEspaciosLinea(raw);
    if (!linea) {
      vaciarBuffer();
      continue;
    }

    const norm = normalizarClave(linea);
    if (
      norm.includes('intenciones libres') ||
      norm.includes('padre nuestro') ||
      (esSubtituloParentesis(linea) && !norm.includes('padre nuestro'))
    ) {
      vaciarBuffer();
      continue;
    }

    const sinPrefijoR = /^(?:[R℟][/.]?\.?)\s+(.+)$/.exec(linea);
    if (sinPrefijoR) {
      vaciarBuffer();
      continue;
    }

    if (respNorm && norm === respNorm) {
      vaciarBuffer();
      continue;
    }

    buffer.push(linea);
  }
  vaciarBuffer();

  // Si la introducción termina en ":" junto con la primera línea, separarla con precisión
  let introduccion = '';
  const intenciones: string[] = [];

  if (bloquesCrudos.length > 0) {
    const primero = bloquesCrudos[0];
    if (
      primero.endsWith(':') ||
      /^oremos|^invoquemos|^elevemos|^dirijamos|^pidamos|^aclamemos|^demos gracias|^alabemos|^bendigamos/i.test(
        normalizarClave(primero)
      )
    ) {
      introduccion = primero;
      intenciones.push(...bloquesCrudos.slice(1));
    } else if (bloquesCrudos.length > 1) {
      introduccion = primero;
      intenciones.push(...bloquesCrudos.slice(1));
    } else {
      intenciones.push(primero);
    }
  }

  // Si una línea contiene la respuesta incrustada al final con guión ("— Respuesta"), mantener texto fiel o limpiar prefijo V.
  const intencionesLimpias = intenciones.map((item) => {
    const sinV = /^(?:[V℣][/.]?\.?)\s+(.+)$/.exec(item);
    return sinV ? normalizarEspaciosLinea(sinV[1]) : item;
  });

  // Si después de alguna intención apareció una transición justo antes de la oración
  let transicionPadreNuestro = transiciones.length > 0 ? transiciones.join(' ') : undefined;
  if (!transicionPadreNuestro && intencionesLimpias.length > 0) {
    const ultima = intencionesLimpias[intencionesLimpias.length - 1];
    if (normalizarClave(ultima).includes('padre nuestro')) {
      transicionPadreNuestro = intencionesLimpias.pop();
    }
  }

  return {
    introduccion,
    respuesta,
    intenciones: intencionesLimpias,
    ...(rubricas.length > 0 ? { rubrica: rubricas.join(' ') } : {}),
    ...(transicionPadreNuestro ? { transicionPadreNuestro } : {}),
  };
}

/**
 * Convierte texto plano (o HTML copiado) de una hora litúrgica en español
 * a la estructura unificada `HoraLiturgica`, preservando fielmente las palabras originales.
 */
export function parseTextoHora(rawText: string, meta: MetaParseoHora): HoraLiturgica {
  const textoLimpio = limpiarHtmlATextoPlano(rawText);
  const lineasCrudas = textoLimpio.split('\n');

  // Ignorar línea final de navegación si contiene abreviaturas tipo "Of La Tr Sx Nn Vs Cm"
  while (lineasCrudas.length > 0) {
    const ultima = lineasCrudas[lineasCrudas.length - 1].trim();
    if (!ultima) {
      lineasCrudas.pop();
      continue;
    }
    if (esLineaNavegacionFinal(ultima)) {
      lineasCrudas.pop();
      continue;
    }
    break;
  }

  const cubetas: Record<Exclude<SeccionClave, 'extra'>, string[]> = {
    encabezado: [],
    invocacion: [],
    invitatorio: [],
    himno: [],
    salmodia: [],
    lecturaBreve: [],
    responsorio: [],
    canticoEvangelico: [],
    preces: [],
    oracion: [],
    conclusion: [],
  };

  const extrasCrudas: { titulo: string; lineas: string[] }[] = [];
  let extraActual: { titulo: string; lineas: string[] } | null = null;
  let seccionActual: SeccionClave = 'encabezado';
  let restoInlineHimno = '';

  for (const linea of lineasCrudas) {
    const detectado = detectarEncabezadoSeccion(linea);
    if (detectado) {
      if (detectado.seccion === 'extra') {
        seccionActual = 'extra';
        extraActual = {
          titulo: detectado.tituloOriginal || linea.trim(),
          lineas: detectado.restoInline ? [detectado.restoInline] : [],
        };
        extrasCrudas.push(extraActual);
      } else {
        seccionActual = detectado.seccion;
        extraActual = null;
        if (detectado.seccion === 'himno' && detectado.restoInline) {
          restoInlineHimno = detectado.restoInline;
        } else if (detectado.restoInline) {
          cubetas[seccionActual].push(detectado.restoInline);
        }
      }
      continue;
    }

    if (seccionActual === 'extra' && extraActual) {
      extraActual.lineas.push(linea);
    } else if (seccionActual !== 'extra') {
      cubetas[seccionActual].push(linea);
    }
  }

  const metaHora = MAPA_HORAS_META[meta.horaId];
  const encabezadoNoVacio = cubetas.encabezado
    .map(normalizarEspaciosLinea)
    .filter(Boolean);

  let titulo = metaHora.nombre;
  let subtitulo: string | undefined;

  for (const linea of encabezadoNoVacio) {
    if (esSubtituloParentesis(linea) && !subtitulo) {
      subtitulo = linea.slice(1, -1).trim();
    } else if (
      titulo === metaHora.nombre &&
      linea.length <= 60 &&
      !esLineaNavegacionFinal(linea)
    ) {
      // Si la primera línea incluye el título y subtítulo entre paréntesis
      const matchTitulo = /^(.*?)\s*\(([^)]+)\)\s*$/.exec(linea);
      if (matchTitulo) {
        titulo = normalizarEspaciosLinea(matchTitulo[1]) || metaHora.nombre;
        subtitulo = subtitulo ?? normalizarEspaciosLinea(matchTitulo[2]);
      } else {
        titulo = linea;
      }
    } else if (!subtitulo && linea.length <= 90 && !esLineaNavegacionFinal(linea)) {
      subtitulo = linea;
    }
  }

  const invocacion = parsearParesVR(cubetas.invocacion);
  const invitatorio = parsearInvitatorio(cubetas.invitatorio);
  const himno = parsearHimno(cubetas.himno, restoInlineHimno);
  const salmodia = parsearSalmodia(cubetas.salmodia);
  const lecturaBreve = parsearLecturaBreve(cubetas.lecturaBreve);
  const responsorio = parsearParesVR(cubetas.responsorio);
  const canticoEvangelico = parsearCanticoEvangelico(cubetas.canticoEvangelico, meta.horaId);
  const preces = parsearPreces(cubetas.preces);

  const oracionParrafos = dividirEnEstrofas(cubetas.oracion)
    .map((p) => p.join(' '))
    .filter(Boolean);
  let oracion = oracionParrafos.join('\n\n');

  const conclusion = parsearParesVR(cubetas.conclusion);

  // Construir seccionesExtra preservando párrafos íntegros; si no había oración
  // principal y llegó "ORACIÓN FINAL", asignarla también a `oracion` si procede.
  const seccionesExtra: SeccionExtraHora[] = [];
  for (const extra of extrasCrudas) {
    const bloques = dividirEnEstrofas(extra.lineas)
      .map((estrofa) => estrofa.join('\n'))
      .filter((b) => b.trim().length > 0);
    if (bloques.length === 0) continue;

    const normTitulo = normalizarClave(extra.titulo);
    if (!oracion && (normTitulo === 'oracion final' || normTitulo === 'oracion conclusiva')) {
      oracion = bloques.join('\n\n');
    } else {
      seccionesExtra.push({
        titulo: extra.titulo,
        bloques,
      });
    }
  }

  return {
    fecha: meta.fecha,
    horaId: meta.horaId,
    titulo,
    ...(subtitulo ? { subtitulo } : {}),
    fuente: (meta.fuente ?? '').trim() || FUENTE_DEFECTO_CEE,
    invocacion,
    ...(invitatorio ? { invitatorio } : {}),
    ...(himno ? { himno } : {}),
    salmodia,
    ...(lecturaBreve ? { lecturaBreve } : {}),
    ...(responsorio.length > 0 ? { responsorio } : {}),
    ...(canticoEvangelico ? { canticoEvangelico } : {}),
    ...(preces ? { preces } : {}),
    oracion,
    conclusion,
    ...(seccionesExtra.length > 0 ? { seccionesExtra } : {}),
  };
}

export function contarResumenParseo(hora: HoraLiturgica): ResumenParseoHora {
  const seccionesDetectadas: string[] = [];
  if (hora.invocacion.length > 0) seccionesDetectadas.push('Invocación inicial');
  if (hora.invitatorio) seccionesDetectadas.push('Invitatorio');
  if (hora.himno) seccionesDetectadas.push('Himno');
  if (hora.salmodia.length > 0) seccionesDetectadas.push('Salmodia');
  if (hora.lecturaBreve) seccionesDetectadas.push('Lectura breve');
  if (hora.responsorio && hora.responsorio.length > 0) {
    seccionesDetectadas.push('Responsorio breve');
  }
  if (hora.canticoEvangelico) seccionesDetectadas.push('Cántico evangélico');
  if (hora.preces) seccionesDetectadas.push('Preces');
  if (hora.oracion.trim().length > 0) seccionesDetectadas.push('Oración');
  if (hora.conclusion.length > 0) seccionesDetectadas.push('Conclusión');
  if (hora.seccionesExtra && hora.seccionesExtra.length > 0) {
    hora.seccionesExtra.forEach((sec) => seccionesDetectadas.push(sec.titulo));
  }

  const estrofasInvitatorio = hora.invitatorio?.estrofas.length ?? 0;
  const estrofasHimno = hora.himno?.estrofas.length ?? 0;
  const estrofasSalmodia = hora.salmodia.reduce((sum, b) => sum + b.estrofas.length, 0);
  const estrofasCantico = hora.canticoEvangelico?.estrofas.length ?? 0;

  const rubricasVR = [
    ...hora.invocacion,
    ...(hora.responsorio ?? []),
    ...hora.conclusion,
  ].filter((p) => p.tipo === 'rubrica').length;

  const rubricasSalmodia = hora.salmodia.filter((b) => Boolean(b.rubrica)).length;
  const rubricaPreces = hora.preces?.rubrica ? 1 : 0;

  return {
    seccionesDetectadas,
    bloquesSalmodia: hora.salmodia.length,
    totalEstrofas: estrofasInvitatorio + estrofasHimno + estrofasSalmodia + estrofasCantico,
    paresVR:
      hora.invocacion.filter((p) => p.tipo !== 'rubrica').length +
      (hora.responsorio?.filter((p) => p.tipo !== 'rubrica').length ?? 0) +
      hora.conclusion.filter((p) => p.tipo !== 'rubrica').length,
    intencionesPreces: hora.preces?.intenciones.length ?? 0,
    tieneCanticoEvangelico: Boolean(hora.canticoEvangelico),
    tieneInvitatorio: Boolean(hora.invitatorio),
    tieneHimno: Boolean(hora.himno),
    tieneLecturaBreve: Boolean(hora.lecturaBreve),
    rubricasDetectadas: rubricasVR + rubricasSalmodia + rubricaPreces,
  };
}
