import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Bookmark, Search, Trash2, X } from 'lucide-react';
import {
  GRUPOS_BIBLICOS_META,
  type GrupoBiblico,
  type LibroMeta,
  type MarcadorBiblico,
  type TestamentoId,
} from '../../types/biblia';
import { filtrarLibrosPorTexto, formatearCitaBiblica } from '../../utils/parseCitaBiblica';

interface DrawerMarcadoresProps {
  abierto: boolean;
  marcadores: MarcadorBiblico[];
  onCerrar: () => void;
  onIrAMarcador: (marcador: MarcadorBiblico) => void;
  onEliminarMarcador: (id: string) => void;
}

export function DrawerMarcadores({
  abierto,
  marcadores,
  onCerrar,
  onIrAMarcador,
  onEliminarMarcador,
}: DrawerMarcadoresProps) {
  return (
    <AnimatePresence>
      {abierto && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-drawer-marcadores"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onCerrar}
            className="absolute inset-0 bg-black/40"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-full w-full max-w-md flex-col border-l border-[#E7E2D8] bg-[#FAF8F5] shadow-xl dark:border-[#332F29] dark:bg-[#191714]"
          >
            <header className="flex items-center justify-between border-b border-[#E7E2D8] px-5 py-4 dark:border-[#332F29]">
              <div className="flex items-center gap-2">
                <Bookmark
                  className="h-4 w-4 text-[#87652D] dark:text-[#D4B277]"
                  aria-hidden="true"
                />
                <h2
                  id="titulo-drawer-marcadores"
                  className="font-serif text-lg font-semibold text-[#1F2421] dark:text-[#EDE8DF]"
                >
                  Marcadores
                </h2>
              </div>
              <button
                type="button"
                onClick={onCerrar}
                aria-label="Cerrar marcadores"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#525753] hover:bg-[#E7E2D8]/50 hover:text-[#1F2421] dark:text-[#AEA79B] dark:hover:bg-[#26231F]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto p-5">
              {marcadores.length === 0 ? (
                <div className="rounded-md border border-[#E7E2D8] bg-white p-6 text-center text-sm text-[#525753] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]">
                  Aún no has guardado marcadores. Pulsa el icono de marcador dentro de cualquier
                  capítulo para volver a él fácilmente.
                </div>
              ) : (
                <ul className="space-y-2.5">
                  {marcadores.map((m) => (
                    <li
                      key={m.id}
                      className="flex items-center justify-between gap-3 rounded-md border border-[#E7E2D8] bg-white p-3.5 transition-colors hover:border-[#B08D57] dark:border-[#332F29] dark:bg-[#1E1C19] dark:hover:border-[#D4B277]/70"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onIrAMarcador(m);
                          onCerrar();
                        }}
                        className="flex-1 text-left"
                      >
                        <p className="font-serif text-base font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                          {m.libroNombre}
                        </p>
                        <p className="text-xs font-medium tabular-nums text-[#87652D] dark:text-[#D4B277]">
                          {formatearCitaBiblica(m)}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onEliminarMarcador(m.id)}
                        aria-label={`Eliminar marcador ${formatearCitaBiblica(m)}`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-[#525753] hover:bg-[#6E2C2C]/10 hover:text-[#6E2C2C] dark:text-[#AEA79B] dark:hover:text-[#DF9A9A]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}

interface DrawerCatalogoProps {
  abierto: boolean;
  catalogo: LibroMeta[];
  libroActualId?: string;
  onCerrar: () => void;
  onSeleccionarLibro: (libro: LibroMeta) => void;
}

export function DrawerCatalogo({
  abierto,
  catalogo,
  libroActualId,
  onCerrar,
  onSeleccionarLibro,
}: DrawerCatalogoProps) {
  const [testamento, setTestamento] = useState<TestamentoId>('AT');
  const [grupo, setGrupo] = useState<GrupoBiblico | 'todos'>('todos');
  const [busqueda, setBusqueda] = useState('');

  const gruposDelTestamento = useMemo(
    () => GRUPOS_BIBLICOS_META.filter((g) => g.testamento === testamento),
    [testamento]
  );

  const librosVisibles = useMemo(() => {
    const porTexto = filtrarLibrosPorTexto(catalogo, busqueda);
    if (busqueda.trim()) return porTexto;
    return porTexto.filter(
      (l) => l.testamento === testamento && (grupo === 'todos' || l.grupo === grupo)
    );
  }, [catalogo, busqueda, testamento, grupo]);

  return (
    <AnimatePresence>
      {abierto && (
        <div
          className="fixed inset-0 z-50 flex justify-start"
          role="dialog"
          aria-modal="true"
          aria-labelledby="titulo-drawer-catalogo"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onCerrar}
            className="absolute inset-0 bg-black/40"
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-full w-full max-w-md flex-col border-r border-[#E7E2D8] bg-[#FAF8F5] shadow-xl dark:border-[#332F29] dark:bg-[#191714]"
          >
            <header className="space-y-3 border-b border-[#E7E2D8] px-5 py-4 dark:border-[#332F29]">
              <div className="flex items-center justify-between">
                <h2
                  id="titulo-drawer-catalogo"
                  className="font-serif text-lg font-semibold text-[#1F2421] dark:text-[#EDE8DF]"
                >
                  73 libros del canon católico
                </h2>
                <button
                  type="button"
                  onClick={onCerrar}
                  aria-label="Cerrar índice de libros"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#525753] hover:bg-[#E7E2D8]/50 hover:text-[#1F2421] dark:text-[#AEA79B] dark:hover:bg-[#26231F]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525753] dark:text-[#AEA79B]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Filtrar libro o alias..."
                  className="min-h-[40px] w-full rounded-md border border-[#E7E2D8] bg-white pl-9 pr-3 text-sm text-[#1F2421] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]"
                />
              </div>

              {!busqueda.trim() && (
                <>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'AT', label: 'Antiguo Testamento (46)' },
                        { id: 'NT', label: 'Nuevo Testamento (27)' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setTestamento(t.id);
                          setGrupo('todos');
                        }}
                        className={`min-h-[36px] rounded-md border px-2 py-1.5 text-xs font-medium transition-colors ${
                          testamento === t.id
                            ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white dark:border-[#D4B277] dark:bg-[#D4B277] dark:text-[#151412]'
                            : 'border-[#E7E2D8] bg-white text-[#525753] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => setGrupo('todos')}
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                        grupo === 'todos'
                          ? 'border-[#87652D] bg-[#87652D] text-white dark:border-[#D4B277] dark:bg-[#D4B277] dark:text-[#151412]'
                          : 'border-[#E7E2D8] bg-white text-[#525753] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]'
                      }`}
                    >
                      Todos
                    </button>
                    {gruposDelTestamento.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setGrupo(g.id)}
                        className={`rounded-md border px-2.5 py-1 text-[11px] font-medium ${
                          grupo === g.id
                            ? 'border-[#87652D] bg-[#87652D] text-white dark:border-[#D4B277] dark:bg-[#D4B277] dark:text-[#151412]'
                            : 'border-[#E7E2D8] bg-white text-[#525753] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]'
                        }`}
                      >
                        {g.etiquetaCorta}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </header>

            <div className="flex-1 overflow-y-auto p-4">
              <ul className="grid grid-cols-1 gap-2">
                {librosVisibles.map((libro) => {
                  const activo = libro.id === libroActualId;
                  return (
                    <li key={libro.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSeleccionarLibro(libro);
                          onCerrar();
                        }}
                        className={`flex w-full items-center justify-between gap-3 rounded-md border px-3.5 py-2.5 text-left transition-colors ${
                          activo
                            ? 'border-[#1E3A5F] bg-[#1E3A5F]/5 dark:border-[#D4B277] dark:bg-[#D4B277]/10'
                            : 'border-[#E7E2D8] bg-white hover:border-[#B08D57] dark:border-[#332F29] dark:bg-[#1E1C19]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-serif text-sm font-semibold text-[#1E3A5F] dark:text-[#D4B277]">
                              {libro.abreviatura}
                            </span>
                            <span className="truncate text-sm font-medium text-[#1F2421] dark:text-[#EDE8DF]">
                              {libro.nombre}
                            </span>
                          </div>
                          {libro.subtituloClasico && (
                            <p className="truncate text-[11px] text-[#87652D] dark:text-[#D4B277]/90">
                              {libro.subtituloClasico}
                            </p>
                          )}
                        </div>
                        <span className="shrink-0 text-xs tabular-nums text-[#8E897E] dark:text-[#8E877C]">
                          {libro.cantidadCapitulos} cap.
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
