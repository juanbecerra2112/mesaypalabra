import {
  DECLARACION_PROYECTO,
  FUENTES_OFICIALES,
  LEYENDA_NATURALEZA,
} from '../data/fuentes';
import type { NaturalezaFuente } from '../types/content';
import { EtiquetaFuente } from '../components/EtiquetaFuente';

const TIPOS_FUENTE: NaturalezaFuente[] = [
  'escritura',
  'liturgia',
  'doctrina',
  'norma',
  'devocion',
];

export function ProyectoSeccion() {
  return (
    <div className="space-y-12">
      {/* Declaración de origen y propósito */}
      <section className="space-y-4 border-b border-[#E7E2D8] pb-8 dark:border-[#332F29]">
        <p className="text-xs font-medium tracking-wider text-[#B08D57] dark:text-[#D4B277]">
          Transparencia editorial · Proyecto independiente y sin fines de lucro
        </p>
        <h1 className="font-serif text-3xl font-semibold text-[#1F2421] sm:text-4xl dark:text-[#EDE8DF]">
          Sobre Mesa y Palabra y sus fuentes oficiales
        </h1>
        <p className="max-w-3xl font-serif text-lg leading-relaxed text-[#383D3A] dark:text-[#CFC9BE]">
          {DECLARACION_PROYECTO.resumenPortada}
        </p>
      </section>

      {/* Criterios editoriales */}
      <section aria-labelledby="titulo-criterios" className="space-y-6">
        <h2
          id="titulo-criterios"
          className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]"
        >
          Criterios editoriales de fidelidad y neutralidad
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          {DECLARACION_PROYECTO.principiosEditoriales.map((principio, idx) => (
            <article
              key={principio.titulo}
              className="space-y-2 rounded-md border border-[#E7E2D8] bg-white p-6 dark:border-[#332F29] dark:bg-[#1E1C19]"
            >
              <p className="font-serif text-xs tabular-nums text-[#87652D] dark:text-[#D4B277]">
                0{idx + 1}.
              </p>
              <h3 className="font-serif text-lg font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                {principio.titulo}
              </h3>
              <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                {principio.descripcion}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Cómo distinguimos cada tipo de contenido */}
      <section aria-labelledby="titulo-distincion" className="space-y-5">
        <div className="space-y-1">
          <h2
            id="titulo-distincion"
            className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]"
          >
            Cómo distinguimos Liturgia, Doctrina, Norma y Devoción
          </h2>
          <p className="text-sm text-[#525753] dark:text-[#AEA79B]">
            Para evitar confusiones, cada ficha y sección lleva una señalización tipográfica clara
            según la naturaleza de su fuente.
          </p>
        </div>

        <div className="divide-y divide-[#E7E2D8] rounded-md border border-[#E7E2D8] bg-white dark:divide-[#332F29] dark:border-[#332F29] dark:bg-[#1E1C19]">
          {TIPOS_FUENTE.map((tipo) => {
            const info = LEYENDA_NATURALEZA[tipo];
            return (
              <div
                key={tipo}
                className="flex flex-col gap-2 p-5 sm:flex-row sm:items-baseline sm:justify-between"
              >
                <div className="sm:w-64 shrink-0">
                  <EtiquetaFuente naturaleza={tipo} />
                </div>
                <p className="flex-1 text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                  {info.descripcion}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Listado de documentos oficiales utilizados */}
      <section aria-labelledby="titulo-documentos" className="space-y-6">
        <div className="space-y-1">
          <h2
            id="titulo-documentos"
            className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]"
          >
            Documentos oficiales de referencia
          </h2>
          <p className="text-sm text-[#525753] dark:text-[#AEA79B]">
            Todos los textos, numerales y cánones de Mesa y Palabra provienen de estas fuentes
            aprobadas por la Iglesia Católica.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {FUENTES_OFICIALES.map((fuente) => (
            <article
              key={fuente.id}
              className="flex flex-col justify-between space-y-4 rounded-md border border-[#E7E2D8] bg-white p-6 dark:border-[#332F29] dark:bg-[#1E1C19]"
            >
              <div className="space-y-2.5">
                <EtiquetaFuente
                  naturaleza={fuente.naturaleza}
                  referencia={`Formato de cita: ${fuente.ejemploCita}`}
                />
                <h3 className="font-serif text-xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                  {fuente.titulo}
                </h3>
                <p className="text-xs text-[#87652D] dark:text-[#D4B277]">
                  {fuente.autoridad}
                </p>
                <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                  {fuente.descripcion}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
