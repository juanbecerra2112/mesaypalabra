import { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import type { SeccionId, TamanoFuente, TemaLectura } from '../types/content';

interface EncabezadoPrincipalProps {
  seccionActiva: SeccionId;
  onCambiarSeccion: (seccion: SeccionId) => void;
  tamanoFuente: TamanoFuente;
  onCambiarTamanoFuente: (tamano: TamanoFuente) => void;
  tema: TemaLectura;
  onAlternarTema: () => void;
}

export const ENLACES_NAVEGACION: { id: SeccionId; etiquetaCorta: string; etiquetaCompleta: string }[] = [
  { id: 'inicio', etiquetaCorta: 'Inicio', etiquetaCompleta: 'Inicio' },
  { id: 'rosario', etiquetaCorta: 'Rosario', etiquetaCompleta: 'Santo Rosario' },
  { id: 'liturgia-horas', etiquetaCorta: 'Horas', etiquetaCompleta: 'Liturgia de las Horas' },
  { id: 'lecturas', etiquetaCorta: 'Lecturas', etiquetaCompleta: 'Lecturas del día' },
  { id: 'biblia', etiquetaCorta: 'Biblia', etiquetaCompleta: 'Sagrada Escritura (73 libros)' },
  { id: 'liturgia', etiquetaCorta: 'Liturgia', etiquetaCompleta: 'Liturgia y Altar' },
  { id: 'catecismo', etiquetaCorta: 'Catecismo', etiquetaCompleta: 'Catecismo y Fe' },
  { id: 'canonico', etiquetaCorta: 'Canónico', etiquetaCompleta: 'Derecho Canónico' },
  { id: 'proyecto', etiquetaCorta: 'Fuentes', etiquetaCompleta: 'Sobre este proyecto y fuentes' },
];

const OPCIONES_FUENTE: { id: TamanoFuente; etiqueta: string; descripcion: string }[] = [
  { id: 'normal', etiqueta: 'Normal', descripcion: 'Tamaño de lectura normal' },
  { id: 'grande', etiqueta: 'Grande', descripcion: 'Tamaño de lectura grande' },
  { id: 'muy-grande', etiqueta: 'Muy grande', descripcion: 'Tamaño de lectura muy grande' },
];

export function EncabezadoPrincipal({
  seccionActiva,
  onCambiarSeccion,
  tamanoFuente,
  onCambiarTamanoFuente,
  tema,
  onAlternarTema,
}: EncabezadoPrincipalProps) {
  const [menuAbierto, setMenuAbierto] = useState(false);

  const manejarNavegacion = (id: SeccionId) => {
    onCambiarSeccion(id);
    setMenuAbierto(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <>
      {/* Barra superior discreta de accesibilidad de lectura (no fija en móvil para preservar espacio de lectura) */}
      <div
        role="region"
        aria-label="Controles de lectura"
        className="border-b border-[#E7E2D8] bg-[#F3EFE8] text-[#525753] dark:border-[#332F29] dark:bg-[#1B1916] dark:text-[#AEA79B]"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:px-6">
          <p className="hidden text-xs md:block">
            Lectura serena y gratuita · Fuentes oficiales de la Iglesia Católica
          </p>

          <div className="flex w-full items-center justify-between gap-3 md:w-auto md:justify-end">
            {/* Selector de tamaño de letra */}
            <div className="flex items-center gap-2">
              <span className="hidden text-xs sm:inline" id="etiqueta-tamano-letra">
                Letra:
              </span>
              <div
                role="group"
                aria-label="Tamaño de letra"
                className="inline-flex items-center rounded-md border border-[#E7E2D8] bg-[#FAF8F5] p-0.5 dark:border-[#332F29] dark:bg-[#151412]"
              >
                {OPCIONES_FUENTE.map((opcion) => {
                  const activo = tamanoFuente === opcion.id;
                  return (
                    <button
                      key={opcion.id}
                      type="button"
                      onClick={() => onCambiarTamanoFuente(opcion.id)}
                      aria-pressed={activo}
                      aria-label={opcion.descripcion}
                      className={`whitespace-nowrap shrink-0 rounded px-2.5 py-1 text-xs font-medium transition-colors duration-150 ${
                        activo
                          ? 'bg-[#1E3A5F] text-white dark:bg-[#D4B277] dark:text-[#151412]'
                          : 'text-[#525753] hover:text-[#1F2421] dark:text-[#AEA79B] dark:hover:text-[#EDE8DF]'
                      }`}
                    >
                      {opcion.etiqueta}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Alternador de tema Claro pergamino / Oscuro nocturno */}
            <button
              type="button"
              onClick={onAlternarTema}
              aria-label={
                tema === 'claro'
                  ? 'Cambiar a tema oscuro nocturno'
                  : 'Cambiar a tema claro pergamino'
              }
              className="inline-flex whitespace-nowrap shrink-0 items-center gap-1.5 rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-2.5 py-1 text-xs font-medium text-[#1F2421] transition-colors duration-150 hover:border-[#B08D57] dark:border-[#332F29] dark:bg-[#151412] dark:text-[#EDE8DF] dark:hover:border-[#D4B277]"
            >
              {tema === 'claro' ? (
                <>
                  <Moon className="h-3.5 w-3.5 text-[#1E3A5F]" aria-hidden="true" />
                  <span>Oscuro nocturno</span>
                </>
              ) : (
                <>
                  <Sun className="h-3.5 w-3.5 text-[#D4B277]" aria-hidden="true" />
                  <span>Claro pergamino</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Navegación principal sobria y de una sola línea */}
      <header className="sticky top-0 z-30 border-b border-[#E7E2D8] bg-[#FAF8F5]/95 backdrop-blur-sm dark:border-[#332F29] dark:bg-[#151412]/95">
        <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
          {/* Zona 1: Marca en una sola línea sin subtítulos */}
          <button
            type="button"
            onClick={() => manejarNavegacion('inicio')}
            className="font-serif text-xl font-semibold tracking-tight text-[#1E3A5F] whitespace-nowrap shrink-0 transition-opacity hover:opacity-85 dark:text-[#EDE8DF]"
          >
            Mesa y Palabra
          </button>

          {/* Zona 2: Enlaces de navegación limpia en escritorio */}
          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex items-center gap-3.5 xl:gap-5"
          >
            {ENLACES_NAVEGACION.map((enlace) => {
              const activo = seccionActiva === enlace.id;
              return (
                <button
                  key={enlace.id}
                  type="button"
                  onClick={() => manejarNavegacion(enlace.id)}
                  aria-current={activo ? 'page' : undefined}
                  className={`relative whitespace-nowrap shrink-0 py-1.5 text-sm font-medium transition-colors duration-150 ${
                    activo
                      ? 'text-[#1E3A5F] dark:text-[#D4B277]'
                      : 'text-[#525753] hover:text-[#1F2421] dark:text-[#AEA79B] dark:hover:text-[#EDE8DF]'
                  }`}
                >
                  {enlace.etiquetaCorta}
                  {activo && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#1E3A5F] dark:bg-[#D4B277]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zona 3: Acción primaria única en escritorio / Menú en móvil */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => manejarNavegacion('rosario')}
              className="hidden lg:inline-flex whitespace-nowrap shrink-0 items-center rounded-md bg-[#1E3A5F] px-4 py-2 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#162C49] dark:bg-[#D4B277] dark:text-[#151412] dark:hover:bg-[#E0C38E]"
            >
              Rezar hoy
            </button>

            <button
              type="button"
              onClick={() => setMenuAbierto((prev) => !prev)}
              aria-expanded={menuAbierto}
              aria-controls="menu-movil-navegacion"
              aria-label={menuAbierto ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-md border border-[#E7E2D8] px-3 text-sm font-medium text-[#1F2421] lg:hidden dark:border-[#332F29] dark:text-[#EDE8DF]"
            >
              {menuAbierto ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
              <span>Menú</span>
            </button>
          </div>
        </div>

        {/* Panel desplegable móvil */}
        {menuAbierto && (
          <nav
            id="menu-movil-navegacion"
            aria-label="Navegación móvil"
            className="border-t border-[#E7E2D8] bg-[#FAF8F5] px-4 py-3 lg:hidden dark:border-[#332F29] dark:bg-[#151412]"
          >
            <ul className="grid grid-cols-1 divide-y divide-[#E7E2D8]/70 dark:divide-[#332F29]/70">
              {ENLACES_NAVEGACION.map((enlace) => {
                const activo = seccionActiva === enlace.id;
                return (
                  <li key={enlace.id}>
                    <button
                      type="button"
                      onClick={() => manejarNavegacion(enlace.id)}
                      aria-current={activo ? 'page' : undefined}
                      className={`flex min-h-[44px] w-full items-center justify-between py-2.5 text-left text-sm font-medium ${
                        activo
                          ? 'text-[#1E3A5F] dark:text-[#D4B277]'
                          : 'text-[#1F2421] dark:text-[#EDE8DF]'
                      }`}
                    >
                      <span>{enlace.etiquetaCompleta}</span>
                      {activo && (
                        <span className="text-xs text-[#B08D57] dark:text-[#D4B277]">
                          Actual
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </header>
    </>
  );
}
