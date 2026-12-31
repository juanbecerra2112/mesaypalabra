import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  ChevronDown,
  HelpCircle,
  Moon,
  RefreshCw,
  Sun,
  Users,
} from 'lucide-react';
import {
  AYUDA_LITURGIA_HORAS,
  esCanticoDaniel3,
  obtenerAyudaCanticoEvangelico,
  type NotaAyudaLiturgica,
} from '../data/liturgiaHorasAyuda';
import { ORACIONES_ROSARIO } from '../data/rosario';
import {
  FUENTE_DEFECTO_CEE,
  HORAS_META,
  MAPA_HORAS_META,
  OPCIONES_COLOR_LITURGICO,
  formatearFechaISOLocal,
  formatearFechaLargaES,
  type HoraId,
  type HoraLiturgica,
  type ParVR,
} from '../types/liturgiaHoras';
import type { TemaLectura } from '../types/content';
import type {
  OrigenDatosHora,
  ResumenFechaDisponible,
} from '../lib/liturgiaHorasService';
import { EtiquetaFuente } from './EtiquetaFuente';

export interface LiturgiaHorasViewProps {
  hora: HoraLiturgica | null;
  fechaSeleccionada: string;
  horaActiva: HoraId;
  horaSugerida: HoraId;
  cargando?: boolean;
  estadoCarga?: 'ok' | 'no-publicado' | 'no-encontrado' | 'sin-firebase' | 'error';
  mensajeEstado?: string;
  origenDatos?: OrigenDatosHora;
  esOrigenExterno?: boolean;
  urlConsultada?: string;
  fechasDisponibles?: ResumenFechaDisponible[];
  onCambiarHora?: (horaId: HoraId) => void;
  onCambiarFecha?: (fecha: string) => void;
  onRecargar?: () => void;
  tema?: TemaLectura;
  onAlternarTema?: () => void;
  modoVistaPrevia?: boolean;
  onIrAAdmin?: () => void;
}

type ModoLectura = 'continua' | 'paso-a-paso';

interface BloqueLecturaPaso {
  id: string;
  etiqueta: string;
  render: () => React.ReactNode;
}

