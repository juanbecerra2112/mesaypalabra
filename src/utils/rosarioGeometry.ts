import type { PasoRosario } from '../types/content';

export type FormaNodoRosario = 'cruz' | 'grande' | 'pequena' | 'gloria' | 'medalla';

export interface NodoSvgRosario {
  pasoIndice: number;
  x: number;
  y: number;
  forma: FormaNodoRosario;
  etiquetaAccesible: string;
  decena?: number;
}

export interface EtiquetaDecenaSvg {
  decena: number;
  romano: string;
  x: number;
  y: number;
}

export interface GeometriaRosario {
  ancho: number;
  alto: number;
  centroCoronaX: number;
  centroCoronaY: number;
  radioX: number;
  radioY: number;
  nodos: NodoSvgRosario[];
  etiquetasDecenas: EtiquetaDecenaSvg[];
}

const ROMANOS = ['I', 'II', 'III', 'IV', 'V'];

function puntoEnElipse(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  grados: number
): { x: number; y: number } {
  const rad = (grados * Math.PI) / 180;
  return {
    x: Number((cx + rx * Math.cos(rad)).toFixed(2)),
    y: Number((cy + ry * Math.sin(rad)).toFixed(2)),
  };
}

/**
 * Calcula coordenadas limpias y simétricas para las 67 estaciones del Santo Rosario
 * dentro de un viewBox 460x560:
 * - Corona superior elíptica con 5 decenas simétricas (recorrido horario desde la izquierda de la medalla).
 * - Medalla central en la base de la corona (La Salve).
 * - Tramo inferior recto (Gloria inicial, 3 Avemarías iniciales, Padrenuestro inicial y Cruz).
 */
export function calcularGeometriaRosario(pasos: PasoRosario[]): GeometriaRosario {
  const ancho = 460;
  const alto = 560;
  const centroCoronaX = 230;
  const centroCoronaY = 184;
  const radioX = 164;
  const radioY = 144;

  // Ángulos en grados (SVG: 0° derecha, 90° abajo/medalla, 180° izquierda, 270° arriba).
  // Dejamos un arco abierto de 32° abajo (entre 74° y 106°) para la unión con la medalla central.
  const anguloInicioCorona = 108;
  const arcoTotalCorona = 324; // 108° -> 432° (= 72°)
  const arcoPorDecena = arcoTotalCorona / 5; // 64.8° por decena

  const nodos: NodoSvgRosario[] = [];
  const etiquetasDecenas: EtiquetaDecenaSvg[] = [];

  for (const paso of pasos) {
    if (paso.tipo === 'cruz') {
      nodos.push({
        pasoIndice: paso.indice,
        x: centroCoronaX,
        y: 512,
        forma: 'cruz',
        etiquetaAccesible: 'Cruz inicial: Señal de la Cruz y Credo',
      });
    } else if (paso.tipo === 'padrenuestro_inicial') {
      nodos.push({
        pasoIndice: paso.indice,
        x: centroCoronaX,
        y: 465,
        forma: 'grande',
        etiquetaAccesible: 'Cuenta grande inicial: Padrenuestro',
      });
    } else if (paso.tipo === 'avemaria_inicial' && paso.numeroAvemaria) {
      // De abajo hacia arriba: 1 (440), 2 (421), 3 (402)
      const yPos = 440 - (paso.numeroAvemaria - 1) * 19;
      nodos.push({
        pasoIndice: paso.indice,
        x: centroCoronaX,
        y: yPos,
        forma: 'pequena',
        etiquetaAccesible: `Avemaría inicial ${paso.numeroAvemaria} de 3`,
      });
    } else if (paso.tipo === 'gloria_inicial') {
      nodos.push({
        pasoIndice: paso.indice,
        x: centroCoronaX,
        y: 382,
        forma: 'gloria',
        etiquetaAccesible: 'Gloria inicial',
      });
    } else if (paso.tipo === 'salve_final') {
      nodos.push({
        pasoIndice: paso.indice,
        x: centroCoronaX,
        y: 348,
        forma: 'medalla',
        etiquetaAccesible: 'Medalla central: La Salve y Oración final',
      });
    } else if (paso.decena) {
      const idxDecena = paso.decena - 1;
      const inicioDecena = anguloInicioCorona + idxDecena * arcoPorDecena;

      if (paso.tipo === 'misterio_anuncio') {
        const angulo = inicioDecena;
        const p = puntoEnElipse(centroCoronaX, centroCoronaY, radioX, radioY, angulo);
        nodos.push({
          pasoIndice: paso.indice,
          x: p.x,
          y: p.y,
          forma: 'grande',
          decena: paso.decena,
          etiquetaAccesible: `${paso.decena}.º Misterio: ${paso.misterio?.titulo ?? ''} y Padrenuestro`,
        });

        const pLabel = puntoEnElipse(
          centroCoronaX,
          centroCoronaY,
          radioX + 26,
          radioY + 24,
          angulo
        );
        etiquetasDecenas.push({
          decena: paso.decena,
          romano: ROMANOS[idxDecena],
          x: pLabel.x,
          y: pLabel.y,
        });
      } else if (paso.tipo === 'avemaria_decena' && paso.numeroAvemaria) {
        // 10 cuentas espaciadas uniformemente dentro del tramo de la decena
        const angulo = inicioDecena + 8.6 + (paso.numeroAvemaria - 1) * 4.85;
        const p = puntoEnElipse(centroCoronaX, centroCoronaY, radioX, radioY, angulo);
        nodos.push({
          pasoIndice: paso.indice,
          x: p.x,
          y: p.y,
          forma: 'pequena',
          decena: paso.decena,
          etiquetaAccesible: `Decena ${paso.decena}, Avemaría ${paso.numeroAvemaria} de 10`,
        });
      } else if (paso.tipo === 'gloria_decena') {
        const angulo = inicioDecena + 58.6;
        const p = puntoEnElipse(centroCoronaX, centroCoronaY, radioX, radioY, angulo);
        nodos.push({
          pasoIndice: paso.indice,
          x: p.x,
          y: p.y,
          forma: 'gloria',
          decena: paso.decena,
          etiquetaAccesible: `Gloria y Jaculatoria de Fátima de la decena ${paso.decena}`,
        });
      }
    }
  }

  return {
    ancho,
    alto,
    centroCoronaX,
    centroCoronaY,
    radioX,
    radioY,
    nodos,
    etiquetasDecenas,
  };
}
