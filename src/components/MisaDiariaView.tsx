import { useState } from 'react';
import {
  BookOpen,
  Calendar,
  ChevronDown,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';
import {
  buildFuenteEucaristiaDiaria,
  formatearFechaMisaES,
  obtenerSwatchColorMisa,
  type LecturaMisa,
  type MisaDiaria,
} from '../types/misaDiaria';

type PestanaMisa = 'palabra' | 'oraciones' | 'completa';

export interface MisaDiariaViewProps {
  misa: MisaDiaria;
  fechaSeleccionada?: string;
  origenDatos?: 'cache' | 'firestore' | 'proxy' | 'local' | 'ninguno';
  onCambiarFecha?: (fecha: string) => void;
  onRecargar?: () => void;
  modoVistaPrevia?: boolean;
}

function EtiquetaEditorial({
  tipo,
  cita,
}: {
  tipo: 'leccionario' | 'misal' | 'rubrica' | 'martirologio';
  cita?: string;
}) {
  const estilos: Record<typeof tipo, { label: string; color: string }> = {
    leccionario: {
      label: 'Leccionario',
      color: 'text-[#1E3A5F] dark:text-[#8FB2DE]',
    },
    misal: {
      label: 'Misal Romano',
      color: 'text-[#8A3B32] dark:text-[#D68D83]',
    },
    rubrica: {
      label: 'Rúbrica',
      color: 'text-[#87652D] dark:text-[#D4B277]',
    },
    martirologio: {
      label: 'Martirologio Romano',
      color: 'text-[#525753] dark:text-[#AEA79B]',
    },
  };

  const info = estilos[tipo];
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-sans text-xs font-medium tracking-wide">
      <span className={info.color}>{info.label}</span>
      {cita && (
        <>
          <span aria-hidden="true" className="text-[#8E897E] dark:text-[#787166]">
            ·
          </span>
          <span className="tabular-nums text-[#525753] dark:text-[#AEA79B]">{cita}</span>
        </>
      )}
    </div>
  );
}

function TarjetaLectura({
  etiqueta,
  lectura,
}: {
  etiqueta: string;
  lectura: LecturaMisa;
}) {
  const parrafos = lectura.texto.split(/\n{2,}/).filter((p) => p.trim().length > 0);
  return (
    <article className="rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
      <header className="space-y-2 border-b border-[#E7E2D8] pb-4 dark:border-[#332F29]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <EtiquetaEditorial tipo="leccionario" cita={lectura.cita} />
          <span className="font-sans text-xs font-semibold tracking-wide text-[#87652D] dark:text-[#D4B277]">
            {etiqueta}
          </span>
        </div>
        {lectura.titulo && (
          <h3 className="font-serif text-xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
            {lectura.titulo}
          </h3>
        )}
      </header>

      <div className="mt-5 max-w-prose space-y-4 font-serif text-base leading-[1.85] text-[#1F2421] dark:text-[#EDE8DF]">
        {parrafos.map((parrafo, idx) => (
          <p key={idx} className="whitespace-pre-line">
            {parrafo}
          </p>
        ))}
      </div>

      {lectura.conclusion && (
        <footer className="mt-6 border-t border-[#E7E2D8]/80 pt-3 font-serif text-sm font-medium italic text-[#525753] dark:border-[#332F29] dark:text-[#AEA79B]">
          {lectura.conclusion}
        </footer>
      )}
    </article>
  );
}

function TarjetaOracion({
  titulo,
  texto,
  cita,
}: {
  titulo: string;
  texto: string;
  cita?: string;
}) {
  const parrafos = texto.split(/\n{2,}/).filter((p) => p.trim().length > 0);
  return (
    <article className="rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
      <header className="space-y-1.5 border-b border-[#E7E2D8] pb-3.5 dark:border-[#332F29]">
        <EtiquetaEditorial tipo="misal" cita={cita} />
        <h3 className="font-serif text-xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
          {titulo}
        </h3>
      </header>
      <div className="mt-4 max-w-prose space-y-3 font-serif text-base leading-[1.85] text-[#1F2421] dark:text-[#EDE8DF]">
        {parrafos.map((p, i) => (
          <p key={i} className="whitespace-pre-line">
            {p}
          </p>
        ))}
      </div>
    </article>
  );
}

