import { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { FICHAS_CATECISMO, PILARES_CATECISMO } from '../data/catecismo';
import type { PilarCatecismoId } from '../types/content';
import { filtrarFichasCatecismo } from '../utils/searchAndFilter';
import { EtiquetaFuente } from '../components/EtiquetaFuente';

interface CatecismoSeccionProps {
  fichaDestacadaId?: string | null;
  onLimpiarDestacada?: () => void;
}

export function CatecismoSeccion({
  fichaDestacadaId = null,
  onLimpiarDestacada,
}: CatecismoSeccionProps) {
  const [pilarActivo, setPilarActivo] = useState<PilarCatecismoId | 'todos'>('todos');
  const [consulta, setConsulta] = useState('');

  useEffect(() => {
    if (!fichaDestacadaId) return;
    setPilarActivo('todos');
    setConsulta('');
    const el = document.getElementById(`ficha-${fichaDestacadaId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [fichaDestacadaId]);

  const fichasFiltradas = useMemo(
    () => filtrarFichasCatecismo(FICHAS_CATECISMO, pilarActivo, consulta),
    [pilarActivo, consulta]
  );

  return (
    <div className="space-y-10">
      {/* Encabezado */}
      <section className="space-y-4 border-b border-[#E7E2D8] pb-8 dark:border-[#332F29]">
        <EtiquetaFuente
          naturaleza="doctrina"
          referencia="Catecismo de la Iglesia Católica (CIC)"
        />
        <h1 className="font-serif text-3xl font-semibold text-[#1F2421] sm:text-4xl dark:text-[#EDE8DF]">
          Catecismo y Fe
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
          El Catecismo de la Iglesia Católica organiza toda la exposición de la fe en cuatro grandes
          pilares. Explora por parte o busca por tema; cada tarjeta incluye la cita exacta del
          numeral oficial para que puedas consultarlo directamente.
        </p>
      </section>

      {/* Los 4 pilares del Catecismo */}
      <section aria-label="Los cuatro pilares del Catecismo" className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PILARES_CATECISMO.map((pilar) => {
            const seleccionado = pilarActivo === pilar.id;
            return (
              <button
                key={pilar.id}
                type="button"
                aria-pressed={seleccionado}
                onClick={() => {
                  setPilarActivo(seleccionado ? 'todos' : pilar.id);
                  onLimpiarDestacada?.();
                }}
                className={`flex flex-col justify-between rounded-md border p-4 text-left transition-colors duration-150 ${
                  seleccionado
                    ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white dark:border-[#D4B277] dark:bg-[#D4B277] dark:text-[#151412]'
                    : 'border-[#E7E2D8] bg-white text-[#1F2421] hover:border-[#B08D57] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]'
                }`}
              >
                <div className="space-y-1">
                  <span
                    className={`block text-[11px] font-medium ${
                      seleccionado
                        ? 'text-white/80 dark:text-[#151412]/75'
                        : 'text-[#87652D] dark:text-[#D4B277]'
                    }`}
                  >
                    {pilar.parteNumero} · {pilar.rangoNumerales}
                  </span>
                  <h2 className="font-serif text-base font-semibold leading-snug">
                    {pilar.titulo}
                  </h2>
                </div>
                <p
                  className={`mt-2 text-xs leading-relaxed ${
                    seleccionado
                      ? 'text-white/85 dark:text-[#151412]/85'
                      : 'text-[#525753] dark:text-[#AEA79B]'
                  }`}
                >
                  {pilar.subtitulo}
                </p>
              </button>
            );
          })}
        </div>

        {/* Buscador por tema */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-md">
            <label htmlFor="buscador-catecismo" className="sr-only">
              Buscar por tema o numeral del Catecismo
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525753] dark:text-[#AEA79B]"
              aria-hidden="true"
            />
            <input
              id="buscador-catecismo"
              type="search"
              value={consulta}
              onChange={(e) => {
                setConsulta(e.target.value);
                onLimpiarDestacada?.();
              }}
              placeholder="Buscar por tema o numeral (ej. Eucaristía, CIC 1324, oración)..."
              className="min-h-[44px] w-full rounded-md border border-[#E7E2D8] bg-white pl-10 pr-4 text-sm text-[#1F2421] placeholder:text-[#78746B] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]"
            />
          </div>

          <div className="flex items-center gap-3 text-xs text-[#525753] dark:text-[#AEA79B]">
            <span className="tabular-nums">
              {fichasFiltradas.length}{' '}
              {fichasFiltradas.length === 1 ? 'ficha doctrinal' : 'fichas doctrinales'}
            </span>
            {(pilarActivo !== 'todos' || consulta) && (
              <button
                type="button"
                onClick={() => {
                  setPilarActivo('todos');
                  setConsulta('');
                }}
                className="font-medium text-[#1E3A5F] hover:underline dark:text-[#8FB2DE]"
              >
                Ver los 4 pilares
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Tarjetas de fichas del Catecismo */}
      {fichasFiltradas.length === 0 ? (
        <div className="rounded-md border border-[#E7E2D8] bg-white p-8 text-center dark:border-[#332F29] dark:bg-[#1E1C19]">
          <p className="font-serif text-lg text-[#1F2421] dark:text-[#EDE8DF]">
            No hay fichas que coincidan con «{consulta}».
          </p>
          <button
            type="button"
            onClick={() => {
              setConsulta('');
              setPilarActivo('todos');
            }}
            className="mt-3 text-sm font-medium text-[#1E3A5F] underline dark:text-[#8FB2DE]"
          >
            Mostrar todas las fichas
          </button>
        </div>
      ) : (
        <section className="space-y-6">
          {fichasFiltradas.map((ficha) => {
            const pilarInfo = PILARES_CATECISMO.find((p) => p.id === ficha.pilar);
            const destacada = ficha.id === fichaDestacadaId;
            return (
              <article
                id={`ficha-${ficha.id}`}
                key={ficha.id}
                className={`rounded-md border bg-white p-6 sm:p-8 transition-colors dark:bg-[#1E1C19] ${
                  destacada
                    ? 'border-[#1E3A5F] ring-1 ring-[#1E3A5F] dark:border-[#D4B277] dark:ring-[#D4B277]'
                    : 'border-[#E7E2D8] dark:border-[#332F29]'
                }`}
              >
                <header className="space-y-2 border-b border-[#E7E2D8] pb-4 dark:border-[#332F29]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <EtiquetaFuente
                      naturaleza="doctrina"
                      referencia={`${ficha.citaExacta} · ${ficha.citasComplementarias.join(', ')}`}
                    />
                    <span className="text-xs text-[#525753] dark:text-[#AEA79B]">
                      {pilarInfo?.parteNumero}: {pilarInfo?.titulo}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                    {ficha.titulo}
                  </h2>
                </header>

                <blockquote className="my-5 max-w-prose border-y border-[#E7E2D8]/80 py-4 font-serif text-base italic leading-relaxed text-[#1F2421] dark:border-[#332F29] dark:text-[#EDE8DF]">
                  «{ficha.extractoFiel}»
                  <footer className="mt-2 font-sans text-xs not-italic font-medium text-[#6E2C2C] dark:text-[#DF9A9A]">
                    — Catecismo de la Iglesia Católica, {ficha.citaExacta}
                  </footer>
                </blockquote>

                <div className="grid gap-5 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-semibold tracking-wide text-[#525753] dark:text-[#AEA79B]">
                      Explicación pedagógica
                    </h3>
                    <p className="text-sm leading-relaxed text-[#383D3A] dark:text-[#CFC9BE]">
                      {ficha.explicacionPedagogica}
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-semibold tracking-wide text-[#525753] dark:text-[#AEA79B]">
                      En la vida cotidiana
                    </h3>
                    <p className="text-sm leading-relaxed text-[#383D3A] dark:text-[#CFC9BE]">
                      {ficha.relacionVidaCotidiana}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
