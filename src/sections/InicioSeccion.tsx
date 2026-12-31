import { useState } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { DECLARACION_PROYECTO } from '../data/fuentes';
import { FICHAS_LITURGIA } from '../data/liturgia';
import { FICHAS_CANONICAS } from '../data/canonico';
import { GRUPOS_MISTERIOS } from '../data/rosario';
import type { InfoDiaLiturgico, NaturalezaFuente, SeccionId } from '../types/content';
import { COLOR_LITURGICO_ESTILOS, obtenerMisteriosPorDiaSemana } from '../utils/liturgyCalendar';
import { EtiquetaFuente } from '../components/EtiquetaFuente';
import { ImagenEditorial } from '../components/ImagenEditorial';

const IMAGEN_PORTADA = '/src/assets/images/hero_mesa_palabra_1797365018818.jpg';

interface InicioSeccionProps {
  infoDia: InfoDiaLiturgico;
  onNavegar: (seccion: SeccionId) => void;
}

interface PildoraAltar {
  id: string;
  titulo: string;
  naturaleza: NaturalezaFuente;
  referencia: string;
  resumen: string;
  detalle: string;
  seccionDestino: SeccionId;
  etiquetaEnlace: string;
}

const PILDORAS_ALTAR: PildoraAltar[] = [
  {
    id: 'corporal',
    titulo: FICHAS_LITURGIA.find((f) => f.id === 'corporal')!.nombre,
    naturaleza: 'liturgia',
    referencia: FICHAS_LITURGIA.find((f) => f.id === 'corporal')!.citaOficial,
    resumen: FICHAS_LITURGIA.find((f) => f.id === 'corporal')!.resumenCorto,
    detalle: FICHAS_LITURGIA.find((f) => f.id === 'corporal')!.notaObservacion,
    seccionDestino: 'liturgia',
    etiquetaEnlace: 'Explorar Liturgia y Altar',
  },
  {
    id: 'evangeliario',
    titulo: FICHAS_LITURGIA.find((f) => f.id === 'evangeliario')!.nombre,
    naturaleza: 'liturgia',
    referencia: FICHAS_LITURGIA.find((f) => f.id === 'evangeliario')!.citaOficial,
    resumen: FICHAS_LITURGIA.find((f) => f.id === 'evangeliario')!.resumenCorto,
    detalle: FICHAS_LITURGIA.find((f) => f.id === 'evangeliario')!.notaObservacion,
    seccionDestino: 'liturgia',
    etiquetaEnlace: 'Explorar Libros litúrgicos',
  },
  {
    id: 'parroquia',
    titulo: 'Qué es una parroquia según el Derecho Canónico',
    naturaleza: 'norma',
    referencia: FICHAS_CANONICAS[0].canonPrincipal,
    resumen: FICHAS_CANONICAS[0].explicacionClara,
    detalle: 'Contenido formativo basado en el Código de Derecho Canónico vigente.',
    seccionDestino: 'canonico',
    etiquetaEnlace: 'Explorar Derecho Canónico',
  },
  {
    id: 'caliz',
    titulo: FICHAS_LITURGIA.find((f) => f.id === 'caliz')!.nombre,
    naturaleza: 'liturgia',
    referencia: FICHAS_LITURGIA.find((f) => f.id === 'caliz')!.citaOficial,
    resumen: FICHAS_LITURGIA.find((f) => f.id === 'caliz')!.resumenCorto,
    detalle: FICHAS_LITURGIA.find((f) => f.id === 'caliz')!.notaObservacion,
    seccionDestino: 'liturgia',
    etiquetaEnlace: 'Ver vasos sagrados',
  },
];

const AREAS_TEMATICAS: {
  numero: string;
  id: SeccionId;
  titulo: string;
  naturaleza: NaturalezaFuente;
  referencia: string;
  descripcion: string;
}[] = [
  {
    numero: '01',
    id: 'rosario',
    titulo: 'Santo Rosario',
    naturaleza: 'devocion',
    referencia: 'Misterios del día y guía paso a paso',
    descripcion:
      'Oración contemplativa con detección automática de los misterios del día, contador sereno de decenas y esquema completo.',
  },
  {
    numero: '02',
    id: 'lecturas',
    titulo: 'Lecturas del día',
    naturaleza: 'liturgia',
    referencia: 'Leccionario Romano · OLM',
    descripcion:
      'Primera lectura, salmo responsorial, segunda lectura y Evangelio con contexto litúrgico del altar y enlace al Catecismo.',
  },
  {
    numero: '03',
    id: 'biblia',
    titulo: 'Sagrada Escritura',
    naturaleza: 'escritura',
    referencia: '73 libros · 46 AT y 27 NT',
    descripcion:
      'Mapa temático completo de la Biblia Católica con buscador, explicación de los deuterocanónicos y uso litúrgico en la Misa.',
  },
  {
    numero: '04',
    id: 'liturgia',
    titulo: 'Liturgia y Altar',
    naturaleza: 'liturgia',
    referencia: 'Misal Romano · IGMR',
    descripcion:
      'Lo que suele quedar oculto para la asamblea: libros litúrgicos, vasos sagrados, mantelería y ornamentos explicados con rigor.',
  },
  {
    numero: '05',
    id: 'catecismo',
    titulo: 'Catecismo y Fe',
    naturaleza: 'doctrina',
    referencia: '4 pilares · CIC',
    descripcion:
      'Explorador ordenado por las cuatro partes del Catecismo de la Iglesia Católica con citas exactas y lenguaje cercano.',
  },
  {
    numero: '06',
    id: 'canonico',
    titulo: 'Derecho Canónico',
    naturaleza: 'norma',
    referencia: 'Código de 1983 · can.',
    descripcion:
      'Guía formativa sobre cómo se organiza la Iglesia en lo cotidiano: parroquia, bautismo, matrimonio y derechos de los fieles.',
  },
];

