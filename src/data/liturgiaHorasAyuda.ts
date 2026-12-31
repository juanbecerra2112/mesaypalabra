import type { HoraId } from '../types/liturgiaHoras';

export interface NotaAyudaLiturgica {
  titulo: string;
  referencia: string;
  explicacion: string;
}

/**
 * Explicaciones breves, neutrales y fieles para los botones "?" del breviario.
 * Citan únicamente CIC 1174–1178 y referencias bíblicas exactas verificadas.
 */
export const AYUDA_LITURGIA_HORAS = {
  invitatorio: {
    titulo: '¿Qué es el Invitatorio?',
    referencia: 'CIC 1174–1178',
    explicacion:
      'Es la primera apertura de la oración diaria de la Iglesia. Invita a los fieles a comenzar la jornada escuchando y alabando a Dios juntos antes de entrar en los salmos, expresando el sentido de la Liturgia de las Horas como oración pública que santifica el curso del día.',
  } satisfies NotaAyudaLiturgica,

  salmodia: {
    titulo: '¿Qué es la Salmodia?',
    referencia: 'CIC 1174–1178',
    explicacion:
      'Reúne los salmos y cánticos bíblicos dispuestos enmarcados por una antífona que ilumina su sentido litúrgico. A través de estas plegarias inspiradas, la Iglesia se une a la oración de Cristo y presenta al Padre la alabanza, la súplica y la confianza de todo el pueblo de Dios.',
  } satisfies NotaAyudaLiturgica,

  canticoDaniel3: {
    titulo: '¿Por qué no se añade «Gloria al Padre» al Cántico de Daniel 3?',
    referencia: 'Dn 3, 57-88. 56',
    explicacion:
      'Este cántico bíblico de los tres jóvenes en el horno ya culmina con una doxología propia de alabanza y bendición dirigida directamente a Dios. Por esa razón, la liturgia indica omitir el «Gloria al Padre» al finalizarlo, respetando su forma original.',
  } satisfies NotaAyudaLiturgica,

  preces: {
    titulo: '¿Qué sentido tienen las Preces?',
    referencia: 'CIC 1174–1178',
    explicacion:
      'Son peticiones breves dirigidas a Dios en favor de la Iglesia, del mundo, de quienes sufren y de los difuntos. Expresan que la Liturgia de las Horas no es una devoción aislada, sino una intercesión continua de toda la comunidad cristiana unida a Cristo.',
  } satisfies NotaAyudaLiturgica,
};

export function obtenerAyudaCanticoEvangelico(
  horaId: HoraId,
  titulo?: string
): NotaAyudaLiturgica {
  const t = (titulo ?? '').toLowerCase();

  if (horaId === 'laudes' || t.includes('benedictus') || t.includes('zacar')) {
    return {
      titulo: 'El Cántico Evangélico: Benedictus',
      referencia: 'Lc 1, 68-79 · CIC 1174–1178',
      explicacion:
        'En Laudes se proclama el cántico de Zacarías, que bendice a Dios por visitar y redimir a su pueblo. Como oración de la mañana, evoca la luz de Cristo («el Sol que nace de lo alto») que ilumina el comienzo del día.',
    };
  }

  if (horaId === 'visperas' || t.includes('magnificat') || t.includes('maría') || t.includes('maria')) {
    return {
      titulo: 'El Cántico Evangélico: Magnificat',
      referencia: 'Lc 1, 46-55 · CIC 1174–1178',
      explicacion:
        'En Vísperas se proclama el cántico de la Virgen María, acción de gracias por las maravillas de Dios hacia los humildes y fiel promesa de misericordia. Cierra la tarde reconociendo la obra de salvación cumplida en la historia.',
    };
  }

  if (horaId === 'completas' || t.includes('nunc dimittis') || t.includes('sime')) {
    return {
      titulo: 'El Cántico Evangélico: Nunc Dimittis',
      referencia: 'Lc 2, 29-32 · CIC 1174–1178',
      explicacion:
        'En Completas se proclama el cántico del anciano Simeón al acoger al Niño Jesús en el templo. Es una oración de paz y abandono confiado en las manos de Dios al término de la jornada.',
    };
  }

  return {
    titulo: 'El Cántico Evangélico',
    referencia: 'CIC 1174–1178',
    explicacion:
      'Los cánticos evangélicos de Lucas (Benedictus, Lc 1, 68-79; Magnificat, Lc 1, 46-55; y Nunc Dimittis, Lc 2, 29-32) constituyen el punto culminante de Laudes, Vísperas y Completas dentro de la oración diaria de la Iglesia.',
  };
}

export function esCanticoDaniel3(titulo: string, cita?: string): boolean {
  const combinado = `${titulo} ${cita ?? ''}`
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return (
    /\bdn\s*3\b/.test(combinado) ||
    /\bdaniel\s*3\b/.test(combinado) ||
    combinado.includes('tres jovenes') ||
    combinado.includes('criaturas todas')
  );
}
