import { useMemo, type KeyboardEvent } from 'react';
import type { GrupoMisterios, PasoRosario } from '../types/content';
import {
  calcularGeometriaRosario,
  type NodoSvgRosario,
} from '../utils/rosarioGeometry';

interface RosarioInteractivoProps {
  grupo: GrupoMisterios;
  pasos: PasoRosario[];
  pasoActualIndice: number;
  onSeleccionarPaso: (indice: number) => void;
}

type EstadoCuenta = 'pendiente' | 'rezada' | 'actual';

function obtenerEstadoCuenta(indice: number, actual: number): EstadoCuenta {
  if (indice === actual) return 'actual';
  if (indice < actual) return 'rezada';
  return 'pendiente';
}

export function RosarioInteractivo({
  grupo,
  pasos,
  pasoActualIndice,
  onSeleccionarPaso,
}: RosarioInteractivoProps) {
  const geometria = useMemo(() => calcularGeometriaRosario(pasos), [pasos]);
  const pasoActual = pasos[pasoActualIndice] ?? pasos[0];

  const medallaNodo = geometria.nodos.find((n) => n.forma === 'medalla');
  const primerMisterioNodo = geometria.nodos.find((n) => n.pasoIndice === 6);
  const ultimoGloriaNodo = geometria.nodos.find((n) => n.pasoIndice === 65);
  const cruzNodo = geometria.nodos.find((n) => n.forma === 'cruz');

  const manejarTeclaNodo = (e: KeyboardEvent<SVGGElement>, indice: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSeleccionarPaso(indice);
    }
  };

  const renderNodo = (nodo: NodoSvgRosario) => {
    const estado = obtenerEstadoCuenta(nodo.pasoIndice, pasoActualIndice);
    const esActual = estado === 'actual';

    // Clases de color alineadas con la paleta de Mesa y Palabra (Claro pergamino y Oscuro nocturno)
    const claseRellenoYTrazo =
      estado === 'actual'
        ? 'fill-[#B08D57] stroke-[#87652D] dark:fill-[#D4B277] dark:stroke-[#F2DCAD]'
        : estado === 'rezada'
          ? 'fill-[#1E3A5F] stroke-[#1E3A5F] dark:fill-[#3D6699] dark:stroke-[#8FB2DE]'
          : 'fill-[#FAF8F5] stroke-[#B08D57]/80 hover:stroke-[#1E3A5F] dark:fill-[#1E1C19] dark:stroke-[#B08D57]/70 dark:hover:stroke-[#D4B277]';

    if (nodo.forma === 'cruz') {
      const escala = esActual ? 'scale-[1.08]' : 'hover:scale-[1.04]';
      return (
        <g
          key={nodo.pasoIndice}
          role="button"
          tabIndex={0}
          aria-label={nodo.etiquetaAccesible}
          aria-current={esActual ? 'step' : undefined}
          onClick={() => onSeleccionarPaso(nodo.pasoIndice)}
          onKeyDown={(e) => manejarTeclaNodo(e, nodo.pasoIndice)}
          className="cursor-pointer focus:outline-none"
          data-testid={`nodo-rosario-${nodo.pasoIndice}`}
        >
          {/* Área táctil amplia */}
          <rect x={nodo.x - 24} y={nodo.y - 26} width={48} height={58} fill="transparent" />
          {esActual && (
            <circle
              cx={nodo.x}
              cy={nodo.y + 2}
              r={28}
              className="fill-[#B08D57]/16 stroke-[#B08D57]/45 dark:fill-[#D4B277]/18 dark:stroke-[#D4B277]/50"
              strokeWidth={1.25}
            />
          )}
          <g
            style={{ transformOrigin: `${nodo.x}px ${nodo.y}px` }}
            className={`transition-transform duration-150 ${escala}`}
          >
            {/* Cruz latina estilizada y sobria */}
            <path
              d={`M ${nodo.x - 4} ${nodo.y - 21} H ${nodo.x + 4} V ${nodo.y - 9} H ${nodo.x + 16} V ${nodo.y - 1} H ${nodo.x + 4} V ${nodo.y + 25} H ${nodo.x - 4} V ${nodo.y - 1} H ${nodo.x - 16} V ${nodo.y - 9} H ${nodo.x - 4} Z`}
              strokeWidth={1.6}
              strokeLinejoin="round"
              className={`transition-colors duration-150 ${claseRellenoYTrazo}`}
            />
          </g>
        </g>
      );
    }

    if (nodo.forma === 'medalla') {
      return (
        <g
          key={nodo.pasoIndice}
          role="button"
          tabIndex={0}
          aria-label={nodo.etiquetaAccesible}
          aria-current={esActual ? 'step' : undefined}
          onClick={() => onSeleccionarPaso(nodo.pasoIndice)}
          onKeyDown={(e) => manejarTeclaNodo(e, nodo.pasoIndice)}
          className="cursor-pointer focus:outline-none"
          data-testid={`nodo-rosario-${nodo.pasoIndice}`}
        >
          <circle cx={nodo.x} cy={nodo.y} r={22} fill="transparent" />
          {esActual && (
            <ellipse
              cx={nodo.x}
              cy={nodo.y}
              rx={19}
              ry={21}
              className="fill-[#B08D57]/18 stroke-[#B08D57]/50 dark:fill-[#D4B277]/20 dark:stroke-[#D4B277]/55"
              strokeWidth={1.25}
            />
          )}
          <ellipse
            cx={nodo.x}
            cy={nodo.y}
            rx={esActual ? 13.5 : 12}
            ry={esActual ? 15.5 : 14}
            strokeWidth={1.7}
            className={`transition-all duration-150 ${claseRellenoYTrazo}`}
          />
          <text
            x={nodo.x}
            y={nodo.y + 4.5}
            textAnchor="middle"
            className={`pointer-events-none select-none font-serif text-[12px] font-semibold ${
              estado === 'pendiente'
                ? 'fill-[#1E3A5F] dark:fill-[#D4B277]'
                : 'fill-white dark:fill-[#151412]'
            }`}
          >
            M
          </text>
        </g>
      );
    }

    if (nodo.forma === 'grande') {
      const radio = esActual ? 9.8 : 8.2;
      return (
        <g
          key={nodo.pasoIndice}
          role="button"
          tabIndex={0}
          aria-label={nodo.etiquetaAccesible}
          aria-current={esActual ? 'step' : undefined}
          onClick={() => onSeleccionarPaso(nodo.pasoIndice)}
          onKeyDown={(e) => manejarTeclaNodo(e, nodo.pasoIndice)}
          className="cursor-pointer focus:outline-none"
          data-testid={`nodo-rosario-${nodo.pasoIndice}`}
        >
          <circle cx={nodo.x} cy={nodo.y} r={14} fill="transparent" />
          {esActual && (
            <circle
              cx={nodo.x}
              cy={nodo.y}
              r={14.5}
              className="fill-[#B08D57]/20 stroke-[#B08D57]/55 dark:fill-[#D4B277]/22 dark:stroke-[#D4B277]/60"
              strokeWidth={1.25}
            />
          )}
          <circle
            cx={nodo.x}
            cy={nodo.y}
            r={radio}
            strokeWidth={1.8}
            className={`transition-all duration-150 ${claseRellenoYTrazo}`}
          />
        </g>
      );
    }

    if (nodo.forma === 'gloria') {
      const radio = esActual ? 5.2 : 3.6;
      return (
        <g
          key={nodo.pasoIndice}
          role="button"
          tabIndex={0}
          aria-label={nodo.etiquetaAccesible}
          aria-current={esActual ? 'step' : undefined}
          onClick={() => onSeleccionarPaso(nodo.pasoIndice)}
          onKeyDown={(e) => manejarTeclaNodo(e, nodo.pasoIndice)}
          className="cursor-pointer focus:outline-none"
          data-testid={`nodo-rosario-${nodo.pasoIndice}`}
        >
          <circle cx={nodo.x} cy={nodo.y} r={11} fill="transparent" />
          {esActual && (
            <circle
              cx={nodo.x}
              cy={nodo.y}
              r={9.5}
              className="fill-[#B08D57]/20 stroke-[#B08D57]/55 dark:fill-[#D4B277]/22 dark:stroke-[#D4B277]/60"
              strokeWidth={1.1}
            />
          )}
          <rect
            x={nodo.x - radio}
            y={nodo.y - radio}
            width={radio * 2}
            height={radio * 2}
            transform={`rotate(45 ${nodo.x} ${nodo.y})`}
            strokeWidth={1.3}
            className={`transition-all duration-150 ${claseRellenoYTrazo}`}
          />
        </g>
      );
    }

    // Cuenta pequeña (Avemaría)
    const radio = esActual ? 6.6 : 5.1;
    return (
      <g
        key={nodo.pasoIndice}
        role="button"
        tabIndex={0}
        aria-label={nodo.etiquetaAccesible}
        aria-current={esActual ? 'step' : undefined}
        onClick={() => onSeleccionarPaso(nodo.pasoIndice)}
        onKeyDown={(e) => manejarTeclaNodo(e, nodo.pasoIndice)}
        className="cursor-pointer focus:outline-none"
        data-testid={`nodo-rosario-${nodo.pasoIndice}`}
      >
        <circle cx={nodo.x} cy={nodo.y} r={10} fill="transparent" />
        {esActual && (
          <circle
            cx={nodo.x}
            cy={nodo.y}
            r={11}
            className="fill-[#B08D57]/20 stroke-[#B08D57]/55 dark:fill-[#D4B277]/22 dark:stroke-[#D4B277]/60"
            strokeWidth={1.15}
          />
        )}
        <circle
          cx={nodo.x}
          cy={nodo.y}
          r={radio}
          strokeWidth={1.45}
          className={`transition-all duration-150 ${claseRellenoYTrazo}`}
        />
      </g>
    );
  };

  return (
    <div className="space-y-4">
      <div className="mx-auto w-full max-w-[380px]">
        <svg
          viewBox={`0 0 ${geometria.ancho} ${geometria.alto}`}
          role="img"
          aria-label={`Rosario interactivo de los ${grupo.nombre}. Paso actual: ${pasoActual.etiquetaCorta}`}
          className="h-auto w-full overflow-visible select-none"
        >
          {/* Cordón superior de la corona (arco abierto hacia la medalla) */}
          <ellipse
            cx={geometria.centroCoronaX}
            cy={geometria.centroCoronaY}
            rx={geometria.radioX}
            ry={geometria.radioY}
            fill="none"
            strokeWidth={1.5}
            className="stroke-[#D4CCC0] dark:stroke-[#3D3830]"
          />

          {/* Cubrir ligeramente el arco inferior entre la 1.ª y 5.ª decena para unir con la medalla */}
          {medallaNodo && primerMisterioNodo && ultimoGloriaNodo && (
            <>
              <path
                d={`M ${primerMisterioNodo.x} ${primerMisterioNodo.y} Q ${medallaNodo.x - 24} ${medallaNodo.y - 12} ${medallaNodo.x} ${medallaNodo.y}`}
                fill="none"
                strokeWidth={1.6}
                className="stroke-[#C8BFA9] dark:stroke-[#4A4338]"
              />
              <path
                d={`M ${ultimoGloriaNodo.x} ${ultimoGloriaNodo.y} Q ${medallaNodo.x + 24} ${medallaNodo.y - 12} ${medallaNodo.x} ${medallaNodo.y}`}
                fill="none"
                strokeWidth={1.6}
                className="stroke-[#C8BFA9] dark:stroke-[#4A4338]"
              />
            </>
          )}

          {/* Cordón vertical inferior desde la medalla hasta la cruz */}
          {medallaNodo && cruzNodo && (
            <line
              x1={medallaNodo.x}
              y1={medallaNodo.y + 13}
              x2={cruzNodo.x}
              y2={cruzNodo.y - 20}
              strokeWidth={1.6}
              className="stroke-[#C8BFA9] dark:stroke-[#4A4338]"
            />
          )}

          {/* Números romanos discretos junto a cada misterio */}
          {geometria.etiquetasDecenas.map((etiqueta) => {
            const esDecenaActiva = pasoActual.decena === etiqueta.decena;
            return (
              <text
                key={etiqueta.decena}
                x={etiqueta.x}
                y={etiqueta.y + 4}
                textAnchor="middle"
                className={`pointer-events-none font-serif text-[12px] font-semibold transition-colors ${
                  esDecenaActiva
                    ? 'fill-[#B08D57] dark:fill-[#D4B277]'
                    : 'fill-[#8E897E] dark:fill-[#787166]'
                }`}
              >
                {etiqueta.romano}
              </text>
            );
          })}

          {/* Centro contemplativo de la corona */}
          <g className="pointer-events-none">
            <text
              x={geometria.centroCoronaX}
              y={geometria.centroCoronaY - 16}
              textAnchor="middle"
              className="font-sans text-[11px] font-medium tracking-wide fill-[#87652D] dark:fill-[#D4B277]"
            >
              {grupo.nombre}
            </text>
            <text
              x={geometria.centroCoronaX}
              y={geometria.centroCoronaY + 6}
              textAnchor="middle"
              className="font-serif text-[16px] font-semibold fill-[#1F2421] dark:fill-[#EDE8DF]"
            >
              {pasoActual.etiquetaCorta}
            </text>
            <text
              x={geometria.centroCoronaX}
              y={geometria.centroCoronaY + 26}
              textAnchor="middle"
              className="font-sans text-[11px] tabular-nums fill-[#525753] dark:fill-[#AEA79B]"
            >
              Paso {pasoActualIndice + 1} de {pasos.length}
            </text>
          </g>

          {/* Todas las 67 cuentas y estaciones interactivas */}
          {geometria.nodos.map(renderNodo)}
        </svg>
      </div>

      {/* Leyenda visual limpia sin cápsulas */}
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-[#E7E2D8] pt-3 text-xs text-[#525753] dark:border-[#332F29] dark:text-[#AEA79B]">
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-full border border-[#B08D57] bg-[#FAF8F5] dark:bg-[#1E1C19]"
          />
          <span>Pendiente</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-full bg-[#1E3A5F] dark:bg-[#3D6699]"
          />
          <span>Rezada</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-full bg-[#B08D57] ring-2 ring-[#B08D57]/30 dark:bg-[#D4B277]"
          />
          <span>Actual</span>
        </span>
      </div>
      <p className="text-center text-[11px] text-[#78746B] dark:text-[#8E877C]">
        Toca o haz clic en cualquier cuenta del Rosario para saltar directamente a ese paso.
      </p>
    </div>
  );
}
