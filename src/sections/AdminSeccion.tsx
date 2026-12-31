import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  LogOut,
  Save,
} from 'lucide-react';
import {
  auth,
  firebaseProjectId,
  isFirebaseConfigured,
} from '../lib/firebase';
import { formatFirebaseStatusLabel } from '../lib/firebaseConfig';
import { guardarHoraLiturgica } from '../lib/liturgiaHorasService';
import {
  ErrorCargaLiturgia,
  fetchHoraDesdeGit,
} from '../services/liturgiaAutoLoader';
import {
  FUENTE_DEFECTO_CEE,
  HORAS_META,
  OPCIONES_COLOR_LITURGICO,
  formatearFechaISOLocal,
  type HoraId,
  type HoraLiturgica,
} from '../types/liturgiaHoras';
import {
  contarResumenParseo,
  parseTextoHora,
} from '../utils/parseLiturgiaHoras';
import { LiturgiaHorasView } from '../components/LiturgiaHorasView';
import { MisaDiariaView } from '../components/MisaDiariaView';
import {
  fetchMisaViaProxy,
  guardarMisaDiaria,
  obtenerFechaHoyLocalISO,
  validarFechaISO,
} from '../services/misaAutoLoader';
import {
  buildFuenteEucaristiaDiaria,
  type MisaDiaria,
} from '../types/misaDiaria';
import {
  parseTextoMisaDiaria,
  resumirParseoMisa,
} from '../utils/parseMisaDiaria';

interface AdminSeccionProps {
  onVolverAlSitio: () => void;
  onAbrirLiturgiaHoras?: () => void;
}

type PestanaAdmin = 'cuenta' | 'liturgia-horas' | 'lecturas';

