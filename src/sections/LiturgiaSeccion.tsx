import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import {
  FICHAS_LITURGIA,
  IMAGEN_CALIZ_PATENA,
  IMAGEN_MISAL_LECCIONARIO,
  SUBCATEGORIAS_LITURGIA,
} from '../data/liturgia';
import type { SubcategoriaLiturgia } from '../types/content';
import { filtrarFichasLiturgia } from '../utils/searchAndFilter';
import { EtiquetaFuente } from '../components/EtiquetaFuente';
import { ImagenEditorial } from '../components/ImagenEditorial';

export function LiturgiaSeccion() {
  const [subcategoria, setSubcategoria] = useState<SubcategoriaLiturgia | 'todas'>('todas');
  const [consulta, setConsulta] = useState('');

  const fichasFiltradas = useMemo(
    () => filtrarFichasLiturgia(FICHAS_LITURGIA, subcategoria, consulta),
    [subcategoria, consulta]
  );

  return (
    <div className="space-y-10">
      {/* Encabezado */}
      <section className="space-y-4 border-b border-[#E7E2D8] pb-8 dark:border-[#332F29]">
        <EtiquetaFuente
          naturaleza="liturgia"
          referencia="Instrucción General del Misal Romano (IGMR)"
        />
        <h1 className="font-serif text-3xl font-semibold text-[#1F2421] sm:text-4xl dark:text-[#EDE8DF]">
          Liturgia y Altar: lo que suele quedar oculto
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
          Desde las bancas de la iglesia muchos gestos, libros, vasos y lienzos del altar pasan
          desapercibidos. Estas fichas explican qué es cada elemento, para qué sirve en la Santa
          Misa y dónde lo regula la Instrucción General del Misal Romano.
        </p>

        {/* Fotografías editoriales de referencia */}
        <div className="grid gap-5 pt-3 sm:grid-cols-2">
          <ImagenEditorial
            src={IMAGEN_MISAL_LECCIONARIO}
            alt="Misal Romano y Leccionario abiertos sobre un ambón de madera con cintas señaladoras"
            pieDeFoto="Fig. 1 — Libros litúrgicos del altar y del ambón (IGMR 118, 349)."
            relacionAspecto="4/3"
          />
          <ImagenEditorial
            src={IMAGEN_CALIZ_PATENA}
            alt="Cáliz dorado, patena con forma y purificador de lino blanco sobre piedra cálida"
            pieDeFoto="Fig. 2 — Cáliz, patena y purificador de lino (IGMR 327–331, 139)."
            relacionAspecto="4/3"
          />
        </div>
      </section>

      {/* Filtros por subcategoría y búsqueda */}
      <section aria-label="Filtrar elementos litúrgicos" className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Subcategorías de Liturgia y Altar" className="flex flex-wrap gap-2">
            {SUBCATEGORIAS_LITURGIA.map((cat) => {
              const activa = subcategoria === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activa}
                  onClick={() => setSubcategoria(cat.id)}
                  className={`min-h-[42px] whitespace-nowrap rounded-md border px-3.5 py-2 text-xs font-medium transition-colors duration-150 sm:text-sm ${
                    activa
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white dark:border-[#D4B277] dark:bg-[#D4B277] dark:text-[#151412]'
                      : 'border-[#E7E2D8] bg-white text-[#525753] hover:text-[#1F2421] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]'
                  }`}
                >
                  {cat.etiqueta}
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-72">
            <label htmlFor="buscador-liturgia" className="sr-only">
              Buscar elemento litúrgico o cita IGMR
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525753] dark:text-[#AEA79B]"
              aria-hidden="true"
            />
            <input
              id="buscador-liturgia"
              type="search"
              value={consulta}
              onChange={(e) => setConsulta(e.target.value)}
              placeholder="Buscar (ej. cáliz, corporal, IGMR)..."
              className="min-h-[42px] w-full rounded-md border border-[#E7E2D8] bg-white pl-10 pr-4 text-sm text-[#1F2421] placeholder:text-[#78746B] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]"
            />
          </div>
        </div>

        <p className="text-xs tabular-nums text-[#525753] dark:text-[#AEA79B]">
          Mostrando {fichasFiltradas.length} de {FICHAS_LITURGIA.length} fichas litúrgicas.
        </p>
      </section>

      {/* Grid de fichas didácticas */}
      {fichasFiltradas.length === 0 ? (
        <div className="rounded-md border border-[#E7E2D8] bg-white p-8 text-center dark:border-[#332F29] dark:bg-[#1E1C19]">
          <p className="font-serif text-lg text-[#1F2421] dark:text-[#EDE8DF]">
            No se encontraron elementos que coincidan con «{consulta}».
          </p>
          <button
            type="button"
            onClick={() => {
              setConsulta('');
              setSubcategoria('todas');
            }}
            className="mt-3 text-sm font-medium text-[#1E3A5F] underline dark:text-[#8FB2DE]"
          >
            Mostrar todas las fichas
          </button>
        </div>
      ) : (
        <section className="grid gap-6 md:grid-cols-2">
          {fichasFiltradas.map((ficha) => (
            <article
              key={ficha.id}
              className="flex flex-col justify-between rounded-md border border-[#E7E2D8] bg-white p-6 dark:border-[#332F29] dark:bg-[#1E1C19]"
            >
              <div className="space-y-4">
                <header className="space-y-2 border-b border-[#E7E2D8] pb-4 dark:border-[#332F29]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <EtiquetaFuente naturaleza="liturgia" referencia={ficha.citaOficial} />
                    <span className="text-xs text-[#87652D] dark:text-[#D4B277]">
                      {ficha.subcategoriaEtiqueta}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                    {ficha.nombre}
                  </h2>
                </header>

                <dl className="space-y-3.5 text-sm leading-relaxed">
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-[#525753] dark:text-[#AEA79B]">
                      Qué es
                    </dt>
                    <dd className="mt-1 text-[#383D3A] dark:text-[#CFC9BE]">{ficha.queEs}</dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-[#525753] dark:text-[#AEA79B]">
                      Para qué se usa en la Misa
                    </dt>
                    <dd className="mt-1 text-[#383D3A] dark:text-[#CFC9BE]">{ficha.usoEnMisa}</dd>
                  </div>
                </dl>
              </div>

              <footer className="mt-5 border-t border-[#E7E2D8]/80 pt-4 text-xs leading-relaxed text-[#525753] dark:border-[#332F29] dark:text-[#AEA79B]">
                <strong className="font-medium text-[#1F2421] dark:text-[#EDE8DF]">
                  Detalle para observar:
                </strong>{' '}
                {ficha.notaObservacion}
              </footer>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
