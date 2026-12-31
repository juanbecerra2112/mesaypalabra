import { useMemo, useState } from 'react';
import { BookOpen, Info, Search, X } from 'lucide-react';
import {
  BLOQUES_BIBLICOS,
  EXPLICACION_DEUTEROCANONICOS,
  LIBROS_BIBLIA,
} from '../data/biblia';
import type { BloqueBiblicoId, LibroBiblico, Testamento } from '../types/content';
import { filtrarLibrosBiblia } from '../utils/searchAndFilter';
import { EtiquetaFuente } from '../components/EtiquetaFuente';

export function BibliaSeccion() {
  const [consulta, setConsulta] = useState('');
  const [testamento, setTestamento] = useState<Testamento | 'todos'>('todos');
  const [bloque, setBloque] = useState<BloqueBiblicoId | 'todos'>('todos');
  const [soloDeuterocanonicos, setSoloDeuterocanonicos] = useState(false);
  const [mostrarNotaDeutero, setMostrarNotaDeutero] = useState(false);
  const [libroSeleccionado, setLibroSeleccionado] = useState<LibroBiblico>(LIBROS_BIBLIA[0]);

  const librosFiltrados = useMemo(
    () =>
      filtrarLibrosBiblia(LIBROS_BIBLIA, {
        consulta,
        testamento,
        bloque,
        soloDeuterocanonicos,
      }),
    [consulta, testamento, bloque, soloDeuterocanonicos]
  );

  const bloquesVisibles = useMemo(() => {
    return BLOQUES_BIBLICOS.filter((b) => {
      if (testamento !== 'todos' && b.testamento !== testamento) return false;
      if (bloque !== 'todos' && b.id !== bloque) return false;
      return librosFiltrados.some((l) => l.bloque === b.id);
    });
  }, [librosFiltrados, testamento, bloque]);

  const bloqueDelSeleccionado = BLOQUES_BIBLICOS.find(
    (b) => b.id === libroSeleccionado.bloque
  );

  const limpiarFiltros = () => {
    setConsulta('');
    setTestamento('todos');
    setBloque('todos');
    setSoloDeuterocanonicos(false);
  };

  const seleccionarLibro = (libro: LibroBiblico) => {
    setLibroSeleccionado(libro);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      const panel = document.getElementById('ficha-libro-panel');
      if (panel) {
        panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Encabezado */}
      <section className="space-y-4 border-b border-[#E7E2D8] pb-8 dark:border-[#332F29]">
        <EtiquetaFuente
          naturaleza="escritura"
          referencia="Canon Católico completo · 73 libros (46 AT + 27 NT) · CIC 120"
        />
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-semibold text-[#1F2421] sm:text-4xl dark:text-[#EDE8DF]">
              Sagrada Escritura
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
              Mapa completo de los 73 libros de la Biblia Católica agrupados por bloques temáticos.
              Selecciona cualquier libro para consultar su género literario, tema central y cuándo
              se proclama en la Santa Misa.
            </p>
          </div>

          <button
            type="button"
            aria-expanded={mostrarNotaDeutero}
            onClick={() => setMostrarNotaDeutero((prev) => !prev)}
            className="inline-flex min-h-[42px] items-center gap-2 self-start rounded-md border border-[#E7E2D8] bg-white px-4 py-2 text-xs font-medium text-[#1E3A5F] transition-colors hover:border-[#B08D57] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#D4B277]"
          >
            <Info className="h-4 w-4" aria-hidden="true" />
            <span>¿Qué son los libros deuterocanónicos?</span>
          </button>
        </div>

        {/* Nota histórica desplegable sobre deuterocanónicos */}
        {mostrarNotaDeutero && (
          <div className="rounded-md border border-[#E7E2D8] bg-[#F3EFE8] p-5 text-sm leading-relaxed text-[#383D3A] dark:border-[#332F29] dark:bg-[#1B1916] dark:text-[#CFC9BE]">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <h2 className="font-serif text-base font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                  {EXPLICACION_DEUTEROCANONICOS.titulo}
                </h2>
                <p>{EXPLICACION_DEUTEROCANONICOS.resumen}</p>
                <p className="text-xs text-[#525753] dark:text-[#AEA79B]">
                  {EXPLICACION_DEUTEROCANONICOS.historia}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMostrarNotaDeutero(false)}
                aria-label="Cerrar nota sobre libros deuterocanónicos"
                className="p-1 text-[#525753] hover:text-[#1F2421] dark:text-[#AEA79B]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Barra de búsqueda y filtros */}
      <section aria-label="Filtros de la Biblia Católica" className="space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <label htmlFor="buscador-biblia" className="sr-only">
              Buscar libro por nombre o sigla
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525753] dark:text-[#AEA79B]"
              aria-hidden="true"
            />
            <input
              id="buscador-biblia"
              type="search"
              value={consulta}
              onChange={(e) => setConsulta(e.target.value)}
              placeholder="Buscar por nombre o sigla (ej. Sabiduría, Gn, Mt, Ap)..."
              className="min-h-[44px] w-full rounded-md border border-[#E7E2D8] bg-white pl-10 pr-4 text-sm text-[#1F2421] placeholder:text-[#78746B] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF] dark:placeholder:text-[#8E877C]"
            />
          </div>

          <div
            role="group"
            aria-label="Filtrar por Testamento"
            className="flex flex-wrap items-center gap-2 md:col-span-5"
          >
            {(
              [
                { id: 'todos', label: 'Todos (73)' },
                { id: 'AT', label: 'Antiguo Testamento (46)' },
                { id: 'NT', label: 'Nuevo Testamento (27)' },
              ] as const
            ).map((opt) => {
              const activo = testamento === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={activo}
                  onClick={() => {
                    setTestamento(opt.id);
                    setBloque('todos');
                  }}
                  className={`min-h-[44px] whitespace-nowrap rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                    activo
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white dark:border-[#D4B277] dark:bg-[#D4B277] dark:text-[#151412]'
                      : 'border-[#E7E2D8] bg-white text-[#525753] hover:text-[#1F2421] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center md:col-span-2 md:justify-end">
            <button
              type="button"
              aria-pressed={soloDeuterocanonicos}
              onClick={() => setSoloDeuterocanonicos((prev) => !prev)}
              className={`min-h-[44px] w-full whitespace-nowrap rounded-md border px-3 py-2 text-xs font-medium transition-colors md:w-auto ${
                soloDeuterocanonicos
                  ? 'border-[#87652D] bg-[#87652D] text-white dark:border-[#D4B277] dark:bg-[#D4B277] dark:text-[#151412]'
                  : 'border-[#E7E2D8] bg-white text-[#525753] hover:border-[#B08D57] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]'
              }`}
            >
              Solo deuterocanónicos
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525753] dark:text-[#AEA79B]">
          <p className="tabular-nums">
            Mostrando <strong className="font-semibold text-[#1F2421] dark:text-[#EDE8DF]">{librosFiltrados.length}</strong> de 73 libros · Los libros marcados con <strong className="font-semibold text-[#87652D] dark:text-[#D4B277]">D</strong> son deuterocanónicos.
          </p>
          {(consulta || testamento !== 'todos' || bloque !== 'todos' || soloDeuterocanonicos) && (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="font-medium text-[#1E3A5F] hover:underline dark:text-[#8FB2DE]"
            >
              Restablecer filtros
            </button>
          )}
        </div>
      </section>

      {/* Layout de dos columnas: Mapa de bloques (8 cols) + Ficha didáctica del libro (4 cols) */}
      <div className="grid items-start gap-8 lg:grid-cols-12">
        {/* Mapa de los 73 libros por bloques */}
        <div className="space-y-8 lg:col-span-8">
          {bloquesVisibles.length === 0 ? (
            <div className="rounded-md border border-[#E7E2D8] bg-white p-8 text-center dark:border-[#332F29] dark:bg-[#1E1C19]">
              <p className="font-serif text-lg text-[#1F2421] dark:text-[#EDE8DF]">
                No se encontraron libros con los filtros actuales.
              </p>
              <button
                type="button"
                onClick={limpiarFiltros}
                className="mt-3 text-sm font-medium text-[#1E3A5F] underline dark:text-[#8FB2DE]"
              >
                Ver los 73 libros completos
              </button>
            </div>
          ) : (
            bloquesVisibles.map((bloqueInfo) => {
              const librosDelBloque = librosFiltrados.filter(
                (l) => l.bloque === bloqueInfo.id
              );

              return (
                <section
                  key={bloqueInfo.id}
                  aria-labelledby={`bloque-${bloqueInfo.id}`}
                  className="space-y-3"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E7E2D8] pb-2 dark:border-[#332F29]">
                    <div className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="inline-block h-2.5 w-2.5 shrink-0 rounded-[2px]"
                        style={{ backgroundColor: bloqueInfo.colorIndicadorLight }}
                      />
                      <h2
                        id={`bloque-${bloqueInfo.id}`}
                        className="font-serif text-lg font-semibold text-[#1F2421] dark:text-[#EDE8DF]"
                      >
                        {bloqueInfo.nombre}
                      </h2>
                    </div>
                    <span className="text-xs tabular-nums text-[#525753] dark:text-[#AEA79B]">
                      {bloqueInfo.testamento === 'AT'
                        ? 'Antiguo Testamento'
                        : 'Nuevo Testamento'}{' '}
                      · {librosDelBloque.length}{' '}
                      {librosDelBloque.length === 1 ? 'libro' : 'libros'}
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                    {bloqueInfo.descripcion}
                  </p>

                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4">
                    {librosDelBloque.map((libro) => {
                      const seleccionado = libro.id === libroSeleccionado.id;
                      return (
                        <button
                          key={libro.id}
                          type="button"
                          onClick={() => seleccionarLibro(libro)}
                          aria-pressed={seleccionado}
                          className={`flex flex-col justify-between rounded-md border p-3 text-left transition-colors duration-150 ${
                            seleccionado
                              ? 'border-[#1E3A5F] bg-[#1E3A5F]/5 ring-1 ring-[#1E3A5F] dark:border-[#D4B277] dark:bg-[#D4B277]/10 dark:ring-[#D4B277]'
                              : 'border-[#E7E2D8] bg-white hover:border-[#B08D57] dark:border-[#332F29] dark:bg-[#1E1C19] dark:hover:border-[#D4B277]/70'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1">
                            <span
                              className="font-serif text-base font-semibold"
                              style={{ color: bloqueInfo.colorIndicadorLight }}
                            >
                              <span className="dark:text-[#EDE8DF]">{libro.sigla}</span>
                            </span>
                            <span className="flex items-center gap-1 text-[11px] tabular-nums text-[#8E897E] dark:text-[#8E877C]">
                              {libro.esDeuterocanonico && (
                                <span
                                  title="Libro deuterocanónico"
                                  className="font-semibold text-[#87652D] dark:text-[#D4B277]"
                                >
                                  D
                                </span>
                              )}
                              {libro.tieneAdicionesDeuterocanonicas && (
                                <span
                                  title="Contiene secciones deuterocanónicas"
                                  className="font-semibold text-[#87652D] dark:text-[#D4B277]"
                                >
                                  D*
                                </span>
                              )}
                              <span>{libro.capitulos} cap.</span>
                            </span>
                          </div>
                          <span className="mt-2 line-clamp-2 text-xs font-medium text-[#1F2421] dark:text-[#EDE8DF]">
                            {libro.nombre}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}
        </div>

        {/* Ficha didáctica del libro seleccionado */}
        <aside
          id="ficha-libro-panel"
          aria-labelledby="ficha-libro-titulo"
          className="scroll-mt-20 lg:sticky lg:top-20 lg:col-span-4"
        >
          <div className="space-y-5 rounded-md border border-[#E7E2D8] bg-white p-6 dark:border-[#332F29] dark:bg-[#1E1C19]">
            <div className="space-y-2 border-b border-[#E7E2D8] pb-4 dark:border-[#332F29]">
              <div className="flex items-center justify-between gap-2 text-xs text-[#525753] dark:text-[#AEA79B]">
                <span>
                  {libroSeleccionado.testamento === 'AT'
                    ? 'Antiguo Testamento'
                    : 'Nuevo Testamento'}{' '}
                  · {bloqueDelSeleccionado?.nombre}
                </span>
                <span className="tabular-nums">Libro {libroSeleccionado.orden} de 73</span>
              </div>

              <div className="flex items-baseline justify-between gap-3">
                <h2
                  id="ficha-libro-titulo"
                  className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]"
                >
                  {libroSeleccionado.nombre}
                </h2>
                <span className="font-serif text-base font-semibold text-[#1E3A5F] dark:text-[#D4B277]">
                  {libroSeleccionado.sigla}
                </span>
              </div>

              <div className="space-y-0.5 text-xs tabular-nums text-[#525753] dark:text-[#AEA79B]">
                <p>
                  Extensión: {libroSeleccionado.capitulos}{' '}
                  {libroSeleccionado.capitulos === 1 ? 'capítulo' : 'capítulos'}
                </p>
                <p>
                  Cita destacada:{' '}
                  <span className="font-medium text-[#1F2421] dark:text-[#EDE8DF]">
                    {libroSeleccionado.citaDestacada}
                  </span>
                </p>
              </div>
            </div>

            {(libroSeleccionado.esDeuterocanonico ||
              libroSeleccionado.tieneAdicionesDeuterocanonicas) && (
              <div className="rounded-sm border border-[#B08D57]/35 bg-[#FAF8F5] p-3.5 text-xs leading-relaxed text-[#525753] dark:border-[#D4B277]/35 dark:bg-[#26231F] dark:text-[#CFC9BE]">
                <p className="font-semibold text-[#87652D] dark:text-[#D4B277]">
                  {libroSeleccionado.esDeuterocanonico
                    ? 'Libro deuterocanónico'
                    : 'Con secciones deuterocanónicas'}
                </p>
                <p className="mt-1">{libroSeleccionado.notaDeuterocanonico}</p>
              </div>
            )}

            <dl className="space-y-4 text-sm">
              <div>
                <dt className="text-xs font-semibold tracking-wide text-[#525753] dark:text-[#AEA79B]">
                  Género literario
                </dt>
                <dd className="mt-1 text-[#1F2421] dark:text-[#EDE8DF]">
                  {libroSeleccionado.generoLiterario}
                </dd>
              </div>

              <div className="border-t border-[#E7E2D8]/80 pt-3 dark:border-[#332F29]">
                <dt className="text-xs font-semibold tracking-wide text-[#525753] dark:text-[#AEA79B]">
                  Tema central
                </dt>
                <dd className="mt-1 leading-relaxed text-[#383D3A] dark:text-[#CFC9BE]">
                  {libroSeleccionado.temaCentral}
                </dd>
              </div>

              <div className="border-t border-[#E7E2D8]/80 pt-3 dark:border-[#332F29]">
                <dt className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-[#525753] dark:text-[#AEA79B]">
                  <BookOpen className="h-3.5 w-3.5 text-[#1E3A5F] dark:text-[#D4B277]" aria-hidden="true" />
                  <span>Dónde se lee en la Misa</span>
                </dt>
                <dd className="mt-1 leading-relaxed text-[#383D3A] dark:text-[#CFC9BE]">
                  {libroSeleccionado.dondeSeLeeEnMisa}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