export function AdminSeccion({
  onVolverAlSitio,
  onAbrirLiturgiaHoras,
}: AdminSeccionProps) {
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [usuario, setUsuario] = useState<User | null>(null);
  const [cargandoSesion, setCargandoSesion] = useState<boolean>(isFirebaseConfigured);
  const [enviando, setEnviando] = useState(false);
  const [mensajeError, setMensajeError] = useState<string | null>(null);

  // Pestaña activa en el panel autenticado
  const [pestana, setPestana] = useState<PestanaAdmin>('liturgia-horas');

  // Estado del importador de Liturgia de las Horas
  const [fechaHora, setFechaHora] = useState<string>(() => formatearFechaISOLocal(new Date()));
  const [horaId, setHoraId] = useState<HoraId>('laudes');
  const [fuente, setFuente] = useState<string>(FUENTE_DEFECTO_CEE);
  const [tiempoLiturgico, setTiempoLiturgico] = useState<string>('');
  const [colorLiturgico, setColorLiturgico] = useState<string>('');
  const [textoCrudo, setTextoCrudo] = useState<string>('');
  const [horaParseada, setHoraParseada] = useState<HoraLiturgica | null>(null);
  const [errorImportador, setErrorImportador] = useState<string | null>(null);
  const [mensajeGuardado, setMensajeGuardado] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  // Estado de importación en lote (7 horas)
  const [importandoLote, setImportandoLote] = useState(false);
  const [progresoLote, setProgresoLote] = useState<string | null>(null);
  const [resultadosLote, setResultadosLote] = useState<
    { horaId: HoraId; nombre: string; ok: boolean; detalle: string }[]
  >([]);

  // Estado del importador de Lecturas del día (Misa propia)
  const [fechaMisa, setFechaMisa] = useState<string>(() => obtenerFechaHoyLocalISO());
  const [fuenteMisa, setFuenteMisa] = useState<string>('');
  const [textoMisa, setTextoMisa] = useState<string>('');
  const [misaPrevia, setMisaPrevia] = useState<MisaDiaria | null>(null);
  const [errorMisa, setErrorMisa] = useState<string | null>(null);
  const [mensajeMisa, setMensajeMisa] = useState<string | null>(null);
  const [trayendoMisa, setTrayendoMisa] = useState(false);
  const [guardandoMisa, setGuardandoMisa] = useState(false);

  const etiquetaEstado = formatFirebaseStatusLabel(isFirebaseConfigured, firebaseProjectId);

  const horaFinal = useMemo<HoraLiturgica | null>(() => {
    if (!horaParseada) return null;
    return {
      ...horaParseada,
      fecha: fechaHora,
      horaId,
      fuente: fuente.trim() || FUENTE_DEFECTO_CEE,
      ...(tiempoLiturgico.trim() ? { tiempoLiturgico: tiempoLiturgico.trim() } : { tiempoLiturgico: undefined }),
      ...(colorLiturgico ? { colorLiturgico } : { colorLiturgico: undefined }),
    };
  }, [horaParseada, fechaHora, horaId, fuente, tiempoLiturgico, colorLiturgico]);

  const resumenParseo = useMemo(
    () => (horaFinal ? contarResumenParseo(horaFinal) : null),
    [horaFinal]
  );

  const misaFinal = useMemo<MisaDiaria | null>(() => {
    if (!misaPrevia) return null;
    return {
      ...misaPrevia,
      fecha: fechaMisa,
      fuente: fuenteMisa.trim() || buildFuenteEucaristiaDiaria(fechaMisa),
    };
  }, [misaPrevia, fechaMisa, fuenteMisa]);

  const resumenMisa = useMemo(
    () => (misaFinal ? resumirParseoMisa(misaFinal) : null),
    [misaFinal]
  );

  useEffect(() => {
    if (!auth) {
      setCargandoSesion(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUsuario(currentUser);
      setCargandoSesion(false);
    });

    return () => unsubscribe();
  }, []);

  const manejarAcceso = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    setMensajeError(null);

    if (!isFirebaseConfigured || !auth) {
      setMensajeError(
        'Completa las variables VITE_FIREBASE_* en el archivo .env y reinicia el servidor para habilitar el acceso.'
      );
      return;
    }

    const correoLimpio = correo.trim();
    if (!correoLimpio || !contrasena) {
      setMensajeError('Ingresa tu correo electrónico y contraseña.');
      return;
    }

    setEnviando(true);
    try {
      await signInWithEmailAndPassword(auth, correoLimpio, contrasena);
      setContrasena('');
    } catch {
      setMensajeError('No fue posible iniciar sesión. Verifica tus credenciales en Firebase Authentication.');
    } finally {
      setEnviando(false);
    }
  };

  const manejarSalida = async () => {
    if (!auth) return;
    setMensajeError(null);
    await signOut(auth);
  };

  const manejarPrevisualizar = () => {
    setErrorImportador(null);
    setMensajeGuardado(null);

    if (!textoCrudo.trim()) {
      setErrorImportador('Pega el texto plano o HTML de la hora litúrgica antes de previsualizar.');
      setHoraParseada(null);
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaHora)) {
      setErrorImportador('Selecciona una fecha válida en formato AAAA-MM-DD.');
      return;
    }

    try {
      const resultado = parseTextoHora(textoCrudo, {
        fecha: fechaHora,
        horaId,
        fuente: fuente.trim() || FUENTE_DEFECTO_CEE,
      });
      setHoraParseada(resultado);
    } catch (error) {
      const detalle = error instanceof Error ? error.message : 'Error al procesar el texto.';
      setErrorImportador(`No fue posible analizar el texto: ${detalle}`);
      setHoraParseada(null);
    }
  };

  const manejarGuardar = async () => {
    setErrorImportador(null);
    setMensajeGuardado(null);

    if (!horaFinal) {
      setErrorImportador('Primero pulsa «Previsualizar parseo» para revisar el resultado.');
      return;
    }

    if (!isFirebaseConfigured) {
      setErrorImportador(
        'Faltan credenciales de Firebase en .env. Configúralas antes de guardar en Firestore.'
      );
      return;
    }

    setGuardando(true);
    try {
      await guardarHoraLiturgica(horaFinal);
      setMensajeGuardado(
        `Guardado correctamente en liturgia_horas/${horaFinal.fecha}/horas/${horaFinal.horaId}.`
      );
    } catch (error) {
      const detalle = error instanceof Error ? error.message : 'Error desconocido.';
      setErrorImportador(`No fue posible guardar en Firestore: ${detalle}`);
    } finally {
      setGuardando(false);
    }
  };

  const manejarImportarDiaCompleto = async () => {
    setErrorImportador(null);
    setMensajeGuardado(null);
    setResultadosLote([]);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaHora)) {
      setErrorImportador('Selecciona una fecha válida en formato AAAA-MM-DD.');
      return;
    }

    if (!isFirebaseConfigured) {
      setErrorImportador(
        'Faltan credenciales de Firebase en .env. Configúralas antes de guardar en Firestore.'
      );
      return;
    }

    setImportandoLote(true);
    const acumulados: { horaId: HoraId; nombre: string; ok: boolean; detalle: string }[] = [];
    let guardadas = 0;

    for (let i = 0; i < HORAS_META.length; i += 1) {
      const meta = HORAS_META[i];
      setProgresoLote(`Importando ${meta.nombre} (${i + 1}/${HORAS_META.length})...`);
      try {
        const descargada = await fetchHoraDesdeGit(fechaHora, meta.id);
        const enriquecida: HoraLiturgica = {
          ...descargada,
          origen: 'firestore',
          ...(tiempoLiturgico.trim() ? { tiempoLiturgico: tiempoLiturgico.trim() } : {}),
          ...(colorLiturgico ? { colorLiturgico } : {}),
        };
        await guardarHoraLiturgica(enriquecida);
        guardadas += 1;
        acumulados.push({
          horaId: meta.id,
          nombre: meta.nombre,
          ok: true,
          detalle: `Guardada en liturgia_horas/${fechaHora}/horas/${meta.id}`,
        });
      } catch (error) {
        const detalle =
          error instanceof ErrorCargaLiturgia
            ? `${error.message} (${error.url})`
            : error instanceof Error
              ? error.message
              : 'Error desconocido';
        acumulados.push({
          horaId: meta.id,
          nombre: meta.nombre,
          ok: false,
          detalle,
        });
      }
      setResultadosLote([...acumulados]);
    }

    setProgresoLote(null);
    setImportandoLote(false);
    setMensajeGuardado(
      `Sincronización completada: ${guardadas} de ${HORAS_META.length} horas guardadas para el ${fechaHora}.`
    );
  };

  const manejarPrevisualizarMisa = () => {
    setErrorMisa(null);
    setMensajeMisa(null);

    if (!textoMisa.trim()) {
      setErrorMisa(
        'Pega el texto plano o HTML de eucaristiadiaria.cl antes de previsualizar.'
      );
      setMisaPrevia(null);
      return;
    }

    if (!validarFechaISO(fechaMisa)) {
      setErrorMisa('Selecciona una fecha válida en formato AAAA-MM-DD.');
      return;
    }

    try {
      const fuenteEfectiva = fuenteMisa.trim() || buildFuenteEucaristiaDiaria(fechaMisa);
      const resultado = parseTextoMisaDiaria(textoMisa, fechaMisa, fuenteEfectiva);
      setMisaPrevia({ ...resultado, origen: 'manual' });
    } catch (error) {
      const detalle = error instanceof Error ? error.message : 'Error al procesar el texto.';
      setErrorMisa(`No fue posible analizar la Misa diaria: ${detalle}`);
      setMisaPrevia(null);
    }
  };

  const manejarTraerMisaProxy = async () => {
    setErrorMisa(null);
    setMensajeMisa(null);

    if (!validarFechaISO(fechaMisa)) {
      setErrorMisa('Selecciona una fecha válida en formato AAAA-MM-DD.');
      return;
    }

    setTrayendoMisa(true);
    try {
      const resultado = await fetchMisaViaProxy(fechaMisa);
      setMisaPrevia(resultado);
      setMensajeMisa(
        `Lecturas del ${fechaMisa} obtenidas correctamente vía /api/lecturas. Revisa la vista previa antes de guardar.`
      );
    } catch (error) {
      const detalle = error instanceof Error ? error.message : 'Error desconocido.';
      setErrorMisa(detalle);
    } finally {
      setTrayendoMisa(false);
    }
  };

  const manejarGuardarMisa = async () => {
    setErrorMisa(null);
    setMensajeMisa(null);

    if (!misaFinal) {
      setErrorMisa('Primero pulsa «Previsualizar parseo» o trae la fecha vía /api/lecturas.');
      return;
    }

    if (!isFirebaseConfigured) {
      setErrorMisa(
        'Faltan credenciales de Firebase en .env. Configúralas antes de guardar en Firestore.'
      );
      return;
    }

    setGuardandoMisa(true);
    try {
      await guardarMisaDiaria(misaFinal);
      setMensajeMisa(`Guardado correctamente en lecturas/${misaFinal.fecha}.`);
    } catch (error) {
      const detalle = error instanceof Error ? error.message : 'Error desconocido.';
      setErrorMisa(`No fue posible guardar en Firestore: ${detalle}`);
    } finally {
      setGuardandoMisa(false);
    }
  };

  return (
    <section
      aria-labelledby="titulo-admin"
      className={`mx-auto space-y-6 py-4 ${usuario ? 'max-w-4xl' : 'max-w-lg'}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onVolverAlSitio}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525753] transition-colors hover:text-[#1E3A5F] dark:text-[#AEA79B] dark:hover:text-[#D4B277]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Volver a Mesa y Palabra</span>
        </button>

        {onAbrirLiturgiaHoras && (
          <button
            type="button"
            onClick={onAbrirLiturgiaHoras}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A5F] underline-offset-4 hover:underline dark:text-[#8FB2DE]"
          >
            <span>Abrir lector de Liturgia de las Horas</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="rounded-md border border-[#E7E2D8] bg-white p-6 sm:p-8 dark:border-[#332F29] dark:bg-[#1E1C19]">
        <header className="space-y-2 border-b border-[#E7E2D8] pb-5 dark:border-[#332F29]">
          <p className="text-xs font-medium text-[#87652D] dark:text-[#D4B277]">
            Administración editorial
          </p>
          <h1
            id="titulo-admin"
            className="font-serif text-2xl font-semibold text-[#1F2421] sm:text-3xl dark:text-[#EDE8DF]"
          >
            Acceso de gestión
          </h1>
          <p className="text-sm leading-relaxed text-[#525753] dark:text-[#AEA79B]">
            Espacio reservado para administrar contenidos y sincronización con Firestore y
            Authentication.
          </p>
        </header>

        {/* Insignia discreta de estado de Firebase arriba del formulario */}
        <div
          role="status"
          data-testid="estado-firebase-admin"
          className={`mt-5 flex items-center gap-2 rounded-sm border px-3.5 py-2.5 text-xs font-medium ${
            isFirebaseConfigured
              ? 'border-[#365344]/30 bg-[#365344]/5 text-[#365344] dark:border-[#96BFA8]/30 dark:bg-[#96BFA8]/10 dark:text-[#96BFA8]'
              : 'border-[#B08D57]/35 bg-[#FAF8F5] text-[#87652D] dark:border-[#D4B277]/35 dark:bg-[#26231F] dark:text-[#D4B277]'
          }`}
        >
          {isFirebaseConfigured ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          )}
          <span>{etiquetaEstado}</span>
        </div>

        {cargandoSesion ? (
          <p className="mt-6 text-sm text-[#525753] dark:text-[#AEA79B]">
            Verificando estado de sesión...
          </p>
        ) : usuario ? (
          <div className="mt-6 space-y-6">
            {/* Pestañas del panel privado */}
            <div
              role="tablist"
              aria-label="Secciones del panel de administración"
              className="flex flex-wrap gap-1.5 rounded-lg border border-[#E7E2D8] bg-[#F3EFE8] p-1 dark:border-[#332F29] dark:bg-[#1B1916]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={pestana === 'liturgia-horas'}
                onClick={() => setPestana('liturgia-horas')}
                className={`min-h-[40px] rounded-md px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  pestana === 'liturgia-horas'
                    ? 'bg-white text-[#1E3A5F] shadow-sm dark:bg-[#26231F] dark:text-[#D4B277]'
                    : 'text-[#525753] hover:text-[#1F2421] dark:text-[#AEA79B]'
                }`}
              >
                Liturgia de las Horas
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={pestana === 'lecturas'}
                onClick={() => setPestana('lecturas')}
                className={`min-h-[40px] rounded-md px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  pestana === 'lecturas'
                    ? 'bg-white text-[#1E3A5F] shadow-sm dark:bg-[#26231F] dark:text-[#D4B277]'
                    : 'text-[#525753] hover:text-[#1F2421] dark:text-[#AEA79B]'
                }`}
              >
                Lecturas del día
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={pestana === 'cuenta'}
                onClick={() => setPestana('cuenta')}
                className={`min-h-[40px] rounded-md px-4 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  pestana === 'cuenta'
                    ? 'bg-white text-[#1E3A5F] shadow-sm dark:bg-[#26231F] dark:text-[#D4B277]'
                    : 'text-[#525753] hover:text-[#1F2421] dark:text-[#AEA79B]'
                }`}
              >
                Cuenta y sesión
              </button>
            </div>

            {pestana === 'cuenta' ? (
              <div className="space-y-5">
                <div className="space-y-1 border-b border-[#E7E2D8] pb-4 text-sm dark:border-[#332F29]">
                  <p className="text-xs text-[#525753] dark:text-[#AEA79B]">Sesión iniciada como</p>
                  <p className="font-medium text-[#1F2421] dark:text-[#EDE8DF]">
                    {usuario.email ?? usuario.uid}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={manejarSalida}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#E7E2D8] px-4 py-2 text-sm font-medium text-[#1F2421] transition-colors hover:border-[#1E3A5F] hover:text-[#1E3A5F] dark:border-[#332F29] dark:text-[#EDE8DF] dark:hover:border-[#D4B277]"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            ) : pestana === 'lecturas' ? (
              <div className="space-y-6">
                <div className="space-y-1">
                  <h2 className="font-serif text-xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                    Importador de Lecturas del día (Misa propia)
                  </h2>
                  <p className="text-xs leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                    Pega el texto plano o HTML obtenido de{' '}
                    <span className="font-mono text-[0.72rem]">
                      eucaristiadiaria.cl/dia_cal.php?fecha={fechaMisa}
                    </span>
                    , revisa el parseo estructurado y guárdalo en{' '}
                    <span className="font-mono text-[0.72rem]">lecturas/{fechaMisa}</span>.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="misa-fecha"
                      className="block text-xs font-medium text-[#1F2421] dark:text-[#EDE8DF]"
                    >
                      Fecha
                    </label>
                    <input
                      id="misa-fecha"
                      type="date"
                      value={fechaMisa}
                      onChange={(e) => {
                        setFechaMisa(e.target.value);
                        setMensajeMisa(null);
                      }}
                      className="min-h-[42px] w-full rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-3 text-sm tabular-nums text-[#1F2421] dark:border-[#332F29] dark:bg-[#151412] dark:text-[#EDE8DF]"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="misa-fuente"
                      className="block text-xs font-medium text-[#1F2421] dark:text-[#EDE8DF]"
                    >
                      URL de referencia (opcional)
                    </label>
                    <input
                      id="misa-fuente"
                      type="url"
                      value={fuenteMisa}
                      onChange={(e) => setFuenteMisa(e.target.value)}
                      placeholder={buildFuenteEucaristiaDiaria(fechaMisa)}
                      className="min-h-[42px] w-full rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-3 text-sm text-[#1F2421] placeholder:text-[#78746B] dark:border-[#332F29] dark:bg-[#151412] dark:text-[#EDE8DF] dark:placeholder:text-[#8E877C]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="misa-texto"
                    className="block text-xs font-medium text-[#1F2421] dark:text-[#EDE8DF]"
                  >
                    Texto plano o HTML de la Misa propia
                  </label>
                  <textarea
                    id="misa-texto"
                    rows={12}
                    value={textoMisa}
                    onChange={(e) => {
                      setTextoMisa(e.target.value);
                      setMensajeMisa(null);
                    }}
                    placeholder="Pega aquí el contenido completo desde la fecha / RITOS INICIALES hasta la ORACIÓN DESPUÉS DE LA COMUNIÓN..."
                    className="w-full rounded-md border border-[#E7E2D8] bg-[#FAF8F5] p-3.5 font-mono text-xs leading-relaxed text-[#1F2421] placeholder:text-[#78746B] dark:border-[#332F29] dark:bg-[#151412] dark:text-[#EDE8DF] dark:placeholder:text-[#8E877C]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={manejarPrevisualizarMisa}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#1E3A5F] bg-white px-4 py-2 text-sm font-medium text-[#1E3A5F] transition-colors hover:bg-[#1E3A5F]/5 dark:border-[#D4B277] dark:bg-[#26231F] dark:text-[#D4B277]"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    <span>Previsualizar parseo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void manejarTraerMisaProxy()}
                    disabled={trayendoMisa || guardandoMisa}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#B08D57] bg-[#FAF8F5] px-4 py-2 text-sm font-medium text-[#87652D] transition-colors hover:border-[#1E3A5F] hover:text-[#1E3A5F] disabled:opacity-50 dark:border-[#D4B277]/60 dark:bg-[#26231F] dark:text-[#D4B277]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>{trayendoMisa ? 'Consultando...' : 'Traer vía /api/lecturas'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void manejarGuardarMisa()}
                    disabled={!misaFinal || guardandoMisa || trayendoMisa}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#1E3A5F] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#162C49] disabled:opacity-50 dark:bg-[#D4B277] dark:text-[#151412] dark:hover:bg-[#E0C38E]"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>{guardandoMisa ? 'Guardando...' : 'Guardar en Firestore'}</span>
                  </button>
                </div>

                {errorMisa && (
                  <p
                    role="alert"
                    className="text-xs leading-relaxed text-[#6E2C2C] dark:text-[#DF9A9A]"
                  >
                    {errorMisa}
                  </p>
                )}

                {mensajeMisa && (
                  <p
                    role="status"
                    className="flex items-center gap-2 text-xs font-medium text-[#365344] dark:text-[#96BFA8]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{mensajeMisa}</span>
                  </p>
                )}

                {misaFinal && resumenMisa && (
                  <div className="space-y-5 border-t border-[#E7E2D8] pt-6 dark:border-[#332F29]">
                    <div className="space-y-2">
                      <h3 className="font-sans text-xs font-semibold tracking-wide text-[#87652D] dark:text-[#D4B277]">
                        Resumen detectado
                      </h3>
                      <p className="text-xs font-medium text-[#1F2421] dark:text-[#EDE8DF]">
                        {resumenMisa.celebracion}
                        {resumenMisa.rango ? ` · ${resumenMisa.rango}` : ''}
                        {resumenMisa.colorLiturgico ? ` · Color ${resumenMisa.colorLiturgico}` : ''}
                      </p>
                      <p className="text-xs leading-relaxed tabular-nums text-[#525753] dark:text-[#AEA79B]">
                        {resumenMisa.cantidadLecturas}{' '}
                        {resumenMisa.cantidadLecturas === 1 ? 'lectura' : 'lecturas'}
                        <span aria-hidden="true" className="mx-2">·</span>
                        Salmo: {resumenMisa.tieneSalmo ? 'sí' : 'no'}
                        <span aria-hidden="true" className="mx-2">·</span>
                        Aclamación: {resumenMisa.tieneAclamacion ? 'sí' : 'no'}
                        <span aria-hidden="true" className="mx-2">·</span>
                        Evangelio: {resumenMisa.tieneEvangelio ? 'sí' : 'no'}
                        <span aria-hidden="true" className="mx-2">·</span>
                        Gloria: {resumenMisa.seDiceGloria ? 'sí' : 'no'}
                        <span aria-hidden="true" className="mx-2">·</span>
                        Credo: {resumenMisa.seDiceCredo ? 'sí' : 'no'}
                      </p>
                      <p className="text-xs text-[#525753] dark:text-[#AEA79B]">
                        Oraciones detectadas:{' '}
                        {[
                          resumenMisa.tieneMartirologio && 'Martirologio',
                          resumenMisa.tieneAntifonaEntrada && 'Antífona de entrada',
                          resumenMisa.tieneColecta && 'Colecta',
                          resumenMisa.tieneOfrendas && 'Ofrendas',
                          resumenMisa.tienePrefacio && 'Prefacio',
                          resumenMisa.tieneAntifonaComunion && 'Antífona de comunión',
                          resumenMisa.tieneDespuesComunion && 'Después de la comunión',
                        ]
                          .filter(Boolean)
                          .join(', ') || 'Ninguna'}
                        .
                      </p>
                    </div>

                    <div className="rounded-md border border-[#E7E2D8] bg-[#FAF8F5] p-4 sm:p-6 dark:border-[#332F29] dark:bg-[#151412]">
                      <MisaDiariaView misa={misaFinal} fechaSeleccionada={fechaMisa} modoVistaPrevia />
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-1">
                  <h2 className="font-serif text-xl font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                    Importador de Liturgia de las Horas
                  </h2>
                  <p className="text-xs leading-relaxed text-[#525753] dark:text-[#AEA79B]">
                    Pega el texto plano (o HTML) de una hora litúrgica, previsualiza el resultado
                    estructurado y guárdalo en{' '}
                    <span className="font-mono text-[0.72rem]">
                      liturgia_horas/{fechaHora}/horas/{horaId}
                    </span>
                    .
                  </p>
                </div>

                {/* Metadatos editables */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="lh-fecha"
                      className="block text-xs font-medium text-[#1F2421] dark:text-[#EDE8DF]"
                    >
                      Fecha
                    </label>
                    <input
                      id="lh-fecha"
                      type="date"
                      value={fechaHora}
                      onChange={(e) => {
                        setFechaHora(e.target.value);
                        setMensajeGuardado(null);
                      }}
                      className="min-h-[42px] w-full rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-3 text-sm tabular-nums text-[#1F2421] dark:border-[#332F29] dark:bg-[#151412] dark:text-[#EDE8DF]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="lh-hora"
                      className="block text-xs font-medium text-[#1F2421] dark:text-[#EDE8DF]"
                    >
                      Hora litúrgica
                    </label>
                    <select
                      id="lh-hora"
                      value={horaId}
                      onChange={(e) => {
                        setHoraId(e.target.value as HoraId);
                        setMensajeGuardado(null);
                      }}
                      className="min-h-[42px] w-full rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-3 text-sm text-[#1F2421] dark:border-[#332F29] dark:bg-[#151412] dark:text-[#EDE8DF]"
                    >
                      {HORAS_META.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="lh-color"
                      className="block text-xs font-medium text-[#1F2421] dark:text-[#EDE8DF]"
                    >
                      Color litúrgico (opcional)
                    </label>
                    <select
                      id="lh-color"
                      value={colorLiturgico}
                      onChange={(e) => setColorLiturgico(e.target.value)}
                      className="min-h-[42px] w-full rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-3 text-sm text-[#1F2421] dark:border-[#332F29] dark:bg-[#151412] dark:text-[#EDE8DF]"
                    >
                      <option value="">Sin especificar</option>
                      {OPCIONES_COLOR_LITURGICO.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.etiqueta}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label
                      htmlFor="lh-fuente"
                      className="block text-xs font-medium text-[#1F2421] dark:text-[#EDE8DF]"
                    >
                      Fuente
                    </label>
                    <input
                      id="lh-fuente"
                      type="text"
                      value={fuente}
                      onChange={(e) => setFuente(e.target.value)}
                      placeholder={FUENTE_DEFECTO_CEE}
                      className="min-h-[42px] w-full rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-3 text-sm text-[#1F2421] dark:border-[#332F29] dark:bg-[#151412] dark:text-[#EDE8DF]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="lh-tiempo"
                      className="block text-xs font-medium text-[#1F2421] dark:text-[#EDE8DF]"
                    >
                      Tiempo litúrgico (opcional)
                    </label>
                    <input
                      id="lh-tiempo"
                      type="text"
                      value={tiempoLiturgico}
                      onChange={(e) => setTiempoLiturgico(e.target.value)}
                      placeholder="Ej. Tiempo Ordinario"
                      className="min-h-[42px] w-full rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-3 text-sm text-[#1F2421] dark:border-[#332F29] dark:bg-[#151412] dark:text-[#EDE8DF]"
                    />
                  </div>
                </div>

                {/* Área de pegado */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="lh-texto"
                    className="block text-xs font-medium text-[#1F2421] dark:text-[#EDE8DF]"
                  >
                    Texto plano o HTML de la hora
                  </label>
                  <textarea
                    id="lh-texto"
                    rows={12}
                    value={textoCrudo}
                    onChange={(e) => {
                      setTextoCrudo(e.target.value);
                      setMensajeGuardado(null);
                    }}
                    placeholder="Pega aquí el texto completo (desde INVOCACIÓN INICIAL hasta CONCLUSIÓN)..."
                    className="w-full rounded-md border border-[#E7E2D8] bg-[#FAF8F5] p-3.5 font-mono text-xs leading-relaxed text-[#1F2421] placeholder:text-[#78746B] dark:border-[#332F29] dark:bg-[#151412] dark:text-[#EDE8DF] dark:placeholder:text-[#8E877C]"
                  />
                </div>

                {/* Acciones */}
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={manejarPrevisualizar}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#1E3A5F] bg-white px-4 py-2 text-sm font-medium text-[#1E3A5F] transition-colors hover:bg-[#1E3A5F]/5 dark:border-[#D4B277] dark:bg-[#26231F] dark:text-[#D4B277]"
                  >
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    <span>Previsualizar parseo</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void manejarGuardar()}
                    disabled={!horaFinal || guardando || importandoLote}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[#1E3A5F] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#162C49] disabled:opacity-50 dark:bg-[#D4B277] dark:text-[#151412] dark:hover:bg-[#E0C38E]"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>{guardando ? 'Guardando...' : 'Guardar en Firestore'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void manejarImportarDiaCompleto()}
                    disabled={importandoLote || guardando}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-[#B08D57] bg-[#FAF8F5] px-4 py-2 text-sm font-medium text-[#87652D] transition-colors hover:border-[#1E3A5F] hover:text-[#1E3A5F] disabled:opacity-50 dark:border-[#D4B277]/60 dark:bg-[#26231F] dark:text-[#D4B277]"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {importandoLote
                        ? progresoLote ?? 'Importando...'
                        : 'Importar día completo (7 horas) desde Git a Firestore'}
                    </span>
                  </button>
                </div>

                {resultadosLote.length > 0 && (
                  <div className="space-y-2 rounded-md border border-[#E7E2D8] bg-[#FAF8F5] p-4 dark:border-[#332F29] dark:bg-[#151412]">
                    <p className="font-sans text-xs font-semibold text-[#1F2421] dark:text-[#EDE8DF]">
                      Resultado de la importación del {fechaHora}
                    </p>
                    <ul className="space-y-1.5 text-xs">
                      {resultadosLote.map((item) => (
                        <li
                          key={item.horaId}
                          className={`flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-2 ${
                            item.ok
                              ? 'text-[#365344] dark:text-[#96BFA8]'
                              : 'text-[#6E2C2C] dark:text-[#DF9A9A]'
                          }`}
                        >
                          <span className="font-medium whitespace-nowrap">
                            {item.ok ? 'Guardada' : 'Error'} · {item.nombre}:
                          </span>
                          <span className="break-all text-[#525753] dark:text-[#AEA79B]">
                            {item.detalle}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {errorImportador && (
                  <p
                    role="alert"
                    className="text-xs leading-relaxed text-[#6E2C2C] dark:text-[#DF9A9A]"
                  >
                    {errorImportador}
                  </p>
                )}

                {mensajeGuardado && (
                  <p
                    role="status"
                    className="flex items-center gap-2 text-xs font-medium text-[#365344] dark:text-[#96BFA8]"
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{mensajeGuardado}</span>
                  </p>
                )}

                {/* Resumen de parseo y vista previa fiel */}
                {horaFinal && resumenParseo && (
                  <div className="space-y-5 border-t border-[#E7E2D8] pt-6 dark:border-[#332F29]">
                    <div className="space-y-2">
                      <h3 className="font-sans text-xs font-semibold tracking-wide text-[#87652D] dark:text-[#D4B277]">
                        Resumen detectado
                      </h3>
                      <p className="text-xs leading-relaxed tabular-nums text-[#525753] dark:text-[#AEA79B]">
                        {resumenParseo.seccionesDetectadas.length} secciones
                        <span aria-hidden="true" className="mx-2">·</span>
                        {resumenParseo.bloquesSalmodia} bloques de salmodia
                        <span aria-hidden="true" className="mx-2">·</span>
                        {resumenParseo.totalEstrofas} estrofas
                        <span aria-hidden="true" className="mx-2">·</span>
                        {resumenParseo.paresVR} líneas V./R.
                        <span aria-hidden="true" className="mx-2">·</span>
                        {resumenParseo.intencionesPreces} intenciones
                        {resumenParseo.rubricasDetectadas > 0 && (
                          <>
                            <span aria-hidden="true" className="mx-2">·</span>
                            {resumenParseo.rubricasDetectadas} rúbricas
                          </>
                        )}
                      </p>
                      <p className="text-xs text-[#525753] dark:text-[#AEA79B]">
                        Secciones: {resumenParseo.seccionesDetectadas.join(', ') || 'Ninguna detectada'}.
                      </p>
                    </div>

                    <div className="rounded-md border border-[#E7E2D8] bg-[#FAF8F5] p-4 sm:p-6 dark:border-[#332F29] dark:bg-[#151412]">
                      <LiturgiaHorasView
                        hora={horaFinal}
                        fechaSeleccionada={fechaHora}
                        horaActiva={horaId}
                        horaSugerida={horaId}
                        modoVistaPrevia
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={manejarAcceso} noValidate className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="admin-correo"
                className="block text-xs font-medium text-[#1F2421] dark:text-[#EDE8DF]"
              >
                Correo electrónico
              </label>
              <input
                id="admin-correo"
                type="email"
                autoComplete="email"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="administrador@ejemplo.org"
                className="min-h-[44px] w-full rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-3.5 text-sm text-[#1F2421] placeholder:text-[#78746B] dark:border-[#332F29] dark:bg-[#151412] dark:text-[#EDE8DF] dark:placeholder:text-[#8E877C]"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-contrasena"
                className="block text-xs font-medium text-[#1F2421] dark:text-[#EDE8DF]"
              >
                Contraseña
              </label>
              <input
                id="admin-contrasena"
                type="password"
                autoComplete="current-password"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                placeholder="••••••••"
                className="min-h-[44px] w-full rounded-md border border-[#E7E2D8] bg-[#FAF8F5] px-3.5 text-sm text-[#1F2421] placeholder:text-[#78746B] dark:border-[#332F29] dark:bg-[#151412] dark:text-[#EDE8DF] dark:placeholder:text-[#8E877C]"
              />
            </div>

            {mensajeError && (
              <p
                role="alert"
                className="text-xs leading-relaxed text-[#6E2C2C] dark:text-[#DF9A9A]"
              >
                {mensajeError}
              </p>
            )}

            <button
              type="submit"
              disabled={enviando}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-[#1E3A5F] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#162C49] disabled:opacity-60 dark:bg-[#D4B277] dark:text-[#151412] dark:hover:bg-[#E0C38E]"
            >
              {enviando ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
