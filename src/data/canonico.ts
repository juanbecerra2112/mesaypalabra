import type { FichaCanonica } from '../types/content';

export const AVISO_FORMATIVO_CANONICO = {
  titulo: 'Nota aclaratoria sobre el carácter formativo',
  texto:
    'La información presentada en esta sección resume cánones vigentes del Código de Derecho Canónico (promulgado en 1983 para la Iglesia latina) con fines estrictamente divulgativos y pedagógicos. No constituye dictamen jurídico ni reemplaza la orientación pastoral o asesoría canónica formal ante el párroco, la cancillería diocesana o el tribunal eclesiástico competente.',
};

export const FICHAS_CANONICAS: FichaCanonica[] = [
  {
    id: 'can-515-parroquia',
    area: 'Organización territorial',
    titulo: 'Qué es una parroquia y cuál es la misión del párroco',
    canonPrincipal: 'can. 515',
    canonesRelacionados: ['can. 518', 'can. 519'],
    explicacionClara:
      'La parroquia no es ante todo un edificio o una oficina administrativa, sino una determinada comunidad de fieles constituida de modo estable dentro de una diócesis, cuya cura pastoral se encomienda a un párroco bajo la autoridad del Obispo diocesano.',
    aplicacionPractica:
      'Por regla general la parroquia es territorial (comprende a los fieles de un territorio determinado, can. 518), aunque el Obispo puede erigir parroquias personales por razón de rito, lengua o comunidad. Al párroco le corresponde cuidar el anuncio de la Palabra, la celebración de los sacramentos y la caridad hacia todos los habitantes del territorio, incluso quienes no practican (can. 528–529).',
    naturaleza: 'norma',
  },
  {
    id: 'can-849-bautismo',
    area: 'Sacramentos de iniciación',
    titulo: 'El Bautismo: ministros, padrinos y libro parroquial',
    canonPrincipal: 'can. 849',
    canonesRelacionados: ['can. 861', 'can. 874', 'can. 877'],
    explicacionClara:
      'El Bautismo es la puerta de los sacramentos e incorpora a la persona a la Iglesia mediante el lavado con agua verdadera acompañado de la fórmula trinitaria. Su ministro ordinario es el obispo, el presbítero o el diácono; en caso de necesidad urgente, cualquier persona con la debida intención puede bautizar válidamente (can. 861 §2).',
    aplicacionPractica:
      'Para ser padrino o madrina se requiere, entre otros requisitos, haber cumplido dieciséis años (salvo disposición distinta del Obispo), ser católico confirmado que haya recibido la Eucaristía y lleve una vida congruente con la fe (can. 874). Cada bautismo se inscribe con precisión en el libro de bautismos de la parroquia (can. 877), donde a lo largo de la vida quedan anotados también la Confirmación o el Matrimonio.',
    naturaleza: 'norma',
  },
  {
    id: 'can-1055-matrimonio',
    area: 'Sacramentos al servicio de la comunión',
    titulo: 'El Matrimonio canónico y su forma ordinaria de celebración',
    canonPrincipal: 'can. 1055',
    canonesRelacionados: ['can. 1057', 'can. 1108', 'can. 1115'],
    explicacionClara:
      'La alianza matrimonial por la que un varón y una mujer constituyen un consorcio de toda la vida —ordenado por su misma índole natural al bien de los cónyuges y a la generación y educación de la prole— fue elevada por Cristo a la dignidad de sacramento entre bautizados.',
    aplicacionPractica:
      'Lo que hace surgir el matrimonio es el consentimiento libre de los contrayentes (can. 1057). Para que el matrimonio de los católicos sea válido se requiere ordinariamente la forma canónica: celebrarlo ante el Ordinario del lugar, el párroco o un sacerdote/diácono delegado, y ante dos testigos (can. 1108). Habitualmente se celebra en la parroquia donde uno de los novios tiene domicilio o residencia de un mes, salvo licencia del párroco propio (can. 1115).',
    naturaleza: 'norma',
  },
  {
    id: 'can-208-fieles',
    area: 'Vida de los fieles en la Iglesia',
    titulo: 'Igualdad fundamental, derechos y deberes de todos los fieles',
    canonPrincipal: 'can. 208',
    canonesRelacionados: ['can. 212', 'can. 213', 'can. 222'],
    explicacionClara:
      'El Código reconoce una verdadera igualdad en cuanto a la dignidad y a la acción entre todos los fieles por su regeneración en Cristo, cada uno según su propia condición y oficio en la edificación del Cuerpo de Cristo.',
    aplicacionPractica:
      'Entre los derechos explícitos de los laicos figuran recibir de los pastores la Palabra de Dios y los sacramentos (can. 213), manifestar respetuosamente a los pastores sus necesidades y parecer sobre el bien de la Iglesia según su competencia (can. 212 §2–3), y elegir libremente su estado de vida (can. 219). Entre sus deberes está ayudar a las necesidades de la Iglesia y promover la justicia social y el auxilio a los pobres (can. 222).',
    naturaleza: 'norma',
  },
  {
    id: 'can-1247-domingo',
    area: 'Tiempos sagrados',
    titulo: 'El precepto dominical y el descanso del día del Señor',
    canonPrincipal: 'can. 1247',
    canonesRelacionados: ['can. 1246', 'can. 1248'],
    explicacionClara:
      'El domingo y las demás fiestas de precepto los fieles tienen la obligación de participar en la Santa Misa y abstenerse de aquellos trabajos y actividades que impidan rendir culto a Dios, gozar de la alegría propia del día del Señor o disfrutar del debido descanso de la mente y del cuerpo.',
    aplicacionPractica:
      'Cumple con el precepto quien asiste a la Misa dondequiera que se celebre en rito católico, tanto el día de la fiesta como la tarde del día anterior (can. 1248 §1). Cuando por falta de ministro sagrado u otra causa grave resulte imposible participar en la celebración eucarística, el Código recomienda vivamente participar en una liturgia de la Palabra o dedicar un tiempo oportuno a la oración personal o en familia (can. 1248 §2).',
    naturaleza: 'norma',
  },
];
