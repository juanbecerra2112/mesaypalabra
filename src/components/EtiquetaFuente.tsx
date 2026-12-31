import { LEYENDA_NATURALEZA } from '../data/fuentes';
import type { NaturalezaFuente } from '../types/content';

interface EtiquetaFuenteProps {
  naturaleza: NaturalezaFuente;
  referencia?: string;
  claseExtra?: string;
}

/**
 * Muestra la naturaleza editorial de una fuente (Liturgia, Doctrina, Norma, Devoción o Escritura)
 * como texto tipográfico limpio y sin cápsulas ("zero-pill"), acompañado de su cita exacta.
 */
export function EtiquetaFuente({
  naturaleza,
  referencia,
  claseExtra = '',
}: EtiquetaFuenteProps) {
  const info = LEYENDA_NATURALEZA[naturaleza];

  return (
    <div
      className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-medium tracking-wide ${claseExtra}`}
    >
      <span
        className={`inline-flex items-center gap-1.5 ${info.colorTextoLight} ${info.colorTextoDark}`}
      >
        <span
          aria-hidden="true"
          className={`inline-block h-1.5 w-1.5 shrink-0 ${info.colorPuntoLight} ${info.colorPuntoDark}`}
        />
        <span>{info.etiqueta}</span>
      </span>
      {referencia && (
        <>
          <span
            aria-hidden="true"
            className="text-[#8E897E] dark:text-[#787166]"
          >
            ·
          </span>
          <span className="font-sans tabular-nums text-[#525753] dark:text-[#AEA79B]">
            {referencia}
          </span>
        </>
      )}
    </div>
  );
}
