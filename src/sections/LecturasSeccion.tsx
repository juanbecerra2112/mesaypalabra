import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import { DIAS_LECTURAS, NOTA_LECCIONARIO } from '../data/lecturas';
import { COLOR_LITURGICO_ESTILOS } from '../utils/liturgyCalendar';
import { EtiquetaFuente } from '../components/EtiquetaFuente';
import { MisaDiariaView } from '../components/MisaDiariaView';
import {
  convertirDiaLocalAMisa,
  obtenerFechaHoyLocalISO,
  obtenerMisaDiaria,
  type EstadoCargaMisa,
} from '../services/misaAutoLoader';
import {
  buildFuenteEucaristiaDiaria,
  formatearFechaMisaES,
  type MisaDiaria,
} from '../types/misaDiaria';

interface LecturasSeccionProps {
  onAbrirCatecismo: (fichaId: string) => void;
}

export function LecturasSeccion({ onAbrirCatecismo }: LecturasSeccionProps) {
  const [fecha, setFecha] = useState<string>(() => obtenerFechaHoyLocalISO());
  const [misa, setMisa] = useState<MisaDiaria | null>(null);
  const [cargando, setCargando] = useState<boolean>(true);
  const [estadoCarga, setEstadoCarga] = useState<EstadoCargaMisa>('sin-datos');
  const [origenDatos, setOrigenDatos] = useState<
    'cache' | 'firestore' | 'proxy' | 'local' | 'ninguno'
  >('ninguno');
  const [mensajeEstado, setMensajeEstado] = useState<string | null>(null);
  const [ejemploLocalId, setEjemploLocalId] = useState<string | null>(null);
  const [contadorRecarga, setContadorRecarga] = useState<number>(0);

  const cargarFecha = useCallback(async (fechaObjetivo: string, forzarRed: boolean) => {
    setCargando(true);
    setMensajeEstado(null);
    const res = await obtenerMisaDiaria(fechaObjetivo, { forzarRed });
    return res;
  }, []);

  useEffect(() => {
    let activo = true;
    const forzarRed = contadorRecarga > 0;

    void cargarFecha(fecha, forzarRed).then((res) => {
      if (!activo) return;
      setEstadoCarga(res.estado);
      setMisa(res.misa);
      setOrigenDatos(res.origen);
      setMensajeEstado(res.mensaje ?? null);
      setCargando(false);
    });

    return () => {
      activo = false;
    };
  }, [fecha, contadorRecarga, cargarFecha]);

  const manejarCambioFecha = (nuevaFecha: string) => {
    if (!nuevaFecha) return;
    setEjemploLocalId(null);
    setContadorRecarga(0);
    setFecha(nuevaFecha);
  };

  const manejarRecargar = () => {
    setEjemploLocalId(null);
    setContadorRecarga((prev) => prev + 1);
  };

  const ejemploActual = ejemploLocalId
    ? DIAS_LECTURAS.find((d) => d.id === ejemploLocalId) ?? null
    : null;
  const misaEjemplo = ejemploActual
    ? convertirDiaLocalAMisa(ejemploActual, fecha)
    : null;
  const estiloColorEjemplo = ejemploActual
    ? COLOR_LITURGICO_ESTILOS[ejemploActual.colorLiturgico]
    : null;
  const urlFuenteOriginal = buildFuenteEucaristiaDiaria(fecha);

  return (
    <div className="space-y-8">
      {/* Encabezado editorial de la sección */}
      <section className="space-y-4 border-b border-[#E7E2D8] pb-6 dark:border-[#332F29]">
        <EtiquetaFuente
          naturaleza={NOTA_LECCIONARIO.naturaleza}
          referencia={NOTA_LECCIONARIO.referencia}
        />
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-semibold text-[#1F2421] sm:text-4xl dark:text-[#EDE8DF]">
              Lecturas del día
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
              {NOTA_LECCIONARIO.texto}
            </p>
          </div>

          {/* Ejemplos locales siempre accesibles para consulta y estudio */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#525753] dark:text-[#AEA79B]">
              Ejemplos:
            </span>
            {DIAS_LECTURAS.map((dia) => {
              const activo = ejemploLocalId === dia.id;
              return (
                <button
                  key={dia.id}
                  type="button"
                  onClick={() => setEjemploLocalId(activo ? null : dia.id)}
                  className={`min-h-[38px] whitespace-nowrap rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                    activo
                      ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white dark:border-[#D4B277] dark:bg-[#D4B277] dark:text-[#151412]'
                      : 'border-[#E7E2D8] bg-white text-[#1F2421] hover:border-[#B08D57] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]'
                  }`}
                >
                  {dia.etiquetaCorta}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Vista de ejemplo editorial de referencia con contexto catequético */}
      {ejemploActual && misaEjemplo && estiloColorEjemplo ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setEjemploLocalId(null)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A5F] underline-offset-4 hover:underline dark:text-[#8FB2DE]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Volver a las lecturas del {formatearFechaMisaES(fecha)}</span>
            </button>
            <span className="text-xs italic text-[#87652D] dark:text-[#D4B277]">
              Ejemplo de referencia de Mesa y Palabra
            </span>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <MisaDiariaView
                misa={misaEjemplo}
                fechaSeleccionada={fecha}
                origenDatos="local"
                modoVistaPrevia
              />
            </div>

            <aside
              aria-labelledby="titulo-contexto-celebracion"
              className="space-y-6 lg:sticky lg:top-20 lg:col-span-4"
            >
              <div className="space-y-5 rounded-md border border-[#E7E2D8] bg-white p-6 dark:border-[#332F29] dark:bg-[#1E1C19]">
                <div className="space-y-1 border-b border-[#E7E2D8] pb-4 dark:border-[#332F29]">
                  <h3
                    id="titulo-contexto-celebracion"
                    className="font-serif text-xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]"
                  >
                    Contexto de la celebración
                  </h3>
                  <EtiquetaFuente
                    naturaleza="liturgia"
                    referencia={ejemploActual.contextoCelebracion.citaLiturgica}
                  />
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-semibold tracking-wide text-[#525753] dark:text-[#AEA79B]">
                    Color litúrgico
                  </h4>
                  <p className="flex items-center gap-2 text-sm font-medium text-[#1F2421] dark:text-[#EDE8DF]">
                    <span
                      aria-hidden="true"
                      className="inline-block h-3 w-3 rounded-[2px] border border-black/15 dark:border-white/20"
                      style={{ backgroundColor: estiloColorEjemplo.swatchLight }}
                    />
                    <span>{ejemploActual.colorNombre}</span>
                  </p>
                  <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                    {ejemploActual.contextoCelebracion.explicacionColor}
                  </p>
                </div>

                <div className="space-y-2 border-t border-[#E7E2D8] pt-4 dark:border-[#332F29]">
                  <h4 className="text-xs font-semibold tracking-wide text-[#525753] dark:text-[#AEA79B]">
                    Qué ocurre en el ambón y el altar
                  </h4>
                  <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                    {ejemploActual.contextoCelebracion.queOcurreEnAmbonYAltar}
                  </p>
                </div>

                <div className="space-y-3 border-t border-[#E7E2D8] pt-4 dark:border-[#332F29]">
                  <EtiquetaFuente
                    naturaleza="doctrina"
                    referencia={ejemploActual.contextoCelebracion.catecismoCita}
                  />
                  <p className="text-sm leading-relaxed text-[#383D3A] dark:text-[#CFC9BE]">
                    {ejemploActual.contextoCelebracion.catecismoResumen}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onAbrirCatecismo(ejemploActual.contextoCelebracion.catecismoRelacionadoId)
                    }
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1E3A5F] underline-offset-4 hover:underline dark:text-[#8FB2DE]"
                  >
                    <span>
                      Abrir {ejemploActual.contextoCelebracion.catecismoCita} en Catecismo y Fe
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      ) : cargando ? (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E2D8] pb-5 dark:border-[#332F29]">
            <p className="font-sans text-xs font-medium text-[#525753] dark:text-[#AEA79B]">
              {formatearFechaMisaES(fecha)}
            </p>
            <div className="flex items-center gap-2">
              <Calendar
                className="h-4 w-4 text-[#87652D] dark:text-[#D4B277]"
                aria-hidden="true"
              />
              <label htmlFor="selector-fecha-misa-cargando" className="sr-only">
                Seleccionar fecha de la Misa
              </label>
              <input
                id="selector-fecha-misa-cargando"
                type="date"
                value={fecha}
                onChange={(e) => manejarCambioFecha(e.target.value)}
                className="min-h-[40px] rounded-md border border-[#E7E2D8] bg-white px-3 text-sm tabular-nums text-[#1F2421] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]"
              />
            </div>
          </div>

          <div
            role="status"
            className="rounded-md border border-[#E7E2D8] bg-white p-8 text-center text-sm text-[#525753] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]"
          >
            Cargando las lecturas de la Misa del {formatearFechaMisaES(fecha)}...
          </div>
        </div>
      ) : estadoCarga === 'ok' && misa ? (
        <MisaDiariaView
          misa={misa}
          fechaSeleccionada={fecha}
          origenDatos={origenDatos}
          onCambiarFecha={manejarCambioFecha}
          onRecargar={manejarRecargar}
        />
      ) : (
        <div className="space-y-6">
          {/* Barra de fecha y recarga */}
          <div className="flex flex-col gap-4 border-b border-[#E7E2D8] pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-[#332F29]">
            <div className="space-y-0.5">
              <p className="font-sans text-xs font-medium text-[#87652D] dark:text-[#D4B277]">
                Fecha seleccionada
              </p>
              <h2 className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                {formatearFechaMisaES(fecha)}
              </h2>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Calendar
                className="h-4 w-4 text-[#87652D] dark:text-[#D4B277]"
                aria-hidden="true"
              />
              <label htmlFor="selector-fecha-misa-vacia" className="sr-only">
                Seleccionar fecha de la Misa
              </label>
              <input
                id="selector-fecha-misa-vacia"
                type="date"
                value={fecha}
                onChange={(e) => manejarCambioFecha(e.target.value)}
                className="min-h-[40px] rounded-md border border-[#E7E2D8] bg-white px-3 text-sm tabular-nums text-[#1F2421] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]"
              />
              <button
                type="button"
                onClick={manejarRecargar}
                aria-label="Reintentar carga de lecturas"
                title="Reintentar saltando caché local"
                className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[#E7E2D8] bg-white text-[#525753] transition-colors hover:border-[#1E3A5F] hover:text-[#1E3A5F] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B] dark:hover:border-[#D4B277]"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Tarjeta serena cuando no hay datos cargados */}
          <div className="max-w-3xl space-y-6 rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#87652D] dark:text-[#D4B277]">
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span className="font-sans text-xs font-semibold tracking-wide">
                  Misa propia diaria
                </span>
              </div>
              <h3 className="font-serif text-xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                Aún no hay lecturas publicadas para esta fecha
              </h3>
              <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                {mensajeEstado ??
                  'Cuando las lecturas estén publicadas en Firestore o disponibles mediante el servicio del propio sitio, aparecerán aquí con la Misa propia completa.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={urlFuenteOriginal}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#1E3A5F] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#162C49] dark:bg-[#D4B277] dark:text-[#151412] dark:hover:bg-[#E0C38E]"
              >
                <span>Ver en fuente original</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="/admin"
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-4 py-2 text-sm font-medium text-[#1F2421] transition-colors hover:border-[#B08D57] dark:border-[#332F29] dark:bg-[#26231F] dark:text-[#EDE8DF]"
              >
                <span>Publicar desde /admin</span>
              </a>
            </div>

            {/* Acceso directo a los ejemplos de referencia */}
            <div className="space-y-3 border-t border-[#E7E2D8] pt-5 dark:border-[#332F29]">
              <p className="text-xs font-medium text-[#525753] dark:text-[#AEA79B]">
                También puedes abrir uno de los ejemplos de estudio con contexto litúrgico y catequético:
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {DIAS_LECTURAS.map((dia) => {
                  const color = COLOR_LITURGICO_ESTILOS[dia.colorLiturgico];
                  return (
                    <button
                      key={dia.id}
                      type="button"
                      onClick={() => setEjemploLocalId(dia.id)}
                      className="flex flex-col items-start gap-1.5 rounded-md border border-[#E7E2D8] bg-[#FAF8F5] p-4 text-left transition-colors hover:border-[#B08D57] dark:border-[#332F29] dark:bg-[#191714] dark:hover:border-[#D4B277]"
                    >
                      <span className="flex items-center gap-2 text-xs font-medium text-[#87652D] dark:text-[#D4B277]">
                        <span
                          aria-hidden="true"
                          className="inline-block h-2.5 w-2.5 rounded-full border border-black/15"
                          style={{ backgroundColor: color.swatchLight }}
                        />
                        <span>{dia.gradoLiturgico}</span>
                      </span>
                      <span className="font-serif text-base font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                        {dia.etiquetaCorta}
                      </span>
                      <span className="text-xs text-[#525753] dark:text-[#AEA79B]">
                        {dia.tiempoLiturgico}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
