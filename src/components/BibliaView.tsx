import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  History,
  Search,
  X,
} from 'lucide-react';
import {
  GRUPOS_BIBLICOS_META,
  type CitaBiblica,
  type GrupoBiblico,
  type LibroMeta,
  type MarcadorBiblico,
  type TestamentoId,
  type UltimaLecturaBiblica,
} from '../types/biblia';
import {
  filtrarLibrosPorTexto,
  formatearCitaBiblica,
  parseCitaBiblica,
} from '../utils/parseCitaBiblica';
import { BibliaLector } from './biblia/BibliaLector';
import { DrawerCatalogo, DrawerMarcadores } from './biblia/BibliaDrawers';
import { NotaSalmosVulgata } from './biblia/NotaSalmosVulgata';

const CLAVE_ULTIMO = 'biblia:ultimo';
const CLAVE_MARCADORES = 'biblia:marcadores';

type ModoVistaBiblia = 'catalogo' | 'capitulos' | 'lector';

export interface BibliaViewProps {
  citaInicial?: CitaBiblica | null;
}

function leerUltimo(): UltimaLecturaBiblica | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CLAVE_ULTIMO);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UltimaLecturaBiblica;
    if (parsed && parsed.libroId && Number.isInteger(parsed.capitulo)) {
      return parsed;
    }
  } catch {
    // Ignorar error de lectura
  }
  return null;
}

