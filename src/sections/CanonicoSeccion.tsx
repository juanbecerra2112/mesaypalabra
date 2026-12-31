import { useMemo, useState } from 'react';
import { Scale, Search } from 'lucide-react';
import { AVISO_FORMATIVO_CANONICO, FICHAS_CANONICAS } from '../data/canonico';
import { filtrarFichasCanonicas } from '../utils/searchAndFilter';
import { EtiquetaFuente } from '../components/EtiquetaFuente';

export function CanonicoSeccion() {
  const [consulta, setConsulta] = useState('');

  const fichasFiltradas = useMemo(
    () => filtrarFichasCanonicas(FICHAS_CANONICAS, consulta),
    [consulta]
  );

  return (
    <div className="space-y-10">
      {/* Encabezado */}
      <section className="space-y-4 border-b border-[#E7E2D8] pb-8 dark:border-[#332F29]">
        <EtiquetaFuente
          naturaleza="norma"
          referencia="Código de Derecho Canónico (1983)"
        />
        <h1 className="font-serif text-3xl font-semibold text-[#1F2421] sm:text-4xl dark:text-[#EDE8DF]">
          Derecho Canónico en la vida cotidiana
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
          El Derecho Canónico ordena la vida común de la Iglesia para servir a la comunión y a la
          salvación de las almas (can. 1752). Aquí explicamos con lenguaje claro cómo funcionan la
          parroquia, los sacramentos y los derechos y deberes de los fieles.
        </p>

        {/* Aviso aclaratorio obligatorio de carácter formativo */}
        <div
          role="note"
          aria-label={AVISO_FORMATIVO_CANONICO.titulo}
          className="mt-4 flex items-start gap-3 rounded-md border border-[#E7E2D8] bg-[#F3EFE8] p-5 text-sm leading-relaxed text-[#383D3A] dark:border-[#332F29] dark:bg-[#1B1916] dark:text-[#CFC9BE]"
        >
          <Scale
            className="mt-0.5 h-5 w-5 shrink-0 text-[#365344] dark:text-[#96BFA8]"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <p className="font-medium text-[#1F2421] dark:text-[#EDE8DF]">
              {AVISO_FORMATIVO_CANONICO.titulo}
            </p>
            <p className="text-xs leading-relaxed text-[#525753] dark:text-[#AEA79B]">
              {AVISO_FORMATIVO_CANONICO.texto}
            </p>
          </div>
        </div>
      </section>

      {/* Buscador */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <label htmlFor="buscador-canonico" className="sr-only">
            Buscar tema o canon
          </label>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525753] dark:text-[#AEA79B]"
            aria-hidden="true"
          />
          <input
            id="buscador-canonico"
            type="search"
            value={consulta}
            onChange={(e) => setConsulta(e.target.value)}
            placeholder="Buscar (ej. parroquia, bautismo, matrimonio, can. 515)..."
            className="min-h-[44px] w-full rounded-md border border-[#E7E2D8] bg-white pl-10 pr-4 text-sm text-[#1F2421] placeholder:text-[#78746B] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]"
          />
        </div>
        <p className="text-xs tabular-nums text-[#525753] dark:text-[#AEA79B]">
          Mostrando {fichasFiltradas.length} de {FICHAS_CANONICAS.length} guías canónicas.
        </p>
      </section>

      {/* Fichas canónicas */}
      {fichasFiltradas.length === 0 ? (
        <div className="rounded-md border border-[#E7E2D8] bg-white p-8 text-center dark:border-[#332F29] dark:bg-[#1E1C19]">
          <p className="font-serif text-lg text-[#1F2421] dark:text-[#EDE8DF]">
            No se encontraron resultados para «{consulta}».
          </p>
          <button
            type="button"
            onClick={() => setConsulta('')}
            className="mt-3 text-sm font-medium text-[#1E3A5F] underline dark:text-[#8FB2DE]"
          >
            Ver todas las fichas
          </button>
        </div>
      ) : (
        <section className="space-y-6">
          {fichasFiltradas.map((ficha) => (
            <article
              key={ficha.id}
              className="rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]"
            >
              <header className="space-y-2 border-b border-[#E7E2D8] pb-4 dark:border-[#332F29]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <EtiquetaFuente
                    naturaleza="norma"
                    referencia={`${ficha.canonPrincipal} · ${ficha.canonesRelacionados.join(', ')}`}
                  />
                  <span className="text-xs text-[#525753] dark:text-[#AEA79B]">
                    {ficha.area}
                  </span>
                </div>
                <h2 className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                  {ficha.titulo}
                </h2>
              </header>

              <div className="mt-5 grid gap-6 md:grid-cols-2">
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold tracking-wide text-[#525753] dark:text-[#AEA79B]">
                    Qué establece el Código
                  </h3>
                  <p className="text-sm leading-relaxed text-[#383D3A] dark:text-[#CFC9BE]">
                    {ficha.explicacionClara}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold tracking-wide text-[#525753] dark:text-[#AEA79B]">
                    Cómo se aplica en la vida parroquial
                  </h3>
                  <p className="text-sm leading-relaxed text-[#383D3A] dark:text-[#CFC9BE]">
                    {ficha.aplicacionPractica}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
