import type { ColorLiturgico, GrupoMisteriosId, InfoDiaLiturgico } from '../types/content';

const DIAS_SEMANA = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

const MESES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

/**
 * Calcula la fecha del Domingo de Pascua usando el algoritmo gregoriano anónimo (Meeus/Jones/Butcher).
 */
export function calcularDomingoPascua(anio: number): Date {
  const a = anio % 19;
  const b = Math.floor(anio / 100);
  const c = anio % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31); // 3 = marzo, 4 = abril
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(anio, mes - 1, dia);
}

/**
 * Calcula el primer domingo de Adviento (cuatro domingos antes del 25 de diciembre).
 */
export function calcularInicioAdviento(anio: number): Date {
  const navidad = new Date(anio, 11, 25);
  const diaNavidad = navidad.getDay(); // 0 = domingo
  const diasHastaDomingoAnterior = diaNavidad === 0 ? 7 : diaNavidad;
  const cuartoDomingoAdviento = new Date(anio, 11, 25 - diasHastaDomingoAnterior);
  const primerDomingoAdviento = new Date(cuartoDomingoAdviento);
  primerDomingoAdviento.setDate(cuartoDomingoAdviento.getDate() - 21);
  return primerDomingoAdviento;
}

function soloFecha(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function sumarDias(d: Date, dias: number): Date {
  const copia = soloFecha(d);
  copia.setDate(copia.getDate() + dias);
  return copia;
}

/**
 * Determina el tiempo litúrgico y color de referencia del Rito Romano para una fecha dada.
 */
export function obtenerInfoDiaLiturgico(fecha: Date = new Date()): InfoDiaLiturgico {
  const hoy = soloFecha(fecha);
  const anio = hoy.getFullYear();
  const diaSemanaIndice = hoy.getDay();
  const diaSemanaNombre = DIAS_SEMANA[diaSemanaIndice];
  const fechaFormateada = `${diaSemanaNombre}, ${hoy.getDate()} de ${MESES[hoy.getMonth()]} de ${anio}`;

  const pascua = calcularDomingoPascua(anio);
  const miercolesCeniza = sumarDias(pascua, -46);
  const domingoRamos = sumarDias(pascua, -7);
  const viernesSanto = sumarDias(pascua, -2);
  const pentecostes = sumarDias(pascua, 49);
  const inicioAdviento = calcularInicioAdviento(anio);
  const tercerDomingoAdviento = sumarDias(inicioAdviento, 14);
  const cuartoDomingoCuaresma = sumarDias(miercolesCeniza, 25);
  const navidad = new Date(anio, 11, 25);
  const epifaniaLimite = new Date(anio, 0, 12); // Aproximación del Bautismo del Señor

  let tiempoLiturgico = 'Tiempo Ordinario';
  let colorLiturgico: ColorLiturgico = 'verde';
  let colorEtiqueta = 'Verde';
  let significadoColor = 'Esperanza y crecimiento cotidiano de la vida cristiana.';
  let referenciaLiturgica = 'IGMR 346 c';

  const t = hoy.getTime();

  if (t >= navidad.getTime() || t <= epifaniaLimite.getTime()) {
    tiempoLiturgico = 'Tiempo de Navidad';
    colorLiturgico = 'blanco';
    colorEtiqueta = 'Blanco';
    significadoColor = 'Luz, alegría y manifestación del Señor nacido en Belén.';
    referenciaLiturgica = 'IGMR 346 a';
  } else if (t >= inicioAdviento.getTime() && t < navidad.getTime()) {
    tiempoLiturgico = 'Tiempo de Adviento';
    if (t === tercerDomingoAdviento.getTime()) {
      colorLiturgico = 'rosa';
      colorEtiqueta = 'Morado (o Rosa opcional)';
      significadoColor = 'Espera vigilante y alegría serena por la cercanía de la Navidad (Domingo Gaudete).';
      referenciaLiturgica = 'IGMR 346 d, f';
    } else {
      colorLiturgico = 'morado';
      colorEtiqueta = 'Morado';
      significadoColor = 'Espera vigilante, sobriedad y preparación del corazón para la venida del Señor.';
      referenciaLiturgica = 'IGMR 346 d';
    }
  } else if (t >= miercolesCeniza.getTime() && t < pascua.getTime()) {
    tiempoLiturgico = t >= domingoRamos.getTime() ? 'Semana Santa' : 'Tiempo de Cuaresma';
    if (t === domingoRamos.getTime() || t === viernesSanto.getTime()) {
      colorLiturgico = 'rojo';
      colorEtiqueta = 'Rojo';
      significadoColor = 'Signo de la Pasión redentora y del amor entregado hasta el extremo.';
      referenciaLiturgica = 'IGMR 346 b';
    } else if (t === cuartoDomingoCuaresma.getTime()) {
      colorLiturgico = 'rosa';
      colorEtiqueta = 'Morado (o Rosa opcional)';
      significadoColor = 'Conversión penitencial con un destello de esperanza pascual (Domingo Laetare).';
      referenciaLiturgica = 'IGMR 346 d, f';
    } else {
      colorLiturgico = 'morado';
      colorEtiqueta = 'Morado';
      significadoColor = 'Conversión, penitencia, oración y camino hacia la Pascua.';
      referenciaLiturgica = 'IGMR 346 d';
    }
  } else if (t >= pascua.getTime() && t <= pentecostes.getTime()) {
    tiempoLiturgico = 'Tiempo Pascual';
    if (t === pentecostes.getTime()) {
      colorLiturgico = 'rojo';
      colorEtiqueta = 'Rojo';
      significadoColor = 'Fuego del Espíritu Santo derramado sobre la Iglesia en Pentecostés.';
      referenciaLiturgica = 'IGMR 346 b';
    } else {
      colorLiturgico = 'blanco';
      colorEtiqueta = 'Blanco';
      significadoColor = 'Gozo de la Resurrección de Cristo y vida nueva del Bautismo.';
      referenciaLiturgica = 'IGMR 346 a';
    }
  }

  return {
    fechaFormateada,
    diaSemanaIndice,
    diaSemanaNombre,
    tiempoLiturgico,
    colorLiturgico,
    colorEtiqueta,
    significadoColor,
    referenciaLiturgica,
  };
}

/**
 * Devuelve el grupo de misterios del Santo Rosario correspondiente al día de la semana (0 = Domingo ... 6 = Sábado).
 */
export function obtenerMisteriosPorDiaSemana(diaSemanaIndice: number): GrupoMisteriosId {
  switch (diaSemanaIndice) {
    case 1: // Lunes
    case 6: // Sábado
      return 'gozosos';
    case 2: // Martes
    case 5: // Viernes
      return 'dolorosos';
    case 4: // Jueves
      return 'luminosos';
    case 0: // Domingo
    case 3: // Miércoles
    default:
      return 'gloriosos';
  }
}

export const COLOR_LITURGICO_ESTILOS: Record<
  ColorLiturgico,
  { swatchLight: string; swatchDark: string; borde: string }
> = {
  verde: {
    swatchLight: '#2E5B42',
    swatchDark: '#5D9B78',
    borde: 'border-[#2E5B42]/25 dark:border-[#5D9B78]/35',
  },
  morado: {
    swatchLight: '#5C3B6E',
    swatchDark: '#A583BC',
    borde: 'border-[#5C3B6E]/25 dark:border-[#A583BC]/35',
  },
  blanco: {
    swatchLight: '#B08D57',
    swatchDark: '#D4B277',
    borde: 'border-[#B08D57]/35 dark:border-[#D4B277]/40',
  },
  rojo: {
    swatchLight: '#8E2D2D',
    swatchDark: '#D47676',
    borde: 'border-[#8E2D2D]/25 dark:border-[#D47676]/35',
  },
  rosa: {
    swatchLight: '#A85C72',
    swatchDark: '#D993A6',
    borde: 'border-[#A85C72]/30 dark:border-[#D993A6]/40',
  },
};
