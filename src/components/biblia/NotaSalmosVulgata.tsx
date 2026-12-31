import { useState } from 'react';
import { Info } from 'lucide-react';
import { equivalenciaSalmoVulgata } from '../../utils/parseCitaBiblica';

interface NotaSalmosVulgataProps {
  salmoActual?: number;
  onIrASalmo?: (numero: number) => void;
}

export function NotaSalmosVulgata({
  salmoActual,
  onIrASalmo,
}: NotaSalmosVulgataProps) {
  const [consulta, setConsulta] = useState(
    salmoActual ? String(salmoActual) : '22'
  );

  const numeroBase = salmoActual ?? (Number.parseInt(consulta, 10) || 22);
  const eqActual = equivalenciaSalmoVulgata(numeroBase);
  const numeroConsulta = Number.parseInt(consulta, 10);
  const eqConsulta =
    Number.isInteger(numeroConsulta) && numeroConsulta >= 1 && numeroConsulta <= 150
      ? equivalenciaSalmoVulgata(numeroConsulta)
      : null;

  return (
    <div className="rounded-md border border-[#B08D57]/40 bg-[#FAF8F5] px-4 py-3.5 text-xs leading-relaxed text-[#525753] dark:border-[#D4B277]/30 dark:bg-[#211E1A] dark:text-[#CFC9BE]">
      <div className="flex items-start gap-2.5">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-[#87652D] dark:text-[#D4B277]"
          aria-hidden="true"
        />
        <div className="flex-1 space-y-2">
          <p>
            <span className="font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
              Numeración de la Vulgata (Torres Amat):
            </span>{' '}
            en esta edición clásica la numeración de muchos salmos va desplazada respecto al
            Leccionario actual y la Biblia Hebrea (por ejemplo, el Salmo 22 equivale al 23 y el 50
            al 51).
            {salmoActual !== undefined && (
              <>
                {' '}
                <strong className="font-medium text-[#87652D] dark:text-[#D4B277]">
                  Salmo {salmoActual} (Vg) → {eqActual.liturgico} (litúrgico/hebreo).
                </strong>
              </>
            )}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <label
              htmlFor="ayudante-salmo-vulgata"
              className="font-medium text-[#1F2421] dark:text-[#EDE8DF]"
            >
              Consultar equivalencia:
            </label>
            <input
              id="ayudante-salmo-vulgata"
              type="number"
              min={1}
              max={150}
              value={consulta}
              onChange={(e) => setConsulta(e.target.value)}
              placeholder="Ej. 22"
              className="h-8 w-20 rounded-md border border-[#E7E2D8] bg-white px-2 text-xs tabular-nums text-[#1F2421] dark:border-[#332F29] dark:bg-[#151412] dark:text-[#EDE8DF]"
            />
            {eqConsulta && (
              <span className="tabular-nums text-[#1F2421] dark:text-[#EDE8DF]">
                Vg <strong>{numeroConsulta}</strong> → Lit./Heb.{' '}
                <strong className="text-[#1E3A5F] dark:text-[#8FB2DE]">
                  {eqConsulta.liturgico}
                </strong>
              </span>
            )}
            {onIrASalmo &&
              Number.isInteger(numeroConsulta) &&
              numeroConsulta >= 1 &&
              numeroConsulta <= 150 && (
                <button
                  type="button"
                  onClick={() => onIrASalmo(numeroConsulta)}
                  className="font-medium text-[#1E3A5F] underline-offset-2 hover:underline dark:text-[#8FB2DE]"
                >
                  Ir al Sal {numeroConsulta}
                </button>
              )}
          </div>
        </div>
      </div>
    </div>
  );
}