function BotonAyudaLiturgica({
  id,
  nota,
  abierto,
  onToggle,
}: {
  id: string;
  nota: NotaAyudaLiturgica;
  abierto: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <div className="inline-flex flex-col items-start">
      <button
        type="button"
        onClick={() => onToggle(id)}
        aria-expanded={abierto}
        aria-controls={`ayuda-${id}`}
        aria-label={`Explicación: ${nota.titulo}`}
        className={`inline-flex h-8 w-8 items-center justify-center rounded-full border text-xs font-semibold transition-colors duration-150 ${
          abierto
            ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white dark:border-[#D4B277] dark:bg-[#D4B277] dark:text-[#151412]'
            : 'border-[#B08D57]/50 bg-[#FAF8F5] text-[#87652D] hover:border-[#1E3A5F] hover:text-[#1E3A5F] dark:border-[#D4B277]/45 dark:bg-[#26231F] dark:text-[#D4B277] dark:hover:border-[#EDE8DF]'
        }`}
      >
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}

function PanelAyudaLiturgica({ id, nota }: { id: string; nota: NotaAyudaLiturgica }) {
  return (
    <aside
      id={`ayuda-${id}`}
      role="region"
      aria-label={nota.titulo}
      className="mt-3 rounded-md border border-[#E7E2D8] bg-[#F3EFE8]/65 px-4 py-3.5 text-sm leading-relaxed text-[#383D3A] dark:border-[#332F29] dark:bg-[#26231F] dark:text-[#CFC9BE]"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-sans text-xs font-semibold text-[#1E3A5F] dark:text-[#8FB2DE]">
          {nota.titulo}
        </p>
        <span className="font-sans text-xs tabular-nums text-[#87652D] dark:text-[#D4B277]">
          {nota.referencia}
        </span>
      </div>
      <p className="mt-1.5 text-sm leading-relaxed">{nota.explicacion}</p>
    </aside>
  );
}

function BloqueGloria() {
  return (
    <div className="mt-5 border-t border-dashed border-[#E7E2D8] pt-3.5 font-serif text-[0.95rem] italic leading-relaxed text-[#525753] dark:border-[#332F29] dark:text-[#AEA79B]">
      <span className="mr-2 font-sans text-xs font-semibold not-italic tracking-wide text-[#8A3B32] dark:text-[#D68D83]">
        Doxología
      </span>
      {ORACIONES_ROSARIO.gloria.texto}
    </div>
  );
}

function ListaParesVR({ pares }: { pares: ParVR[] }) {
  return (
    <div className="space-y-2.5">
      {pares.map((par, idx) => {
        if (par.tipo === 'rubrica') {
          return (
            <p
              key={`${idx}-rub`}
              className="font-sans text-xs italic leading-relaxed text-[#87652D] sm:text-sm dark:text-[#D4B277]"
            >
              {par.texto}
            </p>
          );
        }
        return (
          <p
            key={`${idx}-${par.tipo}`}
            className="font-serif text-base leading-[1.75] text-[#1F2421] dark:text-[#EDE8DF]"
          >
            <span
              className={`mr-2 inline-block min-w-[1.5rem] font-sans text-sm font-semibold ${
                par.tipo === 'V'
                  ? 'text-[#8A3B32] dark:text-[#D68D83]'
                  : 'text-[#87652D] dark:text-[#D4B277]'
              }`}
            >
              {par.tipo}.
            </span>
            <span>{par.texto}</span>
          </p>
        );
      })}
    </div>
  );
}

function BloqueEstrofas({
  estrofas,
  modoCoro,
}: {
  estrofas: string[][];
  modoCoro: boolean;
}) {
  return (
    <div className="space-y-4">
      {estrofas.map((estrofa, estIdx) => {
        const esCoroSegundo = estIdx % 2 === 1;
        return (
          <div
            key={estIdx}
            className={`transition-colors duration-150 ${
              modoCoro
                ? esCoroSegundo
                  ? 'rounded-md bg-[#F3EFE8]/85 px-4 py-3 sm:ml-6 dark:bg-[#26231F]'
                  : 'rounded-md bg-[#FAF8F5]/65 px-4 py-3 sm:mr-6 dark:bg-[#191714]'
                : ''
            }`}
          >
            {modoCoro && (
              <p className="mb-1.5 font-sans text-[0.7rem] font-medium tracking-wide text-[#87652D] dark:text-[#D4B277]">
                {esCoroSegundo ? 'Coro 2' : 'Coro 1'}
              </p>
            )}
            <div className="space-y-1 font-serif text-base leading-[1.85] text-[#1F2421] dark:text-[#EDE8DF]">
              {estrofa.map((verso, vIdx) => (
                <p key={vIdx}>{verso}</p>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function LiturgiaHorasView({
  hora,
  fechaSeleccionada,
  horaActiva,
  horaSugerida,
  cargando = false,
  estadoCarga = 'ok',
  mensajeEstado,
  origenDatos = 'ninguno',
  esOrigenExterno = false,
  urlConsultada,
  fechasDisponibles = [],
  onCambiarHora,
  onCambiarFecha,
  onRecargar,
  tema = 'claro',
  onAlternarTema,
  modoVistaPrevia = false,
  onIrAAdmin,
}: LiturgiaHorasViewProps) {
  const [modoLectura, setModoLectura] = useState<ModoLectura>('continua');
  const [modoCoro, setModoCoro] = useState(false);
  const [indicePaso, setIndicePaso] = useState(0);
  const [ayudasAbiertas, setAyudasAbiertas] = useState<Record<string, boolean>>({});
  const [mostrarPadreNuestro, setMostrarPadreNuestro] = useState(false);

  // Reiniciar paso al cambiar de hora o documento
  useEffect(() => {
    setIndicePaso(0);
    setMostrarPadreNuestro(false);
  }, [hora?.fecha, hora?.horaId, horaActiva, fechaSeleccionada]);

  const alternarAyuda = (id: string) => {
    setAyudasAbiertas((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const colorInfo = useMemo(() => {
    const raw = (hora?.colorLiturgico ?? '').trim().toLowerCase();
    return OPCIONES_COLOR_LITURGICO.find((c) => c.id === raw || c.etiqueta.toLowerCase() === raw);
  }, [hora?.colorLiturgico]);

  const pasos = useMemo<BloqueLecturaPaso[]>(() => {
    if (!hora) return [];
    const lista: BloqueLecturaPaso[] = [];

    if (hora.invocacion.length > 0) {
      lista.push({
        id: 'invocacion',
        etiqueta: 'Invocación inicial',
        render: () => (
          <article className="rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
            <header className="mb-4 border-b border-[#E7E2D8] pb-3 dark:border-[#332F29]">
              <h2 className="font-sans text-xs font-semibold tracking-wide text-[#8A3B32] dark:text-[#D68D83]">
                Invocación inicial
              </h2>
            </header>
            <ListaParesVR pares={hora.invocacion} />
          </article>
        ),
      });
    }

    if (hora.invitatorio) {
      const inv = hora.invitatorio;
      const ayudaId = 'invitatorio';
      lista.push({
        id: 'invitatorio',
        etiqueta: 'Invitatorio',
        render: () => (
          <article className="rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
            <header className="mb-4 flex items-center justify-between gap-3 border-b border-[#E7E2D8] pb-3 dark:border-[#332F29]">
              <div>
                <h2 className="font-sans text-xs font-semibold tracking-wide text-[#8A3B32] dark:text-[#D68D83]">
                  Invitatorio
                </h2>
                <p className="mt-1 font-serif text-lg font-medium text-[#1F2421] dark:text-[#EDE8DF]">
                  {inv.titulo}
                </p>
              </div>
              <BotonAyudaLiturgica
                id={ayudaId}
                nota={AYUDA_LITURGIA_HORAS.invitatorio}
                abierto={Boolean(ayudasAbiertas[ayudaId])}
                onToggle={alternarAyuda}
              />
            </header>
            {ayudasAbiertas[ayudaId] && (
              <div className="mb-5">
                <PanelAyudaLiturgica id={ayudaId} nota={AYUDA_LITURGIA_HORAS.invitatorio} />
              </div>
            )}
            {inv.antifona && (
              <p className="mb-5 font-serif text-base leading-relaxed text-[#1F2421] dark:text-[#EDE8DF]">
                <span className="mr-2 font-sans text-xs font-semibold text-[#8A3B32] dark:text-[#D68D83]">
                  Ant.
                </span>
                {inv.antifona}
              </p>
            )}
            <BloqueEstrofas estrofas={inv.estrofas} modoCoro={modoCoro} />
            {inv.incluirGloria && <BloqueGloria />}
            {inv.antifona && (
              <p className="mt-5 border-t border-[#E7E2D8]/80 pt-3.5 font-serif text-base leading-relaxed text-[#1F2421] dark:border-[#332F29] dark:text-[#EDE8DF]">
                <span className="mr-2 font-sans text-xs font-semibold text-[#8A3B32] dark:text-[#D68D83]">
                  Ant.
                </span>
                {inv.antifona}
              </p>
            )}
          </article>
        ),
      });
    }

    if (hora.himno) {
      const himno = hora.himno;
      lista.push({
        id: 'himno',
        etiqueta: 'Himno',
        render: () => (
          <article className="rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
            <header className="mb-5 border-b border-[#E7E2D8] pb-3 dark:border-[#332F29]">
              <h2 className="font-sans text-xs font-semibold tracking-wide text-[#8A3B32] dark:text-[#D68D83]">
                Himno
              </h2>
              {himno.titulo && (
                <p className="mt-1 font-serif text-lg font-medium text-[#1F2421] dark:text-[#EDE8DF]">
                  {himno.titulo}
                </p>
              )}
            </header>
            <BloqueEstrofas estrofas={himno.estrofas} modoCoro={modoCoro} />
          </article>
        ),
      });
    }

    if (hora.salmodia.length > 0) {
      hora.salmodia.forEach((bloque, idx) => {
        const esPrimero = idx === 0;
        const esDaniel = esCanticoDaniel3(bloque.titulo, bloque.cita);
        const ayudaSalmodiaId = `salmodia-${bloque.indice}`;
        const ayudaDanielId = `daniel3-${bloque.indice}`;

        lista.push({
          id: `salmodia-${bloque.indice}`,
          etiqueta: `Salmodia ${bloque.indice}`,
          render: () => (
            <article className="rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
              <header className="mb-5 border-b border-[#E7E2D8] pb-3 dark:border-[#332F29]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-sans text-xs font-semibold tracking-wide text-[#8A3B32] dark:text-[#D68D83]">
                      {esPrimero ? 'Salmodia' : `Salmodia · ${bloque.indice}`}
                    </p>
                    <h3 className="mt-1 font-serif text-xl font-medium text-[#1F2421] dark:text-[#EDE8DF]">
                      {bloque.titulo}
                      {bloque.cita && bloque.cita !== bloque.titulo && (
                        <span className="ml-2 font-sans text-xs font-normal tabular-nums text-[#87652D] dark:text-[#D4B277]">
                          {bloque.cita}
                        </span>
                      )}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    {esPrimero && (
                      <BotonAyudaLiturgica
                        id={ayudaSalmodiaId}
                        nota={AYUDA_LITURGIA_HORAS.salmodia}
                        abierto={Boolean(ayudasAbiertas[ayudaSalmodiaId])}
                        onToggle={alternarAyuda}
                      />
                    )}
                    {esDaniel && (
                      <BotonAyudaLiturgica
                        id={ayudaDanielId}
                        nota={AYUDA_LITURGIA_HORAS.canticoDaniel3}
                        abierto={Boolean(ayudasAbiertas[ayudaDanielId])}
                        onToggle={alternarAyuda}
                      />
                    )}
                  </div>
                </div>

                {esPrimero && ayudasAbiertas[ayudaSalmodiaId] && (
                  <PanelAyudaLiturgica
                    id={ayudaSalmodiaId}
                    nota={AYUDA_LITURGIA_HORAS.salmodia}
                  />
                )}
                {esDaniel && ayudasAbiertas[ayudaDanielId] && (
                  <PanelAyudaLiturgica
                    id={ayudaDanielId}
                    nota={AYUDA_LITURGIA_HORAS.canticoDaniel3}
                  />
                )}
              </header>

              {bloque.antifonaInicial && (
                <p className="mb-5 font-serif text-base leading-relaxed text-[#1F2421] dark:text-[#EDE8DF]">
                  <span className="mr-2 font-sans text-xs font-semibold text-[#8A3B32] dark:text-[#D68D83]">
                    Ant. {bloque.indice}.
                  </span>
                  {bloque.antifonaInicial}
                </p>
              )}

              <BloqueEstrofas estrofas={bloque.estrofas} modoCoro={modoCoro} />

              {bloque.rubrica && (
                <p className="mt-5 font-sans text-xs italic text-[#87652D] sm:text-sm dark:text-[#D4B277]">
                  {bloque.rubrica}
                </p>
              )}

              {bloque.incluirGloria && <BloqueGloria />}

              {bloque.antifonaFinal && (
                <p className="mt-5 border-t border-[#E7E2D8]/80 pt-3.5 font-serif text-base leading-relaxed text-[#1F2421] dark:border-[#332F29] dark:text-[#EDE8DF]">
                  <span className="mr-2 font-sans text-xs font-semibold text-[#8A3B32] dark:text-[#D68D83]">
                    Ant.
                  </span>
                  {bloque.antifonaFinal}
                </p>
              )}
            </article>
          ),
        });
      });
    }

    if (hora.lecturaBreve) {
      const lb = hora.lecturaBreve;
      lista.push({
        id: 'lectura-breve',
        etiqueta: 'Lectura breve',
        render: () => (
          <article className="rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
            <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E7E2D8] pb-3 dark:border-[#332F29]">
              <h2 className="font-sans text-xs font-semibold tracking-wide text-[#8A3B32] dark:text-[#D68D83]">
                Lectura breve
              </h2>
              {lb.cita && (
                <span className="font-sans text-xs font-medium tabular-nums text-[#87652D] dark:text-[#D4B277]">
                  {lb.cita}
                </span>
              )}
            </header>
            <p className="font-serif text-base leading-[1.85] text-[#1F2421] dark:text-[#EDE8DF]">
              {lb.texto}
            </p>
          </article>
        ),
      });
    }

    if (hora.responsorio && hora.responsorio.length > 0) {
      const resp = hora.responsorio;
      lista.push({
        id: 'responsorio',
        etiqueta: 'Responsorio breve',
        render: () => (
          <article className="rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
            <header className="mb-4 border-b border-[#E7E2D8] pb-3 dark:border-[#332F29]">
              <h2 className="font-sans text-xs font-semibold tracking-wide text-[#8A3B32] dark:text-[#D68D83]">
                Responsorio breve
              </h2>
            </header>
            <ListaParesVR pares={resp} />
          </article>
        ),
      });
    }

    if (hora.canticoEvangelico) {
      const cant = hora.canticoEvangelico;
      const notaCantico = obtenerAyudaCanticoEvangelico(hora.horaId, cant.titulo);
      const ayudaId = 'cantico-evangelico';

      lista.push({
        id: 'cantico-evangelico',
        etiqueta: 'Cántico evangélico',
        render: () => (
          <article className="rounded-md border border-[#B08D57]/45 bg-white p-6 sm:p-8 dark:border-[#D4B277]/40 dark:bg-[#1E1C19]">
            <header className="mb-5 border-b border-[#E7E2D8] pb-3 dark:border-[#332F29]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-sans text-xs font-semibold tracking-wide text-[#8A3B32] dark:text-[#D68D83]">
                    Cántico evangélico
                  </p>
                  <h3 className="mt-1 font-serif text-xl font-medium text-[#1F2421] dark:text-[#EDE8DF]">
                    {cant.titulo}
                    {cant.cita && (
                      <span className="ml-2 font-sans text-xs font-normal tabular-nums text-[#87652D] dark:text-[#D4B277]">
                        {cant.cita}
                      </span>
                    )}
                  </h3>
                </div>
                <BotonAyudaLiturgica
                  id={ayudaId}
                  nota={notaCantico}
                  abierto={Boolean(ayudasAbiertas[ayudaId])}
                  onToggle={alternarAyuda}
                />
              </div>
              {ayudasAbiertas[ayudaId] && (
                <PanelAyudaLiturgica id={ayudaId} nota={notaCantico} />
              )}
            </header>

            {cant.antifonaInicial && (
              <p className="mb-5 font-serif text-base leading-relaxed text-[#1F2421] dark:text-[#EDE8DF]">
                <span className="mr-2 font-sans text-xs font-semibold text-[#8A3B32] dark:text-[#D68D83]">
                  Ant.
                </span>
                {cant.antifonaInicial}
              </p>
            )}

            <BloqueEstrofas estrofas={cant.estrofas} modoCoro={modoCoro} />

            {cant.incluirGloria && <BloqueGloria />}

            {cant.antifonaFinal && (
              <p className="mt-5 border-t border-[#E7E2D8]/80 pt-3.5 font-serif text-base leading-relaxed text-[#1F2421] dark:border-[#332F29] dark:text-[#EDE8DF]">
                <span className="mr-2 font-sans text-xs font-semibold text-[#8A3B32] dark:text-[#D68D83]">
                  Ant.
                </span>
                {cant.antifonaFinal}
              </p>
            )}
          </article>
        ),
      });
    }

    if (hora.preces) {
      const preces = hora.preces;
      const ayudaId = 'preces';
      const tienePadreNuestro =
        Boolean(preces.transicionPadreNuestro?.toLowerCase().includes('padre nuestro')) ||
        preces.intenciones.some((i) => i.toLowerCase().includes('padre nuestro'));

      lista.push({
        id: 'preces',
        etiqueta: 'Preces',
        render: () => (
          <article className="rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
            <header className="mb-5 border-b border-[#E7E2D8] pb-3 dark:border-[#332F29]">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-sans text-xs font-semibold tracking-wide text-[#8A3B32] dark:text-[#D68D83]">
                  Preces
                </h2>
                <BotonAyudaLiturgica
                  id={ayudaId}
                  nota={AYUDA_LITURGIA_HORAS.preces}
                  abierto={Boolean(ayudasAbiertas[ayudaId])}
                  onToggle={alternarAyuda}
                />
              </div>
              {ayudasAbiertas[ayudaId] && (
                <PanelAyudaLiturgica id={ayudaId} nota={AYUDA_LITURGIA_HORAS.preces} />
              )}
            </header>

            <div className="space-y-4">
              {preces.introduccion && (
                <p className="font-serif text-base leading-relaxed text-[#1F2421] dark:text-[#EDE8DF]">
                  {preces.introduccion}
                </p>
              )}

              {preces.respuesta && (
                <p className="font-serif text-base italic text-[#525753] dark:text-[#AEA79B]">
                  <span className="mr-2 font-sans text-xs font-semibold not-italic text-[#87652D] dark:text-[#D4B277]">
                    R.
                  </span>
                  {preces.respuesta}
                </p>
              )}

              {preces.intenciones.length > 0 && (
                <ul className="space-y-4 pt-1">
                  {preces.intenciones.map((intencion, idx) => (
                    <li
                      key={idx}
                      className="space-y-1.5 border-b border-[#E7E2D8]/60 pb-3.5 last:border-b-0 last:pb-0 dark:border-[#332F29]/70"
                    >
                      <p className="font-serif text-base leading-[1.75] text-[#1F2421] dark:text-[#EDE8DF]">
                        {intencion}
                      </p>
                      {preces.respuesta && (
                        <p className="font-serif text-sm italic text-[#525753] dark:text-[#AEA79B]">
                          <span className="mr-1.5 font-sans text-xs font-semibold not-italic text-[#87652D] dark:text-[#D4B277]">
                            R.
                          </span>
                          {preces.respuesta}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              {preces.rubrica && (
                <p className="font-sans text-xs italic text-[#87652D] sm:text-sm dark:text-[#D4B277]">
                  {preces.rubrica}
                </p>
              )}

              {(preces.transicionPadreNuestro || tienePadreNuestro) && (
                <div className="space-y-3 border-t border-[#E7E2D8] pt-4 dark:border-[#332F29]">
                  {preces.transicionPadreNuestro && (
                    <p className="font-serif text-base leading-relaxed text-[#1F2421] dark:text-[#EDE8DF]">
                      {preces.transicionPadreNuestro}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() => setMostrarPadreNuestro((prev) => !prev)}
                    aria-expanded={mostrarPadreNuestro}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-3.5 py-2 text-xs font-medium text-[#1E3A5F] transition-colors duration-150 hover:border-[#B08D57] dark:border-[#332F29] dark:bg-[#26231F] dark:text-[#D4B277]"
                  >
                    <span>
                      {mostrarPadreNuestro
                        ? 'Ocultar Padre nuestro'
                        : 'Ver Padre nuestro completo'}
                    </span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${
                        mostrarPadreNuestro ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {mostrarPadreNuestro && (
                    <div className="rounded-md border border-[#E7E2D8] bg-[#F3EFE8]/60 p-4 font-serif text-base leading-[1.8] text-[#1F2421] dark:border-[#332F29] dark:bg-[#26231F] dark:text-[#EDE8DF]">
                      <p className="mb-1.5 font-sans text-xs font-semibold text-[#87652D] dark:text-[#D4B277]">
                        Padre nuestro
                      </p>
                      <p>{ORACIONES_ROSARIO.padrenuestro.texto}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </article>
        ),
      });
    }

    if (hora.oracion.trim().length > 0) {
      lista.push({
        id: 'oracion',
        etiqueta: 'Oración',
        render: () => (
          <article className="rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
            <header className="mb-4 border-b border-[#E7E2D8] pb-3 dark:border-[#332F29]">
              <h2 className="font-sans text-xs font-semibold tracking-wide text-[#8A3B32] dark:text-[#D68D83]">
                Oración
              </h2>
            </header>
            <div className="space-y-3 font-serif text-base leading-[1.85] text-[#1F2421] dark:text-[#EDE8DF]">
              {hora.oracion.split(/\n{2,}/).map((parrafo, idx) => (
                <p key={idx}>{parrafo}</p>
              ))}
            </div>
          </article>
        ),
      });
    }

    if (hora.conclusion.length > 0) {
      lista.push({
        id: 'conclusion',
        etiqueta: 'Conclusión',
        render: () => (
          <article className="rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
            <header className="mb-4 border-b border-[#E7E2D8] pb-3 dark:border-[#332F29]">
              <h2 className="font-sans text-xs font-semibold tracking-wide text-[#8A3B32] dark:text-[#D68D83]">
                Conclusión
              </h2>
            </header>
            <ListaParesVR pares={hora.conclusion} />
          </article>
        ),
      });
    }

    if (hora.seccionesExtra && hora.seccionesExtra.length > 0) {
      hora.seccionesExtra.forEach((sec, idx) => {
        lista.push({
          id: `extra-${idx}`,
          etiqueta: sec.titulo,
          render: () => (
            <article className="rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
              <header className="mb-4 border-b border-[#E7E2D8] pb-3 dark:border-[#332F29]">
                <h2 className="font-sans text-xs font-semibold tracking-wide text-[#8A3B32] dark:text-[#D68D83]">
                  {sec.titulo}
                </h2>
              </header>
              <div className="space-y-4 font-serif text-base leading-[1.85] text-[#1F2421] dark:text-[#EDE8DF]">
                {sec.bloques.map((bloque, bIdx) => (
                  <p key={bIdx} className="whitespace-pre-line">
                    {bloque}
                  </p>
                ))}
              </div>
            </article>
          ),
        });
      });
    }

    return lista;
  }, [hora, modoCoro, ayudasAbiertas, mostrarPadreNuestro]);

  // Navegación con flechas de teclado en modo paso a paso
  useEffect(() => {
    if (modoLectura !== 'paso-a-paso' || pasos.length === 0 || modoVistaPrevia) return;
    const manejarTecla = (evento: KeyboardEvent) => {
      const target = evento.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (evento.key === 'ArrowRight') {
        evento.preventDefault();
        setIndicePaso((prev) => Math.min(prev + 1, pasos.length - 1));
      } else if (evento.key === 'ArrowLeft') {
        evento.preventDefault();
        setIndicePaso((prev) => Math.max(prev - 1, 0));
      }
    };
    window.addEventListener('keydown', manejarTecla);
    return () => window.removeEventListener('keydown', manejarTecla);
  }, [modoLectura, pasos.length, modoVistaPrevia]);

  const pasoSeguro = Math.min(indicePaso, Math.max(0, pasos.length - 1));
  const metaHoraActiva = MAPA_HORAS_META[horaActiva];

  return (
    <div className="space-y-8">
      {/* Encabezado editorial (solo en vista pública) */}
      {!modoVistaPrevia && (
        <section className="space-y-4 border-b border-[#E7E2D8] pb-7 dark:border-[#332F29]">
          <EtiquetaFuente
            naturaleza="liturgia"
            referencia="Liturgia de las Horas · CIC 1174–1178"
          />
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-2">
              <h1 className="font-serif text-3xl font-semibold text-[#1F2421] sm:text-4xl dark:text-[#EDE8DF]">
                Liturgia de las Horas
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                La oración diaria de la Iglesia para santificar el curso del día con salmos,
                lecturas bíblicas, cánticos evangélicos e intercesiones.
              </p>
            </div>

            {onCambiarFecha && (
              <div className="flex items-center gap-2 shrink-0">
                <Calendar
                  className="h-4 w-4 text-[#87652D] dark:text-[#D4B277]"
                  aria-hidden="true"
                />
                <label htmlFor="selector-fecha-horas" className="sr-only">
                  Seleccionar fecha litúrgica
                </label>
                <input
                  id="selector-fecha-horas"
                  type="date"
                  value={fechaSeleccionada}
                  onChange={(e) => {
                    if (e.target.value) onCambiarFecha(e.target.value);
                  }}
                  className="min-h-[40px] rounded-md border border-[#E7E2D8] bg-white px-3 text-sm tabular-nums text-[#1F2421] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]"
                />
                {onRecargar && (
                  <button
                    type="button"
                    onClick={onRecargar}
                    aria-label="Actualizar desde Firestore"
                    title="Actualizar desde Firestore"
                    className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[#E7E2D8] bg-white text-[#525753] transition-colors hover:border-[#1E3A5F] hover:text-[#1E3A5F] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B] dark:hover:border-[#D4B277]"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Selector de las 7 horas en pestañas discretas */}
          {onCambiarHora && (
            <div className="space-y-2 pt-2">
              <div
                role="tablist"
                aria-label="Horas litúrgicas del día"
                className="flex flex-wrap gap-1.5 rounded-lg border border-[#E7E2D8] bg-[#F3EFE8]/80 p-1 dark:border-[#332F29] dark:bg-[#1B1916]"
              >
                {HORAS_META.map((item) => {
                  const activa = item.id === horaActiva;
                  const sugerida = item.id === horaSugerida;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={activa}
                      onClick={() => onCambiarHora(item.id)}
                      className={`min-h-[40px] whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-150 sm:text-sm ${
                        activa
                          ? 'bg-white text-[#1E3A5F] shadow-sm dark:bg-[#26231F] dark:text-[#D4B277]'
                          : 'text-[#525753] hover:text-[#1F2421] dark:text-[#AEA79B] dark:hover:text-[#EDE8DF]'
                      }`}
                    >
                      <span>{item.etiquetaCorta}</span>
                      {sugerida && (
                        <span className="ml-1.5 text-[0.7rem] font-normal text-[#87652D] dark:text-[#D4B277]">
                          · hoy
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-[#525753] dark:text-[#AEA79B]">
                {formatearFechaLargaES(fechaSeleccionada)}
                <span aria-hidden="true" className="mx-2 text-[#8E897E]">
                  ·
                </span>
                <span>
                  Sugerida según la hora actual: {MAPA_HORAS_META[horaSugerida].nombre}
                </span>
                {origenDatos !== 'ninguno' && hora && (
                  <>
                    <span aria-hidden="true" className="mx-2 text-[#8E897E]">
                      ·
                    </span>
                    <span>
                      {origenDatos === 'cache'
                        ? esOrigenExterno
                          ? 'Caché local (fuente externa)'
                          : 'Lectura en caché local'
                        : origenDatos === 'git'
                          ? 'Cargada automáticamente desde repositorio externo'
                          : 'Cargada desde Firestore'}
                    </span>
                  </>
                )}
              </p>
            </div>
          )}
        </section>
      )}

      {/* Encabezado de la hora + controles discretos */}
      {hora && !cargando && (
        <section className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#525753] dark:text-[#AEA79B]">
                <span>{metaHoraActiva.subtituloTradicional}</span>
                {hora.tiempoLiturgico && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{hora.tiempoLiturgico}</span>
                  </>
                )}
                {colorInfo && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className="inline-block h-2.5 w-2.5 rounded-[2px] border border-black/15 dark:border-white/20"
                        style={{ backgroundColor: colorInfo.swatch }}
                      />
                      <span>Color {colorInfo.etiqueta.toLowerCase()}</span>
                    </span>
                  </>
                )}
              </div>
              <h2 className="font-serif text-2xl font-semibold text-[#1F2421] sm:text-3xl dark:text-[#EDE8DF]">
                {hora.titulo}
                {hora.subtitulo && (
                  <span className="ml-2 font-serif text-lg font-normal italic text-[#525753] dark:text-[#AEA79B]">
                    ({hora.subtitulo})
                  </span>
                )}
              </h2>
            </div>

            {/* Controles discretos: lectura continua/paso a paso, modo coro y modo nocturno en Completas */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Modo de lectura"
                className="inline-flex items-center rounded-md border border-[#E7E2D8] bg-[#F3EFE8] p-0.5 dark:border-[#332F29] dark:bg-[#1B1916]"
              >
                <button
                  type="button"
                  onClick={() => setModoLectura('continua')}
                  aria-pressed={modoLectura === 'continua'}
                  className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                    modoLectura === 'continua'
                      ? 'bg-white text-[#1E3A5F] shadow-sm dark:bg-[#26231F] dark:text-[#D4B277]'
                      : 'text-[#525753] hover:text-[#1F2421] dark:text-[#AEA79B]'
                  }`}
                >
                  Lectura continua
                </button>
                <button
                  type="button"
                  onClick={() => setModoLectura('paso-a-paso')}
                  aria-pressed={modoLectura === 'paso-a-paso'}
                  className={`whitespace-nowrap rounded px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                    modoLectura === 'paso-a-paso'
                      ? 'bg-white text-[#1E3A5F] shadow-sm dark:bg-[#26231F] dark:text-[#D4B277]'
                      : 'text-[#525753] hover:text-[#1F2421] dark:text-[#AEA79B]'
                  }`}
                >
                  Paso a paso
                </button>
              </div>

              <button
                type="button"
                onClick={() => setModoCoro((prev) => !prev)}
                aria-pressed={modoCoro}
                className={`inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                  modoCoro
                    ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white dark:border-[#D4B277] dark:bg-[#D4B277] dark:text-[#151412]'
                    : 'border-[#E7E2D8] bg-white text-[#525753] hover:text-[#1F2421] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]'
                }`}
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Modo coro / alternado</span>
              </button>

              {horaActiva === 'completas' && onAlternarTema && (
                <button
                  type="button"
                  onClick={onAlternarTema}
                  className="inline-flex min-h-[36px] whitespace-nowrap items-center gap-1.5 rounded-md border border-[#B08D57]/45 bg-[#FAF8F5] px-3 py-1.5 text-xs font-medium text-[#87652D] transition-colors duration-150 hover:border-[#1E3A5F] hover:text-[#1E3A5F] dark:border-[#D4B277]/45 dark:bg-[#26231F] dark:text-[#D4B277]"
                >
                  {tema === 'claro' ? (
                    <>
                      <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Modo nocturno</span>
                    </>
                  ) : (
                    <>
                      <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Modo pergamino</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Estado de carga */}
      {cargando && (
        <div
          role="status"
          className="rounded-md border border-[#E7E2D8] bg-white p-8 text-center dark:border-[#332F29] dark:bg-[#1E1C19]"
        >
          <p className="font-serif text-lg text-[#1F2421] dark:text-[#EDE8DF]">
            Cargando {metaHoraActiva.nombre}...
          </p>
          <p className="mt-1 text-xs text-[#525753] dark:text-[#AEA79B]">
            Consultando texto litúrgico para el {formatearFechaLargaES(fechaSeleccionada)}.
          </p>
        </div>
      )}

      {/* Estado vacío / pendiente de publicación / error de carga */}
      {!cargando && !hora && !modoVistaPrevia && (
        <section className="rounded-md border border-[#E7E2D8] bg-white p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
          <div className="mx-auto max-w-xl space-y-4 text-center">
            <BookOpen
              className="mx-auto h-7 w-7 text-[#B08D57] dark:text-[#D4B277]"
              aria-hidden="true"
            />
            {estadoCarga === 'no-publicado' ? (
              <>
                <h2 className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                  Textos aún no disponibles para esta fecha
                </h2>
                <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                  La fuente externa todavía no ha publicado la Liturgia de las Horas de este
                  día. Puedes volver a la fecha de hoy o cargarla desde /admin.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  {onCambiarFecha && (
                    <button
                      type="button"
                      onClick={() => onCambiarFecha(formatearFechaISOLocal(new Date()))}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#1E3A5F] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#162C49] dark:bg-[#D4B277] dark:text-[#151412] dark:hover:bg-[#E0C38E]"
                    >
                      <span>Volver a hoy</span>
                    </button>
                  )}
                </div>

                {onIrAAdmin && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={onIrAAdmin}
                      className="text-xs font-medium text-[#1E3A5F] underline underline-offset-4 hover:text-[#162C49] dark:text-[#8FB2DE]"
                    >
                      Cargar desde /admin
                    </button>
                  </div>
                )}

                {urlConsultada && (
                  <details className="mx-auto max-w-lg pt-2 text-left">
                    <summary className="cursor-pointer text-center text-xs text-[#78746B] hover:text-[#525753] dark:text-[#8E877C] dark:hover:text-[#AEA79B]">
                      Ver detalle de consulta
                    </summary>
                    <p className="mt-2 break-all rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-3 py-2 font-mono text-[0.72rem] text-[#525753] dark:border-[#332F29] dark:bg-[#151412] dark:text-[#AEA79B]">
                      {urlConsultada}
                    </p>
                  </details>
                )}
              </>
            ) : (
              <>
                <h2 className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                  {estadoCarga === 'sin-firebase'
                    ? 'Conexión de datos pendiente'
                    : estadoCarga === 'error'
                      ? 'No se pudo cargar esta hora'
                      : 'Aún no se ha cargado esta hora'}
                </h2>
                <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                  {mensajeEstado ??
                    `Todavía no hay texto guardado para ${metaHoraActiva.nombre} del ${formatearFechaLargaES(
                      fechaSeleccionada
                    )}.`}
                </p>

                {urlConsultada && (
                  <p className="break-all rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-3 py-2 font-mono text-[0.72rem] text-[#525753] dark:border-[#332F29] dark:bg-[#151412] dark:text-[#AEA79B]">
                    URL consultada: {urlConsultada}
                  </p>
                )}

                {onRecargar && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={onRecargar}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#1E3A5F] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#162C49] dark:bg-[#D4B277] dark:text-[#151412] dark:hover:bg-[#E0C38E]"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      <span>Reintentar carga automática</span>
                    </button>
                  </div>
                )}

                {onIrAAdmin && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={onIrAAdmin}
                      className="text-xs font-medium text-[#1E3A5F] underline underline-offset-4 hover:text-[#162C49] dark:text-[#8FB2DE]"
                    >
                      Cargar textos desde el panel de administración (/admin)
                    </button>
                  </div>
                )}
              </>
            )}

            {fechasDisponibles.length > 0 && onCambiarFecha && (
              <div className="border-t border-[#E7E2D8] pt-5 dark:border-[#332F29]">
                <p className="mb-3 text-xs font-medium text-[#525753] dark:text-[#AEA79B]">
                  Fechas con horas disponibles:
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  {fechasDisponibles.map((item) => (
                    <button
                      key={item.fecha}
                      type="button"
                      onClick={() => {
                        onCambiarFecha(item.fecha);
                        if (
                          onCambiarHora &&
                          item.horasDisponibles.length > 0 &&
                          !item.horasDisponibles.includes(horaActiva)
                        ) {
                          onCambiarHora(item.horasDisponibles[0]);
                        }
                      }}
                      className="rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-3 py-1.5 text-xs tabular-nums text-[#1E3A5F] transition-colors hover:border-[#1E3A5F] dark:border-[#332F29] dark:bg-[#26231F] dark:text-[#D4B277]"
                    >
                      {item.fecha}
                      {item.horasDisponibles.length > 0 && (
                        <span className="ml-1.5 text-[#525753] dark:text-[#AEA79B]">
                          ({item.horasDisponibles.length})
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Cuerpo del breviario */}
      {!cargando && hora && pasos.length > 0 && (
        <section className="mx-auto max-w-3xl space-y-6">
          {modoLectura === 'continua' ? (
            <div className="space-y-6">
              {pasos.map((paso) => (
                <div key={paso.id}>{paso.render()}</div>
              ))}
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525753] dark:text-[#AEA79B]">
                <span className="font-medium text-[#1E3A5F] dark:text-[#D4B277]">
                  {pasos[pasoSeguro].etiqueta}
                </span>
                <span className="tabular-nums">
                  Paso {pasoSeguro + 1} de {pasos.length}
                </span>
              </div>

              <div
                aria-hidden="true"
                className="h-1 w-full overflow-hidden rounded-full bg-[#E7E2D8] dark:bg-[#332F29]"
              >
                <div
                  className="h-full bg-[#B08D57] transition-all duration-200 dark:bg-[#D4B277]"
                  style={{ width: `${((pasoSeguro + 1) / pasos.length) * 100}%` }}
                />
              </div>

              <div>{pasos[pasoSeguro].render()}</div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setIndicePaso((prev) => Math.max(prev - 1, 0))}
                  disabled={pasoSeguro === 0}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#E7E2D8] bg-white px-4 py-2 text-sm font-medium text-[#1F2421] transition-colors hover:border-[#1E3A5F] disabled:opacity-45 dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Anterior</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setIndicePaso((prev) => Math.min(prev + 1, pasos.length - 1))
                  }
                  disabled={pasoSeguro >= pasos.length - 1}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#1E3A5F] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#162C49] disabled:opacity-45 dark:bg-[#D4B277] dark:text-[#151412] dark:hover:bg-[#E0C38E]"
                >
                  <span>Siguiente</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* Nota transparente de fuente al pie */}
          <footer className="space-y-1.5 border-t border-[#E7E2D8] pt-5 text-xs leading-relaxed text-[#525753] dark:border-[#332F29] dark:text-[#AEA79B]">
            <p>
              {hora.fuente || FUENTE_DEFECTO_CEE} — texto cargado en Mesa y Palabra.
              {hora.edicion ? ` ${hora.edicion}.` : ''}
            </p>
            {(esOrigenExterno || hora.origen === 'git') && !modoVistaPrevia && (
              <p className="italic text-[#87652D] dark:text-[#D4B277]">
                Cargado automáticamente desde repositorio externo (edición litúrgica en español — CEE)
              </p>
            )}
          </footer>
        </section>
      )}
    </div>
  );
}
