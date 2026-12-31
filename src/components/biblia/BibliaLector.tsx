import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Hash,
  List,
  Minus,
  Plus,
} from 'lucide-react';
import type {
  CapituloNormalizado,
  LibroBiblico,
  LibroMeta,
} from '../../types/biblia';
import { NotaSalmosVulgata } from './NotaSalmosVulgata';

const CLAVE_TAMANO_LECTOR = 'biblia:tamano';
const ESCALAS_LECTOR = [
  'text-[0.95rem]',
  'text-base',
  'text-lg',
  'text-xl',
  'text-2xl',
] as const;

const cacheLibrosMemoria = new Map<string, LibroBiblico | 'missing'>();

function leerEscalaInicial(): number {
  if (typeof window === 'undefined') return 1;
  try {
    const raw = window.localStorage.getItem(CLAVE_TAMANO_LECTOR);
    const num = Number.parseInt(raw ?? '', 10);
    if (Number.isInteger(num) && num >= 0 && num < ESCALAS_LECTOR.length) {
      return num;
    }
  } catch {
    // Ignorar errores de almacenamiento
  }
  return 1;
}

function normalizarCapitulo(
  libroData: LibroBiblico,
  numeroCapitulo: number
): CapituloNormalizado | null {
  const { capitulos } = libroData;
  let entrada:
    | Record<string, string>
    | Array<{ numero: number; texto: string }>
    | string[]
    | undefined;

  if (Array.isArray(capitulos)) {
    const hallado = capitulos.find((c) => c.numero === numeroCapitulo);
    if (!hallado) return null;
    entrada = hallado.versiculos;
  } else if (capitulos && typeof capitulos === 'object') {
    entrada = capitulos[String(numeroCapitulo)];
  }

  if (!entrada) return null;

  if (Array.isArray(entrada)) {
    const versiculos = entrada
      .map((item, idx) => {
        if (typeof item === 'string') {
          return { numero: idx + 1, texto: item };
        }
        return item;
      })
      .filter((v) => v && typeof v.texto === 'string' && v.texto.trim().length > 0);
    return { numero: numeroCapitulo, versiculos };
  }

  const versiculos = Object.entries(entrada)
    .map(([k, texto]) => ({
      numero: Number.parseInt(k, 10),
      texto: String(texto),
    }))
    .filter((v) => Number.isFinite(v.numero) && v.texto.trim().length > 0)
    .sort((a, b) => a.numero - b.numero);

  return { numero: numeroCapitulo, versiculos };
}

interface BibliaLectorProps {
  libro: LibroMeta;
  catalogo: LibroMeta[];
  capitulo: number;
  versiculoInicio?: number;
  versiculoFin?: number;
  esMarcado: boolean;
  onCambiarCapitulo: (capitulo: number, versiculoIni?: number, versiculoFin?: number) => void;
  onCambiarLibro: (libro: LibroMeta, capitulo: number) => void;
  onAbrirCatalogo: () => void;
  onAbrirSelectorCapitulos: () => void;
  onAlternarMarcador: () => void;
  onVolverAlInicio: () => void;
}

