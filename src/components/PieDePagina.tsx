import { DECLARACION_PROYECTO, LEYENDA_NATURALEZA } from '../data/fuentes';
import type { NaturalezaFuente, SeccionId } from '../types/content';
import { ENLACES_NAVEGACION } from './EncabezadoPrincipal';

interface PieDePaginaProps {
  onCambiarSeccion: (seccion: SeccionId) => void;
}

const ORDEN_LEYENDA: NaturalezaFuente[] = ['liturgia', 'doctrina', 'norma', 'devocion'];

export function PieDePagina({ onCambiarSeccion }: PieDePaginaProps) {
  const irA = (id: SeccionId) => {
    onCambiarSeccion(id);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <footer className="mt-16 border-t border-[#E7E2D8] bg-[#F3EFE8]/70 dark:border-[#332F29] dark:bg-[#1B1916]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Identidad y transparencia */}
          <div className="md:col-span-5 space-y-3">
            <p className="font-serif text-lg font-semibold text-[#1E3A5F] dark:text-[#EDE8DF]">
              {DECLARACION_PROYECTO.nombre}
            </p>
            <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
              Iniciativa personal, gratuita y sin fines de lucro creada por un laico católico para
              facilitar la lectura serena de la Escritura, la oración y las fuentes oficiales de la
              Iglesia, sin sesgos ni opiniones particulares presentadas como doctrina.
            </p>
          </div>

          {/* Leyenda editorial de distinción de fuentes */}
          <div className="md:col-span-4 space-y-3">
            <h2 className="font-sans text-xs font-semibold tracking-wide text-[#525753] dark:text-[#AEA79B]">
              Distinción de fuentes en este sitio
            </h2>
            <ul className="space-y-2 text-xs text-[#525753] dark:text-[#AEA79B]">
              {ORDEN_LEYENDA.map((tipo) => {
                const item = LEYENDA_NATURALEZA[tipo];
                return (
                  <li key={tipo} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className={`mt-1.5 inline-block h-1.5 w-1.5 shrink-0 ${item.colorPuntoLight} ${item.colorPuntoDark}`}
                    />
                    <span>
                      <strong className={`font-medium ${item.colorTextoLight} ${item.colorTextoDark}`}>
                        {item.etiqueta}:
                      </strong>{' '}
                      {item.descripcion}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Secciones */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="font-sans text-xs font-semibold tracking-wide text-[#525753] dark:text-[#AEA79B]">
              Secciones
            </h2>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm md:grid-cols-1">
              {ENLACES_NAVEGACION.map((enlace) => (
                <li key={enlace.id}>
                  <button
                    type="button"
                    onClick={() => irA(enlace.id)}
                    className="text-left text-[#525753] transition-colors hover:text-[#1E3A5F] dark:text-[#AEA79B] dark:hover:text-[#D4B277]"
                  >
                    {enlace.etiquetaCompleta}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[#E7E2D8] pt-6 text-xs text-[#525753] sm:flex-row sm:items-center sm:justify-between dark:border-[#332F29] dark:text-[#AEA79B]">
          <p>Mesa y Palabra · Acceso libre y gratuito · Sin publicidad ni fines comerciales.</p>
          <p>El contenido de Derecho Canónico tiene carácter exclusivamente formativo.</p>
        </div>
      </div>
    </footer>
  );
}
