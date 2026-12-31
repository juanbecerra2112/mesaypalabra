import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import {
  GRUPOS_MISTERIOS,
  NOTA_NATURALEZA_ROSARIO,
  ORACIONES_ESQUEMA_ROSARIO,
  ORACIONES_ROSARIO,
  generarPasosRosario,
} from '../data/rosario';
import type { GrupoMisteriosId, InfoDiaLiturgico } from '../types/content';
import { obtenerMisteriosPorDiaSemana } from '../utils/liturgyCalendar';
import { EtiquetaFuente } from '../components/EtiquetaFuente';
import { RosarioInteractivo } from '../components/RosarioInteractivo';

interface RosarioSeccionProps {
  infoDia: InfoDiaLiturgico;
}

type ModoVistaRosario = 'guiado' | 'esquema';

export function RosarioSeccion({ infoDia }: RosarioSeccionProps) {
  const grupoDeHoyId = obtenerMisteriosPorDiaSemana(infoDia.diaSemanaIndice);
  const [grupoSeleccionadoId, setGrupoSeleccionadoId] = useState<GrupoMisteriosId>(grupoDeHoyId);
  const [modoVista, setModoVista] = useState<ModoVistaRosario>('guiado');
  const [pasoActualIndice, setPasoActualIndice] = useState<number>(0);

  const grupoActual = useMemo(
    () => GRUPOS_MISTERIOS.find((g) => g.id === grupoSeleccionadoId) ?? GRUPOS_MISTERIOS[0],
    [grupoSeleccionadoId]
  );

  const pasos = useMemo(() => generarPasosRosario(grupoActual), [grupoActual]);
  const pasoActual = pasos[pasoActualIndice] ?? pasos[0];

  const cambiarGrupo = (id: GrupoMisteriosId) => {
    setGrupoSeleccionadoId(id);
    setPasoActualIndice(0);
  };

  const irAnterior = useCallback(() => {
    setPasoActualIndice((prev) => (prev > 0 ? prev - 1 : 0));
  }, []);

  const irSiguiente = useCallback(() => {
    setPasoActualIndice((prev) => (prev < pasos.length - 1 ? prev + 1 : prev));
  }, [pasos.length]);

  const reiniciarRezo = () => {
    setPasoActualIndice(0);
  };

  // Navegación con flechas izquierda/derecha del teclado en Vista guiada
  useEffect(() => {
    if (modoVista !== 'guiado') return;

    const manejarTeclado = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const etiqueta = target?.tagName;
      if (etiqueta === 'INPUT' || etiqueta === 'TEXTAREA' || etiqueta === 'SELECT') {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        irSiguiente();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        irAnterior();
      }
    };

    window.addEventListener('keydown', manejarTeclado);
    return () => window.removeEventListener('keydown', manejarTeclado);
  }, [modoVista, irAnterior, irSiguiente]);

  const esPrimerPaso = pasoActualIndice === 0;
  const esUltimoPaso = pasoActualIndice === pasos.length - 1;

  return (
    <div className="space-y-8">
      {/* Cabecera sobria con distinción de Devoción popular */}
      <section className="space-y-3 border-b border-[#E7E2D8] pb-6 dark:border-[#332F29]">
        <EtiquetaFuente
          naturaleza={NOTA_NATURALEZA_ROSARIO.naturaleza}
          referencia={NOTA_NATURALEZA_ROSARIO.referencia}
        />
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-semibold text-[#1F2421] sm:text-4xl dark:text-[#EDE8DF]">
              Santo Rosario
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
              {NOTA_NATURALEZA_ROSARIO.explicacion}
            </p>
          </div>

          {/* Conmutador Vista guiada / Esquema completo */}
          <div
            role="group"
            aria-label="Modo de visualización del Santo Rosario"
            className="inline-flex self-start rounded-md border border-[#E7E2D8] bg-[#F3EFE8] p-1 dark:border-[#332F29] dark:bg-[#1B1916]"
          >
            <button
              type="button"
              onClick={() => setModoVista('guiado')}
              aria-pressed={modoVista === 'guiado'}
              className={`min-h-[38px] whitespace-nowrap rounded px-3.5 py-1.5 text-xs font-medium transition-colors ${
                modoVista === 'guiado'
                  ? 'bg-white text-[#1F2421] shadow-xs dark:bg-[#26231F] dark:text-[#EDE8DF]'
                  : 'text-[#525753] hover:text-[#1F2421] dark:text-[#AEA79B]'
              }`}
            >
              Vista guiada
            </button>
            <button
              type="button"
              onClick={() => setModoVista('esquema')}
              aria-pressed={modoVista === 'esquema'}
              className={`min-h-[38px] whitespace-nowrap rounded px-3.5 py-1.5 text-xs font-medium transition-colors ${
                modoVista === 'esquema'
                  ? 'bg-white text-[#1F2421] shadow-xs dark:bg-[#26231F] dark:text-[#EDE8DF]'
                  : 'text-[#525753] hover:text-[#1F2421] dark:text-[#AEA79B]'
              }`}
            >
              Esquema completo
            </button>
          </div>
        </div>
      </section>

      {/* Selector de misterios con detección del día de la semana */}
      <section aria-label="Selección de misterios" className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525753] dark:text-[#AEA79B]">
          <p>
            Hoy es <strong className="font-medium text-[#1F2421] dark:text-[#EDE8DF]">{infoDia.diaSemanaNombre}</strong> ·{' '}
            <span className="font-medium text-[#87652D] dark:text-[#D4B277]">
              Sugerido para hoy:{' '}
              {GRUPOS_MISTERIOS.find((g) => g.id === grupoDeHoyId)?.nombre}
            </span>
          </p>
          <p>{grupoActual.diasSemanaTexto}</p>
        </div>

        <div
          role="tablist"
          aria-label="Grupos de misterios del Santo Rosario"
          className="flex flex-wrap gap-2"
        >
          {GRUPOS_MISTERIOS.map((grupo) => {
            const seleccionado = grupo.id === grupoSeleccionadoId;
            const esSugeridoHoy = grupo.id === grupoDeHoyId;
            return (
              <button
                key={grupo.id}
                type="button"
                role="tab"
                aria-selected={seleccionado}
                onClick={() => cambiarGrupo(grupo.id)}
                className={`min-h-[42px] whitespace-nowrap rounded-md border px-3.5 py-2 text-sm font-medium transition-colors duration-150 ${
                  seleccionado
                    ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white dark:border-[#D4B277] dark:bg-[#D4B277] dark:text-[#151412]'
                    : 'border-[#E7E2D8] bg-white text-[#1F2421] hover:border-[#B08D57] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]'
                }`}
              >
                {grupo.nombre.replace('Misterios ', '')}
                {esSugeridoHoy && (
                  <span
                    className={`ml-1.5 text-xs font-normal ${
                      seleccionado
                        ? 'text-white/85 dark:text-[#151412]/80'
                        : 'text-[#87652D] dark:text-[#D4B277]'
                    }`}
                  >
                    · Sugerido para hoy
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {modoVista === 'guiado' ? (
        <section className="grid items-start gap-8 lg:grid-cols-12">
          {/* Columna izquierda: Rosario SVG interactivo */}
          <div className="rounded-md border border-[#E7E2D8] bg-white p-5 sm:p-6 lg:sticky lg:top-20 lg:col-span-5 dark:border-[#332F29] dark:bg-[#1E1C19]">
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#E7E2D8] pb-3 dark:border-[#332F29]">
              <span className="text-xs font-medium text-[#525753] dark:text-[#AEA79B]">
                Guía visual del Rosario
              </span>
              <button
                type="button"
                onClick={reiniciarRezo}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525753] transition-colors hover:text-[#1E3A5F] dark:text-[#AEA79B] dark:hover:text-[#D4B277]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reiniciar rezo</span>
              </button>
            </div>

            <RosarioInteractivo
              grupo={grupoActual}
              pasos={pasos}
              pasoActualIndice={pasoActualIndice}
              onSeleccionarPaso={setPasoActualIndice}
            />
          </div>

          {/* Columna derecha: Panel dinámico de revelación del Misterio y Oración */}
          <div className="flex flex-col justify-between rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 lg:col-span-7 dark:border-[#332F29] dark:bg-[#1E1C19]">
            <div
              key={pasoActual.id}
              className="space-y-6 transition-opacity duration-200"
              data-testid="panel-paso-rosario"
            >
              {/* Encabezado de progreso del paso actual */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E2D8] pb-4 dark:border-[#332F29]">
                <span className="text-xs font-medium text-[#87652D] dark:text-[#D4B277]">
                  {grupoActual.nombre}
                </span>
                <span
                  data-testid="indicador-paso-rosario"
                  className="text-xs tabular-nums text-[#525753] dark:text-[#AEA79B]"
                >
                  Paso {pasoActualIndice + 1} de {pasos.length} · {pasoActual.etiquetaCorta}
                </span>
              </div>

              {/* 1. PASOS INICIALES (Cruz, Padrenuestro inicial, 3 Avemarías iniciales, Gloria inicial) */}
              {pasoActual.tipo === 'cruz' && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h2 className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                      {pasoActual.tituloPaso}
                    </h2>
                    {pasoActual.intencion && (
                      <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                        {pasoActual.intencion}
                      </p>
                    )}
                  </div>

                  <div className="space-y-5">
                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold tracking-wide text-[#1E3A5F] dark:text-[#8FB2DE]">
                        {ORACIONES_ROSARIO.senalCruz.titulo}
                      </h3>
                      <p className="max-w-prose font-serif text-base leading-loose text-[#1F2421] dark:text-[#EDE8DF]">
                        {ORACIONES_ROSARIO.senalCruz.texto}
                      </p>
                    </div>

                    <div className="space-y-2 border-t border-[#E7E2D8]/80 pt-5 dark:border-[#332F29]">
                      <h3 className="text-xs font-semibold tracking-wide text-[#1E3A5F] dark:text-[#8FB2DE]">
                        {ORACIONES_ROSARIO.credo.titulo}
                      </h3>
                      <p className="max-w-prose font-serif text-base leading-loose text-[#1F2421] dark:text-[#EDE8DF]">
                        {ORACIONES_ROSARIO.credo.texto}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {pasoActual.tipo === 'padrenuestro_inicial' && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <h2 className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                      {pasoActual.tituloPaso}
                    </h2>
                    {pasoActual.intencion && (
                      <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                        {pasoActual.intencion}
                      </p>
                    )}
                  </div>
                  <p className="max-w-prose font-serif text-lg leading-loose text-[#1F2421] dark:text-[#EDE8DF]">
                    {ORACIONES_ROSARIO.padrenuestro.texto}
                  </p>
                </div>
              )}

              {pasoActual.tipo === 'avemaria_inicial' && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                        {ORACIONES_ROSARIO.avemaria.titulo}
                      </h2>
                      <span className="font-serif text-sm font-semibold tabular-nums text-[#1E3A5F] dark:text-[#D4B277]">
                        Avemaría inicial {pasoActual.numeroAvemaria} de 3
                      </span>
                    </div>
                    {pasoActual.intencion && (
                      <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                        {pasoActual.intencion}
                      </p>
                    )}
                  </div>
                  <p className="max-w-prose font-serif text-lg leading-loose text-[#1F2421] dark:text-[#EDE8DF]">
                    {ORACIONES_ROSARIO.avemaria.texto}
                  </p>
                </div>
              )}

              {pasoActual.tipo === 'gloria_inicial' && (
                <div className="space-y-5">
                  <div className="space-y-2">
                    <h2 className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                      {ORACIONES_ROSARIO.gloria.titulo}
                    </h2>
                    {pasoActual.intencion && (
                      <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                        {pasoActual.intencion}
                      </p>
                    )}
                  </div>
                  <p className="max-w-prose font-serif text-lg leading-loose text-[#1F2421] dark:text-[#EDE8DF]">
                    {ORACIONES_ROSARIO.gloria.texto}
                  </p>
                </div>
              )}

              {/* 2. ANUNCIO DEL MISTERIO (Cuenta grande de cada decena): Tarjeta Destacada con borde dorado + Padrenuestro */}
              {pasoActual.tipo === 'misterio_anuncio' && pasoActual.misterio && (
                <div className="space-y-6">
                  <article
                    data-testid="tarjeta-misterio-destacado"
                    className="space-y-4 rounded-md border border-[#B08D57] bg-[#FAF8F5] p-5 sm:p-6 dark:border-[#D4B277] dark:bg-[#24211D]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold tracking-wide text-[#87652D] dark:text-[#D4B277]">
                        {pasoActual.misterio.numero}.º {grupoActual.nombreSingular}
                      </span>
                      <EtiquetaFuente
                        naturaleza="escritura"
                        referencia={pasoActual.misterio.citaBiblica}
                      />
                    </div>

                    <h2 className="font-serif text-2xl font-semibold leading-snug text-[#1F2421] sm:text-3xl dark:text-[#EDE8DF]">
                      {pasoActual.misterio.titulo}
                    </h2>

                    <p className="max-w-prose font-serif text-base italic leading-relaxed text-[#383D3A] dark:text-[#CFC9BE]">
                      {pasoActual.misterio.textoBiblicoBreve}
                    </p>

                    <p className="border-t border-[#E7E2D8] pt-3 text-sm text-[#525753] dark:border-[#332F29] dark:text-[#AEA79B]">
                      <strong className="font-medium text-[#1F2421] dark:text-[#EDE8DF]">
                        Fruto espiritual:
                      </strong>{' '}
                      {pasoActual.misterio.fruto}.
                    </p>
                  </article>

                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold tracking-wide text-[#1E3A5F] dark:text-[#8FB2DE]">
                      {ORACIONES_ROSARIO.padrenuestro.titulo}
                    </h3>
                    <p className="max-w-prose font-serif text-base leading-loose text-[#1F2421] dark:text-[#EDE8DF]">
                      {ORACIONES_ROSARIO.padrenuestro.texto}
                    </p>
                  </div>
                </div>
              )}

              {/* 3. LAS 10 AVEMARÍAS DE LA DECENA: Resumen compacto del misterio + Avemaría X de 10 + texto */}
              {pasoActual.tipo === 'avemaria_decena' && pasoActual.misterio && (
                <div className="space-y-6">
                  {/* Resumen compacto del misterio en curso */}
                  <div
                    data-testid="resumen-misterio-decena"
                    className="space-y-1 rounded-sm border border-[#E7E2D8] bg-[#FAF8F5] px-4 py-3 dark:border-[#332F29] dark:bg-[#24211D]"
                  >
                    <p className="font-serif text-sm font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                      {pasoActual.misterio.numero}.º {grupoActual.nombreSingular}:{' '}
                      {pasoActual.misterio.titulo}
                    </p>
                    <p className="text-xs text-[#525753] dark:text-[#AEA79B]">
                      {pasoActual.misterio.citaBiblica} · Fruto: {pasoActual.misterio.fruto}
                    </p>
                  </div>

                  {/* Indicador Avemaría X de 10 + barra de decena */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                        {ORACIONES_ROSARIO.avemaria.titulo}
                      </h2>
                      <span
                        data-testid="contador-avemaria-decena"
                        className="font-serif text-base font-semibold tabular-nums text-[#1E3A5F] dark:text-[#D4B277]"
                      >
                        Avemaría {pasoActual.numeroAvemaria} de 10
                      </span>
                    </div>

                    <div
                      aria-hidden="true"
                      className="grid grid-cols-10 gap-1.5"
                    >
                      {Array.from({ length: 10 }, (_, idx) => {
                        const n = idx + 1;
                        const actual = n === pasoActual.numeroAvemaria;
                        const completada =
                          pasoActual.numeroAvemaria !== undefined &&
                          n < pasoActual.numeroAvemaria;
                        return (
                          <span
                            key={n}
                            className={`h-1.5 rounded-full transition-colors duration-150 ${
                              actual
                                ? 'bg-[#B08D57] dark:bg-[#D4B277]'
                                : completada
                                  ? 'bg-[#1E3A5F] dark:bg-[#8FB2DE]'
                                  : 'bg-[#E7E2D8] dark:bg-[#332F29]'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <p className="max-w-prose font-serif text-lg leading-loose text-[#1F2421] dark:text-[#EDE8DF]">
                    {ORACIONES_ROSARIO.avemaria.texto}
                  </p>
                </div>
              )}

              {/* 4. GLORIA Y JACULATORIA DE FÁTIMA (tras la 10.ª Avemaría) */}
              {pasoActual.tipo === 'gloria_decena' && pasoActual.misterio && (
                <div className="space-y-6">
                  <div className="space-y-1 rounded-sm border border-[#E7E2D8] bg-[#FAF8F5] px-4 py-3 dark:border-[#332F29] dark:bg-[#24211D]">
                    <p className="font-serif text-sm font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                      Cierre del {pasoActual.misterio.numero}.º {grupoActual.nombreSingular}:{' '}
                      {pasoActual.misterio.titulo}
                    </p>
                    <p className="text-xs text-[#525753] dark:text-[#AEA79B]">
                      {pasoActual.decena && pasoActual.decena < 5
                        ? `A continuación pasaremos al ${pasoActual.decena + 1}.º misterio.`
                        : 'A continuación rezaremos La Salve y la Oración final.'}
                    </p>
                  </div>

                  <div className="space-y-5">
                    <div className="space-y-2">
                      <h2 className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                        {ORACIONES_ROSARIO.gloria.titulo}
                      </h2>
                      <p className="max-w-prose font-serif text-base leading-loose text-[#1F2421] dark:text-[#EDE8DF]">
                        {ORACIONES_ROSARIO.gloria.texto}
                      </p>
                    </div>

                    <div className="space-y-2 border-t border-[#E7E2D8]/80 pt-5 dark:border-[#332F29]">
                      <h3 className="text-xs font-semibold tracking-wide text-[#87652D] dark:text-[#D4B277]">
                        {ORACIONES_ROSARIO.jaculatoriaFatima.titulo}
                      </h3>
                      <p className="max-w-prose font-serif text-base leading-loose text-[#1F2421] dark:text-[#EDE8DF]">
                        {ORACIONES_ROSARIO.jaculatoriaFatima.texto}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* 5. LA SALVE Y ORACIÓN FINAL (en la medalla central) */}
              {pasoActual.tipo === 'salve_final' && (
                <div className="space-y-6">
                  <div className="space-y-2">
                    <h2 className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                      {pasoActual.tituloPaso}
                    </h2>
                    {pasoActual.intencion && (
                      <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                        {pasoActual.intencion}
                      </p>
                    )}
                  </div>

                  <div className="space-y-5">
                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold tracking-wide text-[#1E3A5F] dark:text-[#8FB2DE]">
                        {ORACIONES_ROSARIO.salve.titulo}
                      </h3>
                      <p className="max-w-prose font-serif text-base leading-loose text-[#1F2421] dark:text-[#EDE8DF]">
                        {ORACIONES_ROSARIO.salve.texto}
                      </p>
                    </div>

                    <div className="space-y-2 border-t border-[#E7E2D8]/80 pt-5 dark:border-[#332F29]">
                      <h3 className="text-xs font-semibold tracking-wide text-[#87652D] dark:text-[#D4B277]">
                        {ORACIONES_ROSARIO.oracionFinal.titulo}
                      </h3>
                      <p className="max-w-prose font-serif text-base leading-loose text-[#1F2421] dark:text-[#EDE8DF]">
                        {ORACIONES_ROSARIO.oracionFinal.texto}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Controles amplios y táctiles en la base de la tarjeta */}
            <div className="mt-8 space-y-3 border-t border-[#E7E2D8] pt-6 dark:border-[#332F29]">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={irAnterior}
                  disabled={esPrimerPaso}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-5 py-2.5 text-sm font-medium text-[#1F2421] transition-colors duration-150 hover:border-[#1E3A5F] hover:text-[#1E3A5F] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#332F29] dark:bg-[#26231F] dark:text-[#EDE8DF] dark:hover:border-[#D4B277] dark:hover:text-[#D4B277]"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Anterior</span>
                </button>

                {!esUltimoPaso ? (
                  <button
                    type="button"
                    onClick={irSiguiente}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-md bg-[#1E3A5F] px-6 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#162C49] sm:flex-initial dark:bg-[#D4B277] dark:text-[#151412] dark:hover:bg-[#E0C38E]"
                  >
                    <span>Siguiente cuenta</span>
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={reiniciarRezo}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-md bg-[#1E3A5F] px-6 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#162C49] sm:flex-initial dark:bg-[#D4B277] dark:text-[#151412] dark:hover:bg-[#E0C38E]"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Comenzar de nuevo</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#78746B] dark:text-[#8E877C]">
                <span>También puedes avanzar o retroceder con las flechas ← y → del teclado.</span>
                <button
                  type="button"
                  onClick={reiniciarRezo}
                  className="font-medium text-[#525753] underline-offset-4 hover:text-[#1E3A5F] hover:underline dark:text-[#AEA79B] dark:hover:text-[#D4B277]"
                >
                  Reiniciar rezo
                </button>
              </div>
            </div>
          </div>
        </section>
      ) : (
        /* Vista de esquema completo: los 5 misterios del grupo + todas las oraciones tradicionales */
        <section className="grid items-start gap-8 lg:grid-cols-12">
          <div className="space-y-6 rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 lg:col-span-7 dark:border-[#332F29] dark:bg-[#1E1C19]">
            <header className="space-y-1 border-b border-[#E7E2D8] pb-4 dark:border-[#332F29]">
              <h2 className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                Los cinco {grupoActual.nombre.toLowerCase()}
              </h2>
              <p className="text-sm text-[#525753] dark:text-[#AEA79B]">
                {grupoActual.diasSemanaTexto} · {grupoActual.descripcion}
              </p>
            </header>

            <ol className="space-y-6">
              {grupoActual.misterios.map((m) => (
                <li
                  key={m.numero}
                  className="space-y-2 border-b border-[#E7E2D8]/80 pb-5 last:border-b-0 last:pb-0 dark:border-[#332F29]"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-lg font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                      {m.numero}.º {m.titulo}
                    </h3>
                    <span className="text-xs font-medium text-[#4B3F5E] dark:text-[#C4B5DC]">
                      {m.citaBiblica}
                    </span>
                  </div>
                  <p className="max-w-prose font-serif text-sm italic leading-relaxed text-[#383D3A] dark:text-[#CFC9BE]">
                    {m.textoBiblicoBreve}
                  </p>
                  <p className="text-xs text-[#525753] dark:text-[#AEA79B]">
                    <strong className="font-medium text-[#1F2421] dark:text-[#EDE8DF]">
                      Fruto:
                    </strong>{' '}
                    {m.fruto}.
                  </p>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-6 rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 lg:col-span-5 dark:border-[#332F29] dark:bg-[#1E1C19]">
            <header className="space-y-1 border-b border-[#E7E2D8] pb-4 dark:border-[#332F29]">
              <h2 className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                Oraciones del Santo Rosario
              </h2>
              <p className="text-sm text-[#525753] dark:text-[#AEA79B]">
                Orden tradicional completo desde la Cruz hasta la Oración final.
              </p>
            </header>

            <ol className="space-y-5">
              {ORACIONES_ESQUEMA_ROSARIO.map((oracion, idx) => (
                <li
                  key={oracion.id}
                  className="space-y-1.5 border-b border-[#E7E2D8]/80 pb-4 last:border-b-0 last:pb-0 dark:border-[#332F29]"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-base font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                      {idx + 1}. {oracion.titulo}
                    </h3>
                    <span className="text-[11px] text-[#87652D] dark:text-[#D4B277]">
                      {oracion.momento}
                    </span>
                  </div>
                  <p className="font-serif text-sm leading-relaxed text-[#383D3A] dark:text-[#CFC9BE]">
                    {oracion.texto}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </div>
  );
}