function leerMarcadores(): MarcadorBiblico[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CLAVE_MARCADORES);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as MarcadorBiblico[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function BibliaView({ citaInicial = null }: BibliaViewProps) {
  const [catalogo, setCatalogo] = useState<LibroMeta[]>([]);
  const [cargandoCatalogo, setCargandoCatalogo] = useState<boolean>(true);
  const [errorCatalogo, setErrorCatalogo] = useState<string | null>(null);

  const [modo, setModo] = useState<ModoVistaBiblia>('catalogo');
  const [testamento, setTestamento] = useState<TestamentoId>('AT');
  const [grupo, setGrupo] = useState<GrupoBiblico | 'todos'>('todos');
  const [busqueda, setBusqueda] = useState<string>('');

  const [libroActivo, setLibroActivo] = useState<LibroMeta | null>(null);
  const [capituloActivo, setCapituloActivo] = useState<number>(1);
  const [versiculoInicio, setVersiculoInicio] = useState<number | undefined>(undefined);
  const [versiculoFin, setVersiculoFin] = useState<number | undefined>(undefined);

  const [ultimo, setUltimo] = useState<UltimaLecturaBiblica | null>(leerUltimo);
  const [marcadores, setMarcadores] = useState<MarcadorBiblico[]>(leerMarcadores);
  const [drawerMarcadoresAbierto, setDrawerMarcadoresAbierto] = useState(false);
  const [drawerCatalogoAbierto, setDrawerCatalogoAbierto] = useState(false);
  const [parametroUrlAplicado, setParametroUrlAplicado] = useState(false);

  // Cargar catálogo estático de los 73 libros
  useEffect(() => {
    let activo = true;
    fetch('/data/biblia/index.json', { cache: 'force-cache' })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return (await res.json()) as LibroMeta[];
      })
      .then((data) => {
        if (!activo) return;
        setCatalogo(Array.isArray(data) ? data : []);
        setCargandoCatalogo(false);
      })
      .catch(() => {
        if (!activo) return;
        setErrorCatalogo('No fue posible cargar el índice de la Biblia desde /data/biblia/index.json.');
        setCargandoCatalogo(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  // Persistir marcadores
  useEffect(() => {
    try {
      window.localStorage.setItem(CLAVE_MARCADORES, JSON.stringify(marcadores));
    } catch {
      // Ignorar si almacenamiento no está disponible
    }
  }, [marcadores]);

  const abrirLectura = (
    libro: LibroMeta,
    capitulo: number,
    vIni?: number,
    vFin?: number
  ) => {
    const capValido = Math.max(1, Math.min(libro.cantidadCapitulos, capitulo));
    setLibroActivo(libro);
    setCapituloActivo(capValido);
    setVersiculoInicio(vIni);
    setVersiculoFin(vFin);
    setTestamento(libro.testamento);
    setModo('lector');

    const nuevaUltima: UltimaLecturaBiblica = {
      libroId: libro.id,
      libroNombre: libro.nombre,
      abreviatura: libro.abreviatura,
      capitulo: capValido,
      ...(vIni !== undefined ? { versiculoInicio: vIni } : {}),
      actualizadoEn: new Date().toISOString(),
    };
    setUltimo(nuevaUltima);
    try {
      window.localStorage.setItem(CLAVE_ULTIMO, JSON.stringify(nuevaUltima));
    } catch {
      // Ignorar error de almacenamiento
    }

    // Sincronizar URL sin recargar página (?libro=...&cap=...&v=...)
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('libro', libro.id);
      url.searchParams.set('cap', String(capValido));
      if (vIni !== undefined) {
        url.searchParams.set(
          'v',
          vFin !== undefined && vFin !== vIni ? `${vIni}-${vFin}` : String(vIni)
        );
      } else {
        url.searchParams.delete('v');
      }
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    }
  };

  // Aplicar cita inicial (prop) o parámetros URL (?libro=lucas&cap=2&v=16-21)
  useEffect(() => {
    if (catalogo.length === 0 || parametroUrlAplicado) return;

    if (citaInicial) {
      const libro = catalogo.find((l) => l.id === citaInicial.libroId);
      if (libro) {
        abrirLectura(
          libro,
          citaInicial.capitulo,
          citaInicial.versiculoInicio,
          citaInicial.versiculoFin
        );
        setParametroUrlAplicado(true);
        return;
      }
    }

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const libroParam = params.get('libro')?.trim().toLowerCase();
      if (libroParam) {
        const libro = catalogo.find(
          (l) => l.id.toLowerCase() === libroParam || l.abreviatura.toLowerCase() === libroParam
        );
        if (libro) {
          const capRaw = Number.parseInt(params.get('cap') ?? '1', 10);
          const cap = Number.isInteger(capRaw) && capRaw >= 1 ? capRaw : 1;
          const vParam = params.get('v')?.trim() ?? '';
          const matchV = /^(\d+)(?:\s*[-–—]\s*(\d+))?$/.exec(vParam);
          const vIni = matchV ? Number.parseInt(matchV[1], 10) : undefined;
          const vFin = matchV && matchV[2] ? Number.parseInt(matchV[2], 10) : undefined;
          abrirLectura(libro, cap, vIni, vFin);
        }
      }
    }

    setParametroUrlAplicado(true);
  }, [catalogo, citaInicial, parametroUrlAplicado]);

  const citaDetectada = useMemo(
    () => (busqueda.trim() ? parseCitaBiblica(busqueda, catalogo) : null),
    [busqueda, catalogo]
  );

  const gruposDelTestamento = useMemo(
    () => GRUPOS_BIBLICOS_META.filter((g) => g.testamento === testamento),
    [testamento]
  );

  const librosFiltrados = useMemo(() => {
    if (busqueda.trim()) {
      return filtrarLibrosPorTexto(catalogo, busqueda);
    }
    return catalogo.filter(
      (l) => l.testamento === testamento && (grupo === 'todos' || l.grupo === grupo)
    );
  }, [catalogo, busqueda, testamento, grupo]);

  const mapaGrupos = useMemo(() => {
    return Object.fromEntries(GRUPOS_BIBLICOS_META.map((g) => [g.id, g]));
  }, []);

  const idMarcadorActual = libroActivo
    ? `${libroActivo.id}:${capituloActivo}:${versiculoInicio ?? ''}-${versiculoFin ?? ''}`
    : '';

  const esCapituloMarcado = Boolean(
    libroActivo &&
      marcadores.some(
        (m) =>
          m.libroId === libroActivo.id &&
          m.capitulo === capituloActivo &&
          (m.versiculoInicio ?? undefined) === versiculoInicio &&
          (m.versiculoFin ?? undefined) === versiculoFin
      )
  );

  const alternarMarcadorActual = () => {
    if (!libroActivo) return;
    setMarcadores((prev) => {
      const existe = prev.some((m) => m.id === idMarcadorActual);
      if (existe) {
        return prev.filter((m) => m.id !== idMarcadorActual);
      }
      const nuevo: MarcadorBiblico = {
        id: idMarcadorActual,
        libroId: libroActivo.id,
        libroNombre: libroActivo.nombre,
        abreviatura: libroActivo.abreviatura,
        capitulo: capituloActivo,
        ...(versiculoInicio !== undefined ? { versiculoInicio } : {}),
        ...(versiculoFin !== undefined ? { versiculoFin } : {}),
        etiqueta: formatearCitaBiblica({
          abreviatura: libroActivo.abreviatura,
          capitulo: capituloActivo,
          versiculoInicio,
          versiculoFin,
        }),
        creadoEn: new Date().toISOString(),
      };
      return [nuevo, ...prev];
    });
  };

  const manejarIrACita = (cita: CitaBiblica) => {
    const libro = catalogo.find((l) => l.id === cita.libroId);
    if (!libro) return;
    setBusqueda('');
    abrirLectura(libro, cita.capitulo, cita.versiculoInicio, cita.versiculoFin);
  };

  const manejarContinuarLeyendo = () => {
    if (!ultimo) return;
    const libro = catalogo.find((l) => l.id === ultimo.libroId);
    if (!libro) return;
    abrirLectura(libro, ultimo.capitulo, ultimo.versiculoInicio);
  };

  const manejarSeleccionarLibro = (libro: LibroMeta) => {
    setLibroActivo(libro);
    setTestamento(libro.testamento);
    setModo('capitulos');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const manejarVolverCatalogo = () => {
    setModo('catalogo');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('libro');
      url.searchParams.delete('cap');
      url.searchParams.delete('v');
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    }
  };

  const manejarBusquedaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (citaDetectada) {
      manejarIrACita(citaDetectada);
    }
  };

  if (cargandoCatalogo) {
    return (
      <div
        role="status"
        className="rounded-md border border-[#E7E2D8] bg-white p-8 text-center text-sm text-[#525753] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]"
      >
        Cargando el catálogo de los 73 libros...
      </div>
    );
  }

  if (errorCatalogo) {
    return (
      <div
        role="alert"
        className="rounded-md border border-[#6E2C2C]/30 bg-white p-6 text-sm text-[#6E2C2C] dark:border-[#DF9A9A]/30 dark:bg-[#1E1C19] dark:text-[#DF9A9A]"
      >
        {errorCatalogo}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Barra superior de navegación: buscador inteligente + continuar leyendo + marcadores */}
      <section aria-label="Navegación bíblica" className="space-y-3">
        <div className="flex flex-col gap-2.5 md:flex-row md:items-center">
          <form onSubmit={manejarBusquedaSubmit} className="relative flex-1">
            <label htmlFor="buscador-cita-biblica" className="sr-only">
              Buscar libro o cita bíblica
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#525753] dark:text-[#AEA79B]"
              aria-hidden="true"
            />
            <input
              id="buscador-cita-biblica"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar libro o ir a cita (ej. Jn 3, 16 · Lc 2, 16-21 · Sal 22 · Sirácida)..."
              className="min-h-[44px] w-full rounded-md border border-[#E7E2D8] bg-white pl-10 pr-10 text-sm text-[#1F2421] placeholder:text-[#78746B] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF] dark:placeholder:text-[#8E877C]"
            />
            {busqueda && (
              <button
                type="button"
                onClick={() => setBusqueda('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#525753] hover:text-[#1F2421] dark:text-[#AEA79B]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </form>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {ultimo && (
              <button
                type="button"
                onClick={manejarContinuarLeyendo}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#E7E2D8] bg-white px-3.5 py-2 text-xs font-medium text-[#1E3A5F] transition-colors hover:border-[#B08D57] sm:text-sm dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#D4B277]"
              >
                <History className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Continuar: {ultimo.abreviatura} {ultimo.capitulo}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setDrawerMarcadoresAbierto(true)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#E7E2D8] bg-white px-3.5 py-2 text-xs font-medium text-[#1F2421] transition-colors hover:border-[#B08D57] sm:text-sm dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]"
            >
              <Bookmark className="h-4 w-4 text-[#87652D] dark:text-[#D4B277]" aria-hidden="true" />
              <span>Marcadores</span>
              {marcadores.length > 0 && (
                <span className="tabular-nums text-[11px] font-semibold text-[#87652D] dark:text-[#D4B277]">
                  ({marcadores.length})
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Botón directo "Ir a [cita]" cuando el buscador detecta una cita válida */}
        {citaDetectada && (
          <button
            type="button"
            onClick={() => manejarIrACita(citaDetectada)}
            className="flex w-full items-center justify-between gap-3 rounded-md border border-[#1E3A5F] bg-[#1E3A5F] px-4 py-3 text-left text-sm font-medium text-white transition-colors hover:bg-[#162C49] dark:border-[#D4B277] dark:bg-[#D4B277] dark:text-[#151412] dark:hover:bg-[#E0C38E]"
          >
            <span className="inline-flex items-center gap-2">
              <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Ir a <strong>{formatearCitaBiblica(citaDetectada)}</strong> ({citaDetectada.libroNombre})
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        )}
      </section>

      {/* MODO 1: CATÁLOGO DE LOS 73 LIBROS */}
      {modo === 'catalogo' && (
        <section className="space-y-6">
          {/* Selector grande AT / NT */}
          {!busqueda.trim() && (
            <div className="space-y-4">
              <div
                role="tablist"
                aria-label="Seleccionar Testamento"
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {(
                  [
                    {
                      id: 'AT',
                      titulo: 'Antiguo Testamento (46)',
                      subtitulo: 'Pentateuco, Históricos, Sapienciales y Profetas',
                    },
                    {
                      id: 'NT',
                      titulo: 'Nuevo Testamento (27)',
                      subtitulo: 'Evangelios, Hechos, Cartas y Apocalipsis',
                    },
                  ] as const
                ).map((item) => {
                  const activo = testamento === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={activo}
                      onClick={() => {
                        setTestamento(item.id);
                        setGrupo('todos');
                      }}
                      className={`flex flex-col items-start gap-1 rounded-md border p-4 text-left transition-colors duration-150 ${
                        activo
                          ? 'border-[#1E3A5F] bg-[#1E3A5F] text-white dark:border-[#D4B277] dark:bg-[#D4B277] dark:text-[#151412]'
                          : 'border-[#E7E2D8] bg-white text-[#1F2421] hover:border-[#B08D57] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF]'
                      }`}
                    >
                      <span className="font-serif text-lg font-semibold sm:text-xl">
                        {item.titulo}
                      </span>
                      <span
                        className={`text-xs ${
                          activo
                            ? 'text-white/85 dark:text-[#151412]/80'
                            : 'text-[#525753] dark:text-[#AEA79B]'
                        }`}
                      >
                        {item.subtitulo}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Chips de filtro por grupo canónico */}
              <div
                role="group"
                aria-label="Filtrar por grupo canónico"
                className="flex flex-wrap gap-2"
              >
                <button
                  type="button"
                  aria-pressed={grupo === 'todos'}
                  onClick={() => setGrupo('todos')}
                  className={`min-h-[36px] rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                    grupo === 'todos'
                      ? 'border-[#87652D] bg-[#87652D] text-white dark:border-[#D4B277] dark:bg-[#D4B277] dark:text-[#151412]'
                      : 'border-[#E7E2D8] bg-white text-[#525753] hover:text-[#1F2421] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]'
                  }`}
                >
                  Todos ({testamento === 'AT' ? 46 : 27})
                </button>
                {gruposDelTestamento.map((g) => {
                  const activo = grupo === g.id;
                  const cantidad = catalogo.filter((l) => l.grupo === g.id).length;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      aria-pressed={activo}
                      onClick={() => setGrupo(g.id)}
                      className={`min-h-[36px] rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                        activo
                          ? 'border-[#87652D] bg-[#87652D] text-white dark:border-[#D4B277] dark:bg-[#D4B277] dark:text-[#151412]'
                          : 'border-[#E7E2D8] bg-white text-[#525753] hover:text-[#1F2421] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]'
                      }`}
                    >
                      {g.etiquetaCorta} ({cantidad})
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Cuadrícula de tarjetas compactas de libros */}
          {librosFiltrados.length === 0 ? (
            <div className="rounded-md border border-[#E7E2D8] bg-white p-8 text-center text-sm text-[#525753] dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#AEA79B]">
              No se encontraron libros que coincidan con «{busqueda}».
            </div>
          ) : (
            <div className="space-y-2">
              {busqueda.trim() && (
                <p className="text-xs text-[#525753] dark:text-[#AEA79B]">
                  {librosFiltrados.length}{' '}
                  {librosFiltrados.length === 1 ? 'libro coincidente' : 'libros coincidentes'}
                </p>
              )}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {librosFiltrados.map((libro) => {
                  const metaGrupo = mapaGrupos[libro.grupo];
                  return (
                    <button
                      key={libro.id}
                      type="button"
                      onClick={() => manejarSeleccionarLibro(libro)}
                      className="flex min-h-[104px] flex-col justify-between rounded-md border border-[#E7E2D8] bg-white p-3.5 text-left transition-colors duration-150 hover:border-[#B08D57] dark:border-[#332F29] dark:bg-[#1E1C19] dark:hover:border-[#D4B277]/70"
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <span
                          className="font-serif text-base font-semibold"
                          style={{ color: metaGrupo?.colorLight ?? '#1E3A5F' }}
                        >
                          <span className="dark:text-[#D4B277]">{libro.abreviatura}</span>
                        </span>
                        <span className="flex items-center gap-1 text-[11px] tabular-nums text-[#8E897E] dark:text-[#8E877C]">
                          {libro.esDeuterocanonico && (
                            <span
                              title="Libro deuterocanónico"
                              className="font-semibold text-[#87652D] dark:text-[#D4B277]"
                            >
                              D
                            </span>
                          )}
                          {libro.tieneAdicionesDeuterocanonicas && (
                            <span
                              title="Con secciones deuterocanónicas"
                              className="font-semibold text-[#87652D] dark:text-[#D4B277]"
                            >
                              D*
                            </span>
                          )}
                          <span>{libro.cantidadCapitulos} cap.</span>
                        </span>
                      </div>

                      <div className="mt-2 space-y-0.5">
                        <p className="line-clamp-2 text-sm font-medium leading-snug text-[#1F2421] dark:text-[#EDE8DF]">
                          {libro.nombre}
                        </p>
                        {libro.subtituloClasico && (
                          <p className="line-clamp-1 text-[11px] text-[#87652D] dark:text-[#D4B277]/90">
                            {libro.subtituloClasico}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* MODO 2: SELECTOR TÁCTIL DE CAPÍTULOS */}
      {modo === 'capitulos' && libroActivo && (
        <section className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E2D8] pb-4 dark:border-[#332F29]">
            <div className="space-y-1">
              <button
                type="button"
                onClick={manejarVolverCatalogo}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A5F] underline-offset-4 hover:underline dark:text-[#8FB2DE]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Volver a los 73 libros</span>
              </button>
              <h2 className="font-serif text-2xl font-semibold text-[#1F2421] sm:text-3xl dark:text-[#EDE8DF]">
                {libroActivo.nombre}{' '}
                <span className="font-sans text-base font-medium text-[#87652D] dark:text-[#D4B277]">
                  ({libroActivo.abreviatura})
                </span>
              </h2>
              <p className="text-xs text-[#525753] dark:text-[#AEA79B]">
                {libroActivo.subtituloClasico
                  ? `${libroActivo.subtituloClasico} · `
                  : ''}
                Selecciona un capítulo ({libroActivo.cantidadCapitulos}{' '}
                {libroActivo.cantidadCapitulos === 1 ? 'capítulo' : 'capítulos'})
              </p>
            </div>
          </div>

          {libroActivo.id === 'salmos' && (
            <NotaSalmosVulgata
              onIrASalmo={(n) => abrirLectura(libroActivo, n)}
            />
          )}

          <div
            aria-label={`Capítulos de ${libroActivo.nombre}`}
            className="grid grid-cols-5 gap-2 sm:grid-cols-8"
          >
            {Array.from({ length: libroActivo.cantidadCapitulos }, (_, i) => i + 1).map(
              (numCap) => (
                <button
                  key={numCap}
                  type="button"
                  onClick={() => abrirLectura(libroActivo, numCap)}
                  className="flex min-h-[48px] items-center justify-center rounded-md border border-[#E7E2D8] bg-white font-serif text-base font-semibold tabular-nums text-[#1F2421] transition-colors hover:border-[#1E3A5F] hover:bg-[#1E3A5F] hover:text-white dark:border-[#332F29] dark:bg-[#1E1C19] dark:text-[#EDE8DF] dark:hover:border-[#D4B277] dark:hover:bg-[#D4B277] dark:hover:text-[#151412]"
                >
                  {numCap}
                </button>
              )
            )}
          </div>
        </section>
      )}

      {/* MODO 3: LECTOR INTERACTIVO */}
      {modo === 'lector' && libroActivo && (
        <BibliaLector
          libro={libroActivo}
          catalogo={catalogo}
          capitulo={capituloActivo}
          versiculoInicio={versiculoInicio}
          versiculoFin={versiculoFin}
          esMarcado={esCapituloMarcado}
          onCambiarCapitulo={(cap, vIni, vFin) =>
            abrirLectura(libroActivo, cap, vIni, vFin)
          }
          onCambiarLibro={(nuevoLibro, cap) => abrirLectura(nuevoLibro, cap)}
          onAbrirCatalogo={() => setDrawerCatalogoAbierto(true)}
          onAbrirSelectorCapitulos={() => setModo('capitulos')}
          onAlternarMarcador={alternarMarcadorActual}
          onVolverAlInicio={manejarVolverCatalogo}
        />
      )}

      {/* Drawers laterales */}
      <DrawerMarcadores
        abierto={drawerMarcadoresAbierto}
        marcadores={marcadores}
        onCerrar={() => setDrawerMarcadoresAbierto(false)}
        onIrAMarcador={(m) => {
          const libro = catalogo.find((l) => l.id === m.libroId);
          if (libro) abrirLectura(libro, m.capitulo, m.versiculoInicio, m.versiculoFin);
        }}
        onEliminarMarcador={(id) =>
          setMarcadores((prev) => prev.filter((m) => m.id !== id))
        }
      />

      <DrawerCatalogo
        abierto={drawerCatalogoAbierto}
        catalogo={catalogo}
        libroActualId={libroActivo?.id}
        onCerrar={() => setDrawerCatalogoAbierto(false)}
        onSeleccionarLibro={manejarSeleccionarLibro}
      />
    </div>
  );
}