export function InicioSeccion({ infoDia, onNavegar }: InicioSeccionProps) {
  const [indicePildora, setIndicePildora] = useState(0);

  const pildoraActual = PILDORAS_ALTAR[indicePildora];
  const grupoMisteriosHoyId = obtenerMisteriosPorDiaSemana(infoDia.diaSemanaIndice);
  const grupoMisteriosHoy = GRUPOS_MISTERIOS.find((g) => g.id === grupoMisteriosHoyId)!;
  const estiloColor = COLOR_LITURGICO_ESTILOS[infoDia.colorLiturgico];

  const siguientePildora = () => {
    setIndicePildora((prev) => (prev + 1) % PILDORAS_ALTAR.length);
  };

  return (
    <div className="space-y-14">
      {/* Encabezado sobrio y declaración de transparencia */}
      <section aria-labelledby="titulo-portada" className="grid items-stretch gap-8 lg:grid-cols-12">
        <div className="flex flex-col justify-between space-y-6 lg:col-span-7">
          <div className="space-y-4">
            <p className="text-xs font-medium tracking-wider text-[#B08D57] dark:text-[#D4B277]">
              Iniciativa laica · Gratuita · Sin fines de lucro
            </p>
            <h1
              id="titulo-portada"
              className="font-serif text-4xl font-semibold leading-tight tracking-tight text-[#1F2421] sm:text-5xl dark:text-[#EDE8DF]"
            >
              Mesa y Palabra
            </h1>
            <p className="max-w-2xl font-serif text-lg leading-relaxed text-[#383D3A] dark:text-[#CFC9BE]">
              Un espacio sereno para leer las Escrituras, orar y comprender qué se celebra en el
              altar y cómo se organiza la Iglesia Católica, siempre a partir de sus fuentes oficiales.
            </p>
          </div>

          <div className="border-t border-[#E7E2D8] pt-5 dark:border-[#332F29]">
            <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
              {DECLARACION_PROYECTO.resumenPortada}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <button
                type="button"
                onClick={() => onNavegar('proyecto')}
                className="inline-flex items-center gap-1.5 font-medium text-[#1E3A5F] underline-offset-4 hover:underline dark:text-[#8FB2DE]"
              >
                <span>Leer criterios editoriales y fuentes oficiales</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <ImagenEditorial
            src={IMAGEN_PORTADA}
            alt="Mesa de altar cubierta de lino blanco con un Misal Romano abierto y cáliz bajo luz natural"
            pieDeFoto="La mesa de la Palabra y la mesa del Altar conforman un solo acto de culto (CIC 1349)."
            relacionAspecto="auto"
            claseContenedor="flex h-full flex-col"
            claseImagen="min-h-[240px] lg:h-full"
          />
        </div>
      </section>

      {/* Bloque destacado del día + Tarjeta "Lo que ocurre en el altar" */}
      <section
        aria-label="Jornada litúrgica y píldora educativa"
        className="grid gap-6 lg:grid-cols-12"
      >
        {/* Bloque destacado del día */}
        <article className="flex flex-col justify-between rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 lg:col-span-7 dark:border-[#332F29] dark:bg-[#1E1C19]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E7E2D8] pb-4 dark:border-[#332F29]">
              <EtiquetaFuente
                naturaleza="liturgia"
                referencia={infoDia.referenciaLiturgica}
              />
              <span className="text-xs text-[#525753] tabular-nums dark:text-[#AEA79B]">
                {infoDia.fechaFormateada}
              </span>
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-[#1F2421] sm:text-3xl dark:text-[#EDE8DF]">
                {infoDia.tiempoLiturgico}
              </h2>

              <div className="flex flex-wrap items-center gap-2 text-sm text-[#525753] dark:text-[#AEA79B]">
                <span className="inline-flex items-center gap-2 font-medium text-[#1F2421] dark:text-[#EDE8DF]">
                  <span
                    aria-hidden="true"
                    className="inline-block h-3 w-3 rounded-[2px] border border-black/15 dark:border-white/20"
                    style={{ backgroundColor: estiloColor.swatchLight }}
                  />
                  Color litúrgico de referencia: {infoDia.colorEtiqueta}
                </span>
              </div>

              <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                {infoDia.significadoColor} Hoy ({infoDia.diaSemanaNombre.toLowerCase()}) se
                contemplan en la piedad popular los{' '}
                <strong className="font-medium text-[#1F2421] dark:text-[#EDE8DF]">
                  {grupoMisteriosHoy.nombre}
                </strong>
                .
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavegar('rosario')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#1E3A5F] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#162C49] dark:bg-[#D4B277] dark:text-[#151412] dark:hover:bg-[#E0C38E]"
            >
              <span>Rezar el Santo Rosario hoy</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onNavegar('lecturas')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-5 py-2.5 text-sm font-medium text-[#1F2421] transition-colors duration-150 hover:border-[#1E3A5F] hover:text-[#1E3A5F] dark:border-[#332F29] dark:bg-[#26231F] dark:text-[#EDE8DF] dark:hover:border-[#D4B277] dark:hover:text-[#D4B277]"
            >
              <span>Lecturas del día</span>
            </button>
          </div>
        </article>

        {/* Tarjeta "Lo que ocurre en el altar" */}
        <aside
          aria-labelledby="titulo-pildora-altar"
          className="flex flex-col justify-between rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 lg:col-span-5 dark:border-[#332F29] dark:bg-[#1E1C19]"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-[#E7E2D8] pb-4 dark:border-[#332F29]">
              <h2
                id="titulo-pildora-altar"
                className="font-sans text-xs font-semibold tracking-wide text-[#B08D57] dark:text-[#D4B277]"
              >
                Lo que ocurre en el altar
              </h2>
              <button
                type="button"
                onClick={siguientePildora}
                aria-label="Mostrar otra píldora educativa"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525753] transition-colors hover:text-[#1E3A5F] dark:text-[#AEA79B] dark:hover:text-[#D4B277]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Otra ficha ({indicePildora + 1}/{PILDORAS_ALTAR.length})</span>
              </button>
            </div>

            <div className="space-y-2.5">
              <EtiquetaFuente
                naturaleza={pildoraActual.naturaleza}
                referencia={pildoraActual.referencia}
              />
              <h3 className="font-serif text-xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                {pildoraActual.titulo}
              </h3>
              <p className="text-sm leading-relaxed text-[#383D3A] dark:text-[#CFC9BE]">
                {pildoraActual.resumen}
              </p>
              <p className="text-xs leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                {pildoraActual.detalle}
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-[#E7E2D8] pt-4 dark:border-[#332F29]">
            <button
              type="button"
              onClick={() => onNavegar(pildoraActual.seccionDestino)}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1E3A5F] underline-offset-4 hover:underline dark:text-[#8FB2DE]"
            >
              <span>{pildoraActual.etiquetaEnlace}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </aside>
      </section>

      {/* Accesos rápidos a las 6 áreas temáticas del sitio */}
      <section aria-labelledby="titulo-areas-tematicas" className="space-y-6">
        <div className="flex flex-col gap-2 border-b border-[#E7E2D8] pb-4 sm:flex-row sm:items-end sm:justify-between dark:border-[#332F29]">
          <div>
            <h2
              id="titulo-areas-tematicas"
              className="font-serif text-2xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]"
            >
              Explorar las seis áreas de Mesa y Palabra
            </h2>
            <p className="mt-1 text-sm text-[#525753] dark:text-[#AEA79B]">
              Cada sección indica con claridad la naturaleza de su fuente y su referencia exacta.
            </p>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {AREAS_TEMATICAS.map((area) => (
            <button
              key={area.id}
              type="button"
              onClick={() => onNavegar(area.id)}
              className="group flex flex-col justify-between rounded-md border border-[#E7E2D8] bg-white p-6 text-left transition-colors duration-150 hover:border-[#1E3A5F]/50 dark:border-[#332F29] dark:bg-[#1E1C19] dark:hover:border-[#D4B277]/60"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <EtiquetaFuente naturaleza={area.naturaleza} />
                  <span className="font-serif text-xs tabular-nums text-[#8E897E] dark:text-[#787166]">
                    {area.numero}.
                  </span>
                </div>

                <h3 className="font-serif text-xl font-semibold text-[#1F2421] transition-colors group-hover:text-[#1E3A5F] dark:text-[#EDE8DF] dark:group-hover:text-[#D4B277]">
                  {area.titulo}
                </h3>

                <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                  {area.descripcion}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#E7E2D8]/80 pt-3 text-xs text-[#525753] dark:border-[#332F29] dark:text-[#AEA79B]">
                <span>{area.referencia}</span>
                <ArrowRight
                  className="h-4 w-4 text-[#1E3A5F] transition-transform duration-150 group-hover:translate-x-0.5 dark:text-[#D4B277]"
                  aria-hidden="true"
                />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
