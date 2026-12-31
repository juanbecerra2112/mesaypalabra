import type { CitaBiblica, LibroMeta } from '../types/biblia';

/**
 * Normaliza tildes, mayúsculas, puntuación auxiliar y espacios múltiples
 * para búsquedas tolerantes y fiables en el catálogo bíblico.
 */
export function normalizarTextoBiblico(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\./g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function compactarClave(texto: string): string {
  return normalizarTextoBiblico(texto).replace(/[-_\s]+/g, '');
}

function obtenerClavesLibro(libro: LibroMeta): string[] {
  const claves = new Set<string>();
  const candidatos = [libro.id, libro.nombre, libro.abreviatura, ...(libro.alias ?? [])];
  for (const cand of candidatos) {
    const norm = normalizarTextoBiblico(cand);
    const compact = compactarClave(cand);
    if (norm) claves.add(norm);
    if (compact) claves.add(compact);
  }
  return Array.from(claves);
}

function buscarLibroExacto(fragmento: string, catalogo: LibroMeta[]): LibroMeta | null {
  const norm = normalizarTextoBiblico(fragmento);
  const compact = compactarClave(fragmento);
  if (!norm) return null;

  // Priorizar coincidencia exacta en id / nombre / abreviatura antes que alias
  for (const libro of catalogo) {
    if (
      normalizarTextoBiblico(libro.nombre) === norm ||
      normalizarTextoBiblico(libro.abreviatura) === norm ||
      normalizarTextoBiblico(libro.id) === norm ||
      compactarClave(libro.nombre) === compact ||
      compactarClave(libro.abreviatura) === compact ||
      compactarClave(libro.id) === compact
    ) {
      return libro;
    }
  }

  for (const libro of catalogo) {
    const claves = obtenerClavesLibro(libro);
    if (claves.includes(norm) || claves.includes(compact)) {
      return libro;
    }
  }

  // Coincidencia de prefijo inequívoca (ej. "gen", "mat", "luc", "salm")
  if (norm.length >= 3) {
    const candidatos = catalogo.filter((libro) =>
      obtenerClavesLibro(libro).some(
        (clave) => clave.startsWith(norm) || clave.startsWith(compact)
      )
    );
    if (candidatos.length === 1) {
      return candidatos[0];
    }
  }

  return null;
}

/**
 * Parsea citas bíblicas flexibles en español:
 * - "Jn 3, 16"
 * - "Lc 2, 16-21"
 * - "1 Cor 13, 1-13"
 * - "Mt 5"
 * - "Sal 22"
 * - "2 Pe 1,4"
 * - "genesis 1"
 * - "1 Reyes 3, 10" / "3 Reyes 3, 9"
 */
export function parseCitaBiblica(
  entrada: string,
  catalogo: LibroMeta[]
): CitaBiblica | null {
  const limpia = entrada.trim();
  if (!limpia || catalogo.length === 0) return null;

  // Separa prefijo de libro (puede empezar con 1/2/3/4) y referencia numérica final
  const match =
    /^(.+?)\s*(\d+)\s*(?:[,:]\s*(\d+)(?:\s*[-–—]\s*(\d+))?)?\s*$/.exec(
      limpia.replace(/\s+/g, ' ')
    );

  if (!match) return null;

  const [, rawLibro, rawCap, rawVIni, rawVFin] = match;
  const fragmentoLibro = rawLibro.trim();
  if (!fragmentoLibro) return null;

  const capitulo = Number.parseInt(rawCap, 10);
  if (!Number.isInteger(capitulo) || capitulo < 1) return null;

  const libro = buscarLibroExacto(fragmentoLibro, catalogo);
  if (!libro) return null;

  if (capitulo > libro.cantidadCapitulos) return null;

  let versiculoInicio: number | undefined;
  let versiculoFin: number | undefined;

  if (rawVIni) {
    const vIni = Number.parseInt(rawVIni, 10);
    if (!Number.isInteger(vIni) || vIni < 1) return null;
    versiculoInicio = vIni;

    if (rawVFin) {
      const vFin = Number.parseInt(rawVFin, 10);
      if (!Number.isInteger(vFin) || vFin < vIni) return null;
      versiculoFin = vFin;
    }
  }

  return {
    libroId: libro.id,
    libroNombre: libro.nombre,
    abreviatura: libro.abreviatura,
    capitulo,
    ...(versiculoInicio !== undefined ? { versiculoInicio } : {}),
    ...(versiculoFin !== undefined ? { versiculoFin } : {}),
    textoOriginal: limpia,
  };
}

export function formatearCitaBiblica(cita: {
  abreviatura: string;
  capitulo: number;
  versiculoInicio?: number;
  versiculoFin?: number;
}): string {
  const base = `${cita.abreviatura} ${cita.capitulo}`;
  if (cita.versiculoInicio === undefined) return base;
  if (
    cita.versiculoFin !== undefined &&
    cita.versiculoFin !== cita.versiculoInicio
  ) {
    return `${base}, ${cita.versiculoInicio}-${cita.versiculoFin}`;
  }
  return `${base}, ${cita.versiculoInicio}`;
}

export function filtrarLibrosPorTexto(
  catalogo: LibroMeta[],
  consulta: string
): LibroMeta[] {
  const norm = normalizarTextoBiblico(consulta);
  if (!norm) return catalogo;
  const compact = compactarClave(consulta);

  return catalogo.filter((libro) => {
    const campos = [libro.id, libro.nombre, libro.abreviatura, libro.subtituloClasico ?? '', ...(libro.alias ?? [])];
    return campos.some((c) => {
      const cNorm = normalizarTextoBiblico(c);
      const cCompact = compactarClave(c);
      return cNorm.includes(norm) || (compact.length > 0 && cCompact.includes(compact));
    });
  });
}

/**
 * Equivalencia aproximada entre la numeración de la Vulgata (usada por
 * Félix Torres Amat) y la numeración litúrgica/hebrea (Biblia Hebraica / Leccionario).
 */
export function equivalenciaSalmoVulgata(salmoVulgata: number): {
  liturgico: string;
  desplazado: boolean;
  nota: string;
} {
  if (!Number.isInteger(salmoVulgata) || salmoVulgata < 1 || salmoVulgata > 150) {
    return {
      liturgico: String(salmoVulgata),
      desplazado: false,
      nota: 'Introduce un número de salmo entre 1 y 150.',
    };
  }

  if (salmoVulgata <= 8 || salmoVulgata >= 148) {
    return {
      liturgico: String(salmoVulgata),
      desplazado: false,
      nota: 'Coincide con la numeración litúrgica/hebrea.',
    };
  }

  if (salmoVulgata === 9) {
    return {
      liturgico: '9–10',
      desplazado: true,
      nota: 'En la Vulgata une los salmos 9 y 10 de la numeración hebrea/litúrgica.',
    };
  }

  if (salmoVulgata === 113) {
    return {
      liturgico: '114–115',
      desplazado: true,
      nota: 'En la Vulgata une los salmos 114 y 115 de la numeración hebrea/litúrgica.',
    };
  }

  if (salmoVulgata === 114) {
    return {
      liturgico: '116, 1-9',
      desplazado: true,
      nota: 'Primera mitad del Salmo 116 en la numeración hebrea/litúrgica.',
    };
  }

  if (salmoVulgata === 115) {
    return {
      liturgico: '116, 10-19',
      desplazado: true,
      nota: 'Segunda mitad del Salmo 116 en la numeración hebrea/litúrgica.',
    };
  }

  if (salmoVulgata === 146) {
    return {
      liturgico: '147, 1-11',
      desplazado: true,
      nota: 'Primera mitad del Salmo 147 en la numeración hebrea/litúrgica.',
    };
  }

  if (salmoVulgata === 147) {
    return {
      liturgico: '147, 12-20',
      desplazado: true,
      nota: 'Segunda mitad del Salmo 147 en la numeración hebrea/litúrgica.',
    };
  }

  const lit = salmoVulgata + 1;
  return {
    liturgico: String(lit),
    desplazado: true,
    nota: `En la numeración litúrgica/hebrea corresponde al Salmo ${lit}.`,
  };
}
