import type {
  BloqueBiblicoId,
  FichaCanonica,
  FichaCatecismo,
  FichaLiturgia,
  LibroBiblico,
  PilarCatecismoId,
  SubcategoriaLiturgia,
  Testamento,
} from '../types/content';

/**
 * Normaliza cadenas en español eliminando acentos y mayúsculas para búsquedas limpias.
 */
export function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export interface FiltroBibliaOpciones {
  consulta: string;
  testamento: Testamento | 'todos';
  bloque: BloqueBiblicoId | 'todos';
  soloDeuterocanonicos: boolean;
}

export function filtrarLibrosBiblia(
  libros: LibroBiblico[],
  opciones: FiltroBibliaOpciones
): LibroBiblico[] {
  const q = normalizarTexto(opciones.consulta);

  return libros.filter((libro) => {
    if (opciones.testamento !== 'todos' && libro.testamento !== opciones.testamento) {
      return false;
    }
    if (opciones.bloque !== 'todos' && libro.bloque !== opciones.bloque) {
      return false;
    }
    if (opciones.soloDeuterocanonicos && !libro.esDeuterocanonico && !libro.tieneAdicionesDeuterocanonicas) {
      return false;
    }
    if (!q) return true;

    const campos = [
      libro.nombre,
      libro.sigla,
      libro.generoLiterario,
      libro.temaCentral,
      libro.citaDestacada,
    ].map(normalizarTexto);

    return campos.some((c) => c.includes(q));
  });
}

export function filtrarFichasLiturgia(
  fichas: FichaLiturgia[],
  subcategoria: SubcategoriaLiturgia | 'todas',
  consulta: string
): FichaLiturgia[] {
  const q = normalizarTexto(consulta);
  return fichas.filter((f) => {
    if (subcategoria !== 'todas' && f.subcategoria !== subcategoria) {
      return false;
    }
    if (!q) return true;
    return [f.nombre, f.resumenCorto, f.queEs, f.usoEnMisa, f.citaOficial]
      .map(normalizarTexto)
      .some((c) => c.includes(q));
  });
}

export function filtrarFichasCatecismo(
  fichas: FichaCatecismo[],
  pilar: PilarCatecismoId | 'todos',
  consulta: string
): FichaCatecismo[] {
  const q = normalizarTexto(consulta);
  return fichas.filter((f) => {
    if (pilar !== 'todos' && f.pilar !== pilar) {
      return false;
    }
    if (!q) return true;
    return [
      f.titulo,
      f.citaExacta,
      ...f.citasComplementarias,
      f.extractoFiel,
      f.explicacionPedagogica,
      ...f.palabrasClave,
    ]
      .map(normalizarTexto)
      .some((c) => c.includes(q));
  });
}

export function filtrarFichasCanonicas(
  fichas: FichaCanonica[],
  consulta: string
): FichaCanonica[] {
  const q = normalizarTexto(consulta);
  if (!q) return fichas;
  return fichas.filter((f) =>
    [
      f.area,
      f.titulo,
      f.canonPrincipal,
      ...f.canonesRelacionados,
      f.explicacionClara,
      f.aplicacionPractica,
    ]
      .map(normalizarTexto)
      .some((c) => c.includes(q))
  );
}

export interface EstadoContadorRosario {
  misterioIndice: number; // 0..4
  avemarias: number; // 0..10
}

export function avanzarCuentaRosario(estado: EstadoContadorRosario): EstadoContadorRosario {
  if (estado.avemarias < 10) {
    return { ...estado, avemarias: estado.avemarias + 1 };
  }
  if (estado.misterioIndice < 4) {
    return { misterioIndice: estado.misterioIndice + 1, avemarias: 0 };
  }
  return estado;
}

export function retrocederCuentaRosario(estado: EstadoContadorRosario): EstadoContadorRosario {
  if (estado.avemarias > 0) {
    return { ...estado, avemarias: estado.avemarias - 1 };
  }
  if (estado.misterioIndice > 0) {
    return { misterioIndice: estado.misterioIndice - 1, avemarias: 10 };
  }
  return estado;
}