export function BibliaLector({
  libro,
  catalogo,
  capitulo,
  versiculoInicio,
  versiculoFin,
  esMarcado,
  onCambiarCapitulo,
  onCambiarLibro,
  onAbrirCatalogo,
  onAbrirSelectorCapitulos,
  onAlternarMarcador,
  onVolverAlInicio,
}: BibliaLectorProps) {
  const [libroCargado, setLibroCargado] = useState<LibroBiblico | 'missing' | null>(
    () => cacheLibrosMemoria.get(libro.id) ?? null
  );
  const [cargando, setCargando] = useState<boolean>(
    () => !cacheLibrosMemoria.has(libro.id)
  );
  const [escalaIdx, setEscalaIdx] = useState<number>(leerEscalaInicial);
  const [mostrarNumeros, setMostrarNumeros] = useState<boolean>(true);
  const [mostrarIrAVersiculo, setMostrarIrAVersiculo] = useState<boolean>(false);
  const [inputVersiculo, setInputVersiculo] = useState<string>('');
  const [errorIrV, setErrorIrV] = useState<string | null>(null);
  const refVersiculoDestacado = useRef<HTMLParagraphElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CLAVE_TAMANO_LECTOR, String(escalaIdx));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [escalaIdx]);

  useEffect(() => {
    let activo = true;
    const enCache = cacheLibrosMemoria.get(libro.id);
    if (enCache) {
      setLibroCargado(enCache);
      setCargando(false);
      return;
    }

    setCargando(true);
    setLibroCargado(null);

    fetch(`/data/biblia/${encodeURIComponent(libro.id)}.json`, {
      cache: 'force-cache',
    })
      .then(async (res) => {
        if (!res.ok) {
          cacheLibrosMemoria.set(libro.id, 'missing');
          if (activo) {
            setLibroCargado('missing');
            setCargando(false);
          }
          return;
        }
        const contentType = res.headers.get('content-type') ?? '';
        const text = await res.text();
        // Prevenir parsing de shell SPA HTML como JSON
        if (
          text.trimStart().startsWith('<') ||
          (contentType && !contentType.includes('json') && !text.trimStart().startsWith('{'))
        ) {
          cacheLibrosMemoria.set(libro.id, 'missing');
          if (activo) {
            setLibroCargado('missing');
            setCargando(false);
          }
          return;
        }
        const data = JSON.parse(text) as LibroBiblico;
        cacheLibrosMemoria.set(libro.id, data);
        if (activo) {
          setLibroCargado(data);
          setCargando(false);
        }
      })
      .catch(() => {
        cacheLibrosMemoria.set(libro.id, 'missing');
        if (activo) {
          setLibroCargado('missing');
          setCargando(false);
        }
      });

    return () => {
      activo = false;
    };
  }, [libro.id]);

  const capituloData = useMemo(() => {
    if (!libroCargado || libroCargado === 'missing') return null;
    return normalizarCapitulo(libroCargado, capitulo);
  }, [libroCargado, capitulo]);

  // Scroll automático al versículo solicitado cuando se carga el capítulo
  useEffect(() => {
    if (!versiculoInicio || !capituloData) return;
    const timer = window.setTimeout(() => {
      refVersiculoDestacado.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [versiculoInicio, versiculoFin, capituloData, libro.id, capitulo]);

  const idxLibro = catalogo.findIndex((l) => l.id === libro.id);
  const libroAnterior = idxLibro > 0 ? catalogo[idxLibro - 1] : null;
  const libroSiguiente =
    idxLibro >= 0 && idxLibro < catalogo.length - 1 ? catalogo[idxLibro + 1] : null;

  const puedeRetroceder = capitulo > 1 || Boolean(libroAnterior);
  const puedeAvanzar = capitulo < libro.cantidadCapitulos || Boolean(libroSiguiente);

  const manejarAnterior = () => {
    if (capitulo > 1) {
      onCambiarCapitulo(capitulo - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (libroAnterior) {
      onCambiarLibro(libroAnterior, libroAnterior.cantidadCapitulos);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const manejarSiguiente = () => {
    if (capitulo < libro.cantidadCapitulos) {
      onCambiarCapitulo(capitulo + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (libroSiguiente) {
      onCambiarLibro(libroSiguiente, 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const manejarIrAVersiculo = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorIrV(null);
    const limpia = inputVersiculo.trim();
    const match = /^(\d+)(?:\s*[-–—]\s*(\d+))?$/.exec(limpia);
    if (!match) {
      setErrorIrV('Escribe un versículo (ej. 16 o 16-21).');
      return;
    }
    const vIni = Number.parseInt(match[1], 10);
    const vFin = match[2] ? Number.parseInt(match[2], 10) : undefined;
    if (vIni < 1 || (vFin !== undefined && vFin < vIni)) {
      setErrorIrV('Rango inválido.');
      return;
    }
    onCambiarCapitulo(capitulo, vIni, vFin);
    setMostrarIrAVersiculo(false);
    setInputVersiculo('');
  };

  const estaDestacado = (vNum: number): boolean => {
    if (versiculoInicio === undefined) return false;
    if (versiculoFin === undefined) return vNum === versiculoInicio;
    return vNum >= versiculoInicio && vNum <= versiculoFin;
  };

  const etiquetaAnterior =
    capitulo > 1
      ? 'Capítulo anterior'
      : libroAnterior
        ? `${libroAnterior.abreviatura} ${libroAnterior.cantidadCapitulos}`
        : 'Capítulo anterior';

  const etiquetaSiguiente =
    capitulo < libro.cantidadCapitulos
      ? 'Capítulo siguiente'
      : libroSiguiente
        ? `${libroSiguiente.abreviatura} 1`
        : 'Capítulo siguiente';

  return (
    <div className="space-y-6">
      {/* Barra fija superior del lector */}
      <div className="sticky top-[65px] z-30 -mx-4 border-b border-[#E7E2D8] bg-[#FAF8F5]/95 px-4 py-2.5 backdrop-blur sm:-mx-0 sm:rounded-md sm:border dark:border-[#332F29] dark:bg-[#151412]/95">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Breadcrumb interactivo */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onAbrirCatalogo}
              aria-label="Abrir índice de libros"
              className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[#E7E2D8] bg-white px-2.5 py-1 text-xs font-medium text-[#1F2421] transition-colors hover:border-[#B08D57] sm:text-sm dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]"
            >
              <List className="h-3.5 w-3.5 text-[#87652D] dark:text-[#D4B277]" aria-hidden="true" />
              <span className="max-w-[140px] truncate">{libro.nombre}</span>
              <ChevronDown className="h-3.5 w-3.5 text-[#525753] dark:text-[#AEA79B]" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onAbrirSelectorCapitulos}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[#E7E2D8] bg-white px-2.5 py-1 text-xs font-medium tabular-nums text-[#1E3A5F] transition-colors hover:border-[#B08D57] sm:text-sm dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#D4B277]"
            >
              <span>Cap. {capitulo}</span>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                setMostrarIrAVersiculo((prev) => !prev);
                setErrorIrV(null);
              }}
              aria-expanded={mostrarIrAVersiculo}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-[#E7E2D8] bg-white px-2.5 py-1 text-xs font-medium text-[#525753] transition-colors hover:border-[#B08D57] hover:text-[#1F2421] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]"
            >
              <span>Ir a versículo</span>
            </button>
          </div>

          {/* Controles de lectura */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setEscalaIdx((prev) => Math.max(0, prev - 1))}
              disabled={escalaIdx === 0}
              aria-label="Reducir tamaño de letra"
              title="Reducir letra"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E7E2D8] bg-white text-[#1F2421] disabled:opacity-40 dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="px-1 text-[11px] font-medium text-[#525753] dark:text-[#AEA79B]">
              A
            </span>
            <button
              type="button"
              onClick={() =>
                setEscalaIdx((prev) => Math.min(ESCALAS_LECTOR.length - 1, prev + 1))
              }
              disabled={escalaIdx === ESCALAS_LECTOR.length - 1}
              aria-label="Aumentar tamaño de letra"
              title="Aumentar letra"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[#E7E2D8] bg-white text-[#1F2421] disabled:opacity-40 dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setMostrarNumeros((prev) => !prev)}
              aria-pressed={mostrarNumeros}
              aria-label="Mostrar u ocultar números de versículo"
              title="Números de versículo"
              className={`ml-1 inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors ${
                mostrarNumeros
                  ? 'border-[#1E3A5F] bg-[#1E3A5F]/10 text-[#1E3A5F] dark:border-[#D4B277] dark:bg-[#D4B277]/15 dark:text-[#D4B277]'
                  : 'border-[#E7E2D8] bg-white text-[#525753] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]'
              }`}
            >
              <Hash className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onAlternarMarcador}
              aria-pressed={esMarcado}
              aria-label={esMarcado ? 'Quitar marcador' : 'Guardar marcador'}
              title={esMarcado ? 'Quitar marcador' : 'Guardar marcador'}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors ${
                esMarcado
                  ? 'border-[#87652D] bg-[#87652D] text-white dark:border-[#D4B277] dark:bg-[#D4B277] dark:text-[#151412]'
                  : 'border-[#E7E2D8] bg-white text-[#525753] hover:border-[#B08D57] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]'
              }`}
            >
              {esMarcado ? (
                <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Bookmark className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Desplegable inline "Ir a versículo" */}
        {mostrarIrAVersiculo && (
          <form
            onSubmit={manejarIrAVersiculo}
            className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-[#E7E2D8] pt-2.5 dark:border-[#332F29]"
          >
            <label
              htmlFor="input-ir-versiculo"
              className="text-xs font-medium text-[#525753] dark:text-[#AEA79B]"
            >
              Versículo o rango en {libro.abreviatura} {capitulo}:
            </label>
            <input
              id="input-ir-versiculo"
              type="text"
              value={inputVersiculo}
              onChange={(e) => setInputVersiculo(e.target.value)}
              placeholder="Ej. 16 o 16-21"
              className="h-8 w-28 rounded-md border border-[#E7E2D8] bg-white px-2.5 text-xs tabular-nums text-[#1F2421] dark:border-[#332F29] dark:bg-[#151412] dark:text-[#EDE8DF]"
              autoFocus
            />
            <button
              type="submit"
              className="h-8 rounded-md bg-[#1E3A5F] px-3 text-xs font-medium text-white dark:bg-[#D4B277] dark:text-[#151412]"
            >
              Ir
            </button>
            {errorIrV && (
              <span className="text-xs text-[#6E2C2C] dark:text-[#DF9A9A]">{errorIrV}</span>
            )}
          </form>
        )}
      </div>

      {/* Nota de numeración en Salmos */}
      {libro.id === 'salmos' && (
        <NotaSalmosVulgata
          salmoActual={capitulo}
          onIrASalmo={(n) => onCambiarCapitulo(n)}
        />
      )}

      {/* Encabezado del capítulo */}
      <header className="space-y-1">
        <p className="font-sans text-xs font-medium text-[#87652D] dark:text-[#D4B277]">
          {libro.testamento === 'AT' ? 'Antiguo Testamento' : 'Nuevo Testamento'}
          {libro.subtituloClasico ? ` · ${libro.subtituloClasico}` : ''}
        </p>
        <h2 className="font-serif text-2xl font-semibold text-[#1F2421] sm:text-3xl dark:text-[#EDE8DF]">
          {libro.nombre}, capítulo {capitulo}
        </h2>
        <p className="text-xs text-[#525753] dark:text-[#AEA79B]">
          Edición de dominio público de Félix Torres Amat
        </p>
      </header>

      {/* Cuerpo del capítulo */}
      {cargando ? (
        <div
          role="status"
          className="max-w-3xl rounded-md border border-[#E7E2D8] bg-white p-8 text-center text-sm text-[#525753] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]"
        >
          Cargando {libro.nombre}...
        </div>
      ) : libroCargado === 'missing' || !capituloData ? (
        <div className="max-w-3xl space-y-5 rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
          <div className="flex items-start gap-3">
            <BookOpen
              className="mt-0.5 h-5 w-5 shrink-0 text-[#87652D] dark:text-[#D4B277]"
              aria-hidden="true"
            />
            <div className="space-y-2">
              <h3 className="font-serif text-xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                Texto de {libro.nombre} aún pendiente de carga
              </h3>
              <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                El archivo estático correspondiente a este libro todavía no ha sido incorporado a
                la biblioteca local de Mesa y Palabra (
                <span className="font-mono text-xs">/data/biblia/{libro.id}.json</span>). Para
                respetar la fidelidad bíblica, aquí no se muestran textos de relleno.
              </p>
              <p className="text-xs text-[#525753] dark:text-[#AEA79B]">
                Puedes seguir explorando los 73 libros, usar el buscador de citas, cambiar de
                capítulo o guardar marcadores.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={onAbrirSelectorCapitulos}
              className="min-h-[40px] rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-4 py-2 text-xs font-medium text-[#1F2421] hover:border-[#B08D57] dark:border-[#332F29] dark:bg-[#26231F] dark:text-[#EDE8DF]"
            >
              Ver capítulos de {libro.nombre}
            </button>
            <button
              type="button"
              onClick={onVolverAlInicio}
              className="min-h-[40px] rounded-md border border-[#1E3A5F] bg-white px-4 py-2 text-xs font-medium text-[#1E3A5F] hover:bg-[#1E3A5F]/5 dark:border-[#D4B277] dark:bg-[#1E1C19] dark:text-[#D4B277]"
            >
              Volver a los 73 libros
            </button>
          </div>
        </div>
      ) : (
        <article className="max-w-3xl space-y-3 rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-9 dark:border-[#332F29] dark:bg-[#1E1C19]">
          <div className={`space-y-3 font-serif leading-[1.9] text-[#1F2421] dark:text-[#EDE8DF] ${ESCALAS_LECTOR[escalaIdx]}`}>
            {capituloData.versiculos.map((v) => {
              const destacado = estaDestacado(v.numero);
              const esPrimeroDestacado = v.numero === versiculoInicio;
              return (
                <p
                  key={v.numero}
                  id={`v-${v.numero}`}
                  ref={esPrimeroDestacado ? refVersiculoDestacado : undefined}
                  className={`rounded-sm px-2 py-0.5 transition-colors ${
                    destacado
                      ? 'bg-[#B08D57]/20 dark:bg-[#D4B277]/20'
                      : 'hover:bg-[#FAF8F5] dark:hover:bg-[#26231F]/60'
                  }`}
                >
                  {mostrarNumeros && (
                    <sup className="mr-1.5 select-none font-sans text-[0.7em] font-semibold tabular-nums text-[#8A3B32] dark:text-[#D68D83]">
                      {v.numero}
                    </sup>
                  )}
                  <span>{v.texto}</span>
                </p>
              );
            })}
          </div>
        </article>
      )}

      {/* Navegación inferior entre capítulos y libros contiguos */}
      <nav
        aria-label="Navegación entre capítulos"
        className="flex max-w-3xl items-center justify-between gap-3 border-t border-[#E7E2D8] pt-5 dark:border-[#332F29]"
      >
        <button
          type="button"
          onClick={manejarAnterior}
          disabled={!puedeRetroceder}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#E7E2D8] bg-white px-4 py-2 text-xs font-medium text-[#1F2421] transition-colors hover:border-[#B08D57] disabled:opacity-40 sm:text-sm dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span>{etiquetaAnterior}</span>
        </button>

        <button
          type="button"
          onClick={onAbrirSelectorCapitulos}
          className="hidden text-xs font-medium tabular-nums text-[#525753] hover:text-[#1E3A5F] sm:inline dark:text-[#AEA79B] dark:hover:text-[#D4B277]"
        >
          {capitulo} / {libro.cantidadCapitulos}
        </button>

        <button
          type="button"
          onClick={manejarSiguiente}
          disabled={!puedeAvanzar}
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-md border border-[#E7E2D8] bg-white px-4 py-2 text-xs font-medium text-[#1F2421] transition-colors hover:border-[#B08D57] disabled:opacity-40 sm:text-sm dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]"
        >
          <span>{etiquetaSiguiente}</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </nav>
    </div>
  );
}