function NotaRubrica({ texto }: { texto: string }) {
  return (
    <div className="rounded-md border border-dashed border-[#B08D57]/45 bg-[#F3EFE8]/60 px-4 py-3 dark:border-[#D4B277]/35 dark:bg-[#26231F]">
      <EtiquetaEditorial tipo="rubrica" />
      <p className="mt-1 font-serif text-sm italic text-[#1F2421] dark:text-[#EDE8DF]">
        {texto}
      </p>
    </div>
  );
}

export function MisaDiariaView({
  misa,
  fechaSeleccionada,
  origenDatos = 'ninguno',
  onCambiarFecha,
  onRecargar,
  modoVistaPrevia = false,
}: MisaDiariaViewProps) {
  const [pestana, setPestana] = useState<PestanaMisa>('palabra');
  const [martirologioAbierto, setMartirologioAbierto] = useState(false);

  const fechaActiva = fechaSeleccionada ?? misa.fecha;
  const swatchColor = obtenerSwatchColorMisa(misa.colorLiturgico);
  const urlFuenteOriginal = misa.fuente || buildFuenteEucaristiaDiaria(fechaActiva);

  const hayOraciones = Boolean(
    misa.antifonaEntrada ||
      misa.seDiceGloria ||
      misa.oracionColecta ||
      misa.oracionOfrendas ||
      misa.prefacio ||
      misa.notaPlegariaEucaristica ||
      misa.antifonaComunion ||
      misa.oracionDespuesComunion
  );

  const bloqueLecturas = (
    <div className="space-y-6">
      {misa.primeraLectura && (
        <TarjetaLectura etiqueta="Primera Lectura" lectura={misa.primeraLectura} />
      )}

      {misa.salmo && (
        <article className="rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
          <header className="space-y-2 border-b border-[#E7E2D8] pb-4 dark:border-[#332F29]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <EtiquetaEditorial tipo="leccionario" cita={misa.salmo.cita} />
              <span className="font-sans text-xs font-semibold tracking-wide text-[#87652D] dark:text-[#D4B277]">
                Salmo Responsorial
              </span>
            </div>
          </header>

          {misa.salmo.respuesta && (
            <p className="mt-5 rounded-md bg-[#F3EFE8] px-4 py-3 font-serif text-base font-medium text-[#1F2421] dark:bg-[#26231F] dark:text-[#EDE8DF]">
              <span className="mr-2 font-sans text-xs font-semibold text-[#8A3B32] dark:text-[#D68D83]">
                R.
              </span>
              {misa.salmo.respuesta}
            </p>
          )}

          <div className="mt-5 space-y-4 font-serif text-base leading-[1.85] text-[#1F2421] dark:text-[#EDE8DF]">
            {misa.salmo.estrofas.map((estrofa, idx) => (
              <p key={idx} className="whitespace-pre-line">
                {estrofa}
              </p>
            ))}
          </div>
        </article>
      )}

      {misa.segundaLectura && (
        <TarjetaLectura etiqueta="Segunda Lectura" lectura={misa.segundaLectura} />
      )}

      {misa.aclamacionEvangelio && (
        <article className="rounded-md border border-[#E7E2D8] bg-[#FAF8F5] p-5 sm:p-6 dark:border-[#332F29] dark:bg-[#191714]">
          <header className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <EtiquetaEditorial tipo="leccionario" cita={misa.aclamacionEvangelio.cita} />
            <span className="font-sans text-xs font-semibold text-[#8A3B32] dark:text-[#D68D83]">
              Aclamación al Evangelio
            </span>
          </header>
          <p className="font-serif text-base italic leading-relaxed text-[#1F2421] dark:text-[#EDE8DF]">
            {misa.aclamacionEvangelio.texto}
          </p>
        </article>
      )}

      {misa.evangelio && (
        <TarjetaLectura etiqueta="Santo Evangelio" lectura={misa.evangelio} />
      )}

      {misa.seDiceCredo && pestana === 'palabra' && <NotaRubrica texto="Se dice Credo." />}

      {!misa.primeraLectura && !misa.salmo && !misa.evangelio && (
        <div className="rounded-md border border-[#E7E2D8] bg-white p-8 text-center text-sm text-[#525753] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]">
          No se detectaron lecturas bíblicas en este documento.
        </div>
      )}
    </div>
  );

  const bloqueOraciones = (
    <div className="space-y-6">
      {misa.antifonaEntrada && (
        <TarjetaOracion
          titulo="Antífona de entrada"
          texto={misa.antifonaEntrada.texto}
          cita={misa.antifonaEntrada.cita}
        />
      )}

      {misa.seDiceGloria && <NotaRubrica texto="Se dice Gloria." />}

      {misa.oracionColecta && (
        <TarjetaOracion titulo="Oración colecta" texto={misa.oracionColecta} />
      )}

      {misa.oracionOfrendas && (
        <TarjetaOracion
          titulo="Oración sobre las ofrendas"
          texto={misa.oracionOfrendas}
        />
      )}

      {misa.prefacio && <NotaRubrica texto={misa.prefacio} />}

      {misa.notaPlegariaEucaristica && (
        <NotaRubrica texto={misa.notaPlegariaEucaristica} />
      )}

      {misa.antifonaComunion && (
        <TarjetaOracion
          titulo="Antífona de comunión"
          texto={misa.antifonaComunion.texto}
          cita={misa.antifonaComunion.cita}
        />
      )}

      {misa.oracionDespuesComunion && (
        <TarjetaOracion
          titulo="Oración después de la comunión"
          texto={misa.oracionDespuesComunion}
        />
      )}

      {!hayOraciones && (
        <div className="rounded-md border border-[#E7E2D8] bg-white p-8 text-center text-sm text-[#525753] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]">
          Este texto de ejemplo incluye únicamente el Leccionario. Al cargar una Misa propia
          desde eucaristiadiaria.cl aparecerán aquí las oraciones del Misal Romano.
        </div>
      )}
    </div>
  );

  const bloqueCompleto = (
    <div className="space-y-6">
      {misa.antifonaEntrada && (
        <TarjetaOracion
          titulo="Antífona de entrada"
          texto={misa.antifonaEntrada.texto}
          cita={misa.antifonaEntrada.cita}
        />
      )}
      {misa.seDiceGloria && <NotaRubrica texto="Se dice Gloria." />}
      {misa.oracionColecta && (
        <TarjetaOracion titulo="Oración colecta" texto={misa.oracionColecta} />
      )}
      {misa.primeraLectura && (
        <TarjetaLectura etiqueta="Primera Lectura" lectura={misa.primeraLectura} />
      )}
      {misa.salmo && (
        <article className="rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
          <header className="space-y-2 border-b border-[#E7E2D8] pb-4 dark:border-[#332F29]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <EtiquetaEditorial tipo="leccionario" cita={misa.salmo.cita} />
              <span className="font-sans text-xs font-semibold tracking-wide text-[#87652D] dark:text-[#D4B277]">
                Salmo Responsorial
              </span>
            </div>
          </header>
          {misa.salmo.respuesta && (
            <p className="mt-5 rounded-md bg-[#F3EFE8] px-4 py-3 font-serif text-base font-medium text-[#1F2421] dark:bg-[#26231F] dark:text-[#EDE8DF]">
              <span className="mr-2 font-sans text-xs font-semibold text-[#8A3B32] dark:text-[#D68D83]">
                R.
              </span>
              {misa.salmo.respuesta}
            </p>
          )}
          <div className="mt-5 space-y-4 font-serif text-base leading-[1.85] text-[#1F2421] dark:text-[#EDE8DF]">
            {misa.salmo.estrofas.map((estrofa, idx) => (
              <p key={idx} className="whitespace-pre-line">
                {estrofa}
              </p>
            ))}
          </div>
        </article>
      )}
      {misa.segundaLectura && (
        <TarjetaLectura etiqueta="Segunda Lectura" lectura={misa.segundaLectura} />
      )}
      {misa.aclamacionEvangelio && (
        <article className="rounded-md border border-[#E7E2D8] bg-[#FAF8F5] p-5 sm:p-6 dark:border-[#332F29] dark:bg-[#191714]">
          <header className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <EtiquetaEditorial tipo="leccionario" cita={misa.aclamacionEvangelio.cita} />
            <span className="font-sans text-xs font-semibold text-[#8A3B32] dark:text-[#D68D83]">
              Aclamación al Evangelio
            </span>
          </header>
          <p className="font-serif text-base italic leading-relaxed text-[#1F2421] dark:text-[#EDE8DF]">
            {misa.aclamacionEvangelio.texto}
          </p>
        </article>
      )}
      {misa.evangelio && (
        <TarjetaLectura etiqueta="Santo Evangelio" lectura={misa.evangelio} />
      )}
      {misa.seDiceCredo && <NotaRubrica texto="Se dice Credo." />}
      {misa.oracionOfrendas && (
        <TarjetaOracion
          titulo="Oración sobre las ofrendas"
          texto={misa.oracionOfrendas}
        />
      )}
      {misa.prefacio && <NotaRubrica texto={misa.prefacio} />}
      {misa.notaPlegariaEucaristica && (
        <NotaRubrica texto={misa.notaPlegariaEucaristica} />
      )}
      {misa.antifonaComunion && (
        <TarjetaOracion
          titulo="Antífona de comunión"
          texto={misa.antifonaComunion.texto}
          cita={misa.antifonaComunion.cita}
        />
      )}
      {misa.oracionDespuesComunion && (
        <TarjetaOracion
          titulo="Oración después de la comunión"
          texto={misa.oracionDespuesComunion}
        />
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Cabecera de la celebración */}
      <section className="space-y-4 border-b border-[#E7E2D8] pb-6 dark:border-[#332F29]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-sans text-xs text-[#525753] dark:text-[#AEA79B]">
              <span>{misa.encabezadoFecha || formatearFechaMisaES(fechaActiva)}</span>
              {misa.tiempoLiturgico && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#87652D] dark:text-[#D4B277]">
                    {misa.tiempoLiturgico}
                  </span>
                </>
              )}
              {misa.rango && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{misa.rango}</span>
                </>
              )}
              {swatchColor && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-[#1F2421] dark:text-[#EDE8DF]">
                    <span
                      aria-hidden="true"
                      className={`inline-block h-2.5 w-2.5 rounded-full ${
                        swatchColor.conBorde
                          ? 'border border-[#B08D57]/60 dark:border-[#EDE8DF]/50'
                          : 'border border-black/15 dark:border-white/20'
                      }`}
                      style={{ backgroundColor: swatchColor.bg }}
                    />
                    <span>{swatchColor.etiqueta}</span>
                  </span>
                </>
              )}
            </div>

            <h2 className="font-serif text-2xl font-semibold text-[#1F2421] sm:text-3xl dark:text-[#EDE8DF]">
              {misa.celebracion}
            </h2>
          </div>

          {!modoVistaPrevia && onCambiarFecha && (
            <div className="flex items-center gap-2 shrink-0">
              <Calendar
                className="h-4 w-4 text-[#87652D] dark:text-[#D4B277]"
                aria-hidden="true"
              />
              <label htmlFor="selector-fecha-misa" className="sr-only">
                Seleccionar fecha de la Misa
              </label>
              <input
                id="selector-fecha-misa"
                type="date"
                value={fechaActiva}
                onChange={(e) => {
                  if (e.target.value) onCambiarFecha(e.target.value);
                }}
                className="min-h-[40px] rounded-md border border-[#E7E2D8] bg-white px-3 text-sm tabular-nums text-[#1F2421] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]"
              />
              {onRecargar && (
                <button
                  type="button"
                  onClick={onRecargar}
                  aria-label="Actualizar lecturas desde la fuente"
                  title="Actualizar saltando caché local"
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[#E7E2D8] bg-white text-[#525753] transition-colors hover:border-[#1E3A5F] hover:text-[#1E3A5F] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B] dark:hover:border-[#D4B277]"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Martirologio Romano (desplegable discreto, cerrado por defecto) */}
        {misa.martirologio && (
          <div className="rounded-md border border-[#E7E2D8] bg-[#F3EFE8]/60 dark:border-[#332F29] dark:bg-[#1B1916]">
            <button
              type="button"
              onClick={() => setMartirologioAbierto((prev) => !prev)}
              aria-expanded={martirologioAbierto}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-medium text-[#1F2421] transition-colors hover:text-[#1E3A5F] dark:text-[#EDE8DF] dark:hover:text-[#D4B277]"
            >
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-3.5 w-3.5 text-[#87652D] dark:text-[#D4B277]" aria-hidden="true" />
                <span>Del Martirologio Romano</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[#525753] transition-transform duration-150 dark:text-[#AEA79B] ${
                  martirologioAbierto ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
            {martirologioAbierto && (
              <div className="border-t border-[#E7E2D8] px-4 py-3.5 dark:border-[#332F29]">
                <EtiquetaEditorial tipo="martirologio" />
                <p className="mt-2 font-serif text-sm leading-relaxed text-[#383D3A] dark:text-[#CFC9BE]">
                  {misa.martirologio}
                </p>
              </div>
            )}
          </div>
        )}

        {/* 3 pestañas editoriales */}
        <div
          role="tablist"
          aria-label="Secciones de la Misa diaria"
          className="inline-flex flex-wrap gap-1.5 rounded-lg border border-[#E7E2D8] bg-[#F3EFE8]/80 p-1 dark:border-[#332F29] dark:bg-[#1B1916]"
        >
          {(
            [
              { id: 'palabra', etiqueta: 'Lecturas de la Palabra' },
              { id: 'oraciones', etiqueta: 'Oraciones de la Misa' },
              { id: 'completa', etiqueta: 'Misa propia completa' },
            ] as const
          ).map((item) => {
            const activa = pestana === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={activa}
                onClick={() => setPestana(item.id)}
                className={`min-h-[40px] whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  activa
                    ? 'bg-white text-[#1E3A5F] shadow-sm dark:bg-[#26231F] dark:text-[#D4B277]'
                    : 'text-[#525753] hover:text-[#1F2421] dark:text-[#AEA79B] dark:hover:text-[#EDE8DF]'
                }`}
              >
                {item.etiqueta}
              </button>
            );
          })}
        </div>
      </section>

      {/* Contenido activo */}
      <div className="max-w-3xl">
        {pestana === 'palabra' && bloqueLecturas}
        {pestana === 'oraciones' && bloqueOraciones}
        {pestana === 'completa' && bloqueCompleto}
      </div>

      {/* Nota transparente al pie */}
      {!modoVistaPrevia && (
        <footer className="flex flex-col gap-3 border-t border-[#E7E2D8] pt-5 text-xs leading-relaxed text-[#525753] sm:flex-row sm:items-center sm:justify-between dark:border-[#332F29] dark:text-[#AEA79B]">
          <div className="space-y-1">
            <p>
              Formato de referencia:{' '}
              <a
                href={urlFuenteOriginal}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 hover:text-[#1E3A5F] dark:hover:text-[#D4B277]"
              >
                {urlFuenteOriginal}
              </a>
            </p>
            {origenDatos !== 'ninguno' && (
              <p className="italic text-[#87652D] dark:text-[#D4B277]">
                {origenDatos === 'cache'
                  ? 'Lectura servida desde caché local.'
                  : origenDatos === 'firestore'
                    ? 'Texto cargado desde Firestore.'
                    : origenDatos === 'proxy'
                      ? 'Texto obtenido automáticamente vía /api/lecturas.'
                      : 'Ejemplo editorial local de referencia.'}
              </p>
            )}
          </div>

          <a
            href={urlFuenteOriginal}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-md border border-[#E7E2D8] bg-white px-3.5 py-2 text-xs font-medium text-[#1E3A5F] transition-colors hover:border-[#1E3A5F] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#D4B277]"
          >
            <span>Ver en fuente original</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </footer>
      )}
    </div>
  );
}
