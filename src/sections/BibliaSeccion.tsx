import { useState } from 'react';
import { Info, X } from 'lucide-react';
import { EXPLICACION_DEUTEROCANONICOS } from '../data/biblia';
import { EtiquetaFuente } from '../components/EtiquetaFuente';
import { BibliaView } from '../components/BibliaView';

export function BibliaSeccion() {
  const [mostrarNotaDeutero, setMostrarNotaDeutero] = useState(false);

  return (
    <div className="space-y-8">
      {/* Encabezado editorial de la sección */}
      <section className="space-y-4 border-b border-[#E7E2D8] pb-6 dark:border-[#332F29]">
        <EtiquetaFuente
          naturaleza="escritura"
          referencia="Canon Católico · 73 libros (46 AT + 27 NT) · Félix Torres Amat"
        />
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-semibold text-[#1F2421] sm:text-4xl dark:text-[#EDE8DF]">
              Sagrada Escritura
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
              Explora los 73 libros de la Biblia Católica, busca citas directas o abre cualquier
              capítulo en la edición de dominio público de Félix Torres Amat.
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

      <BibliaView />
    </div>
  );
}
