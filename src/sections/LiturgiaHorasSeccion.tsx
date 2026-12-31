import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  listarFechasDisponibles,
  obtenerHoraLiturgica,
  type OrigenDatosHora,
  type ResumenFechaDisponible,
} from '../lib/liturgiaHorasService';
import {
  formatearFechaISOLocal,
  sugerirHoraPorReloj,
  type HoraId,
  type HoraLiturgica,
} from '../types/liturgiaHoras';
import type { TemaLectura } from '../types/content';
import { LiturgiaHorasView } from '../components/LiturgiaHorasView';

interface LiturgiaHorasSeccionProps {
  tema: TemaLectura;
  onAlternarTema: () => void;
  onVolverAlInicio: () => void;
  onIrAAdmin: () => void;
}

export function LiturgiaHorasSeccion({
  tema,
  onAlternarTema,
  onVolverAlInicio,
  onIrAAdmin,
}: LiturgiaHorasSeccionProps) {
  const horaSugerida = useMemo(() => sugerirHoraPorReloj(new Date()), []);
  const [fecha, setFecha] = useState<string>(() => formatearFechaISOLocal(new Date()));
  const [horaActiva, setHoraActiva] = useState<HoraId>(horaSugerida);
  const [hora, setHora] = useState<HoraLiturgica | null>(null);
  const [cargando, setCargando] = useState<boolean>(true);
  const [estadoCarga, setEstadoCarga] = useState<
    'ok' | 'no-publicado' | 'no-encontrado' | 'sin-firebase' | 'error'
  >('ok');
  const [origenDatos, setOrigenDatos] = useState<OrigenDatosHora>('ninguno');
  const [esOrigenExterno, setEsOrigenExterno] = useState<boolean>(false);
  const [urlConsultada, setUrlConsultada] = useState<string | undefined>(undefined);
  const [mensajeEstado, setMensajeEstado] = useState<string | undefined>(undefined);
  const [fechasDisponibles, setFechasDisponibles] = useState<ResumenFechaDisponible[]>([]);

  const cargarHora = useCallback(
    async (forzarRed = false) => {
      setCargando(true);
      setMensajeEstado(undefined);
      setUrlConsultada(undefined);
      const res = await obtenerHoraLiturgica(fecha, horaActiva, { forzarRed });
      setEstadoCarga(res.estado);
      setOrigenDatos(res.origen);
      setEsOrigenExterno(res.esOrigenExterno);
      setUrlConsultada(res.urlConsultada);
      setHora(res.hora);
      setMensajeEstado(res.mensaje);
      setCargando(false);
    },
    [fecha, horaActiva]
  );

  useEffect(() => {
    void cargarHora(false);
  }, [cargarHora]);

  useEffect(() => {
    let activo = true;
    void listarFechasDisponibles().then((lista) => {
      if (activo) setFechasDisponibles(lista);
    });
    return () => {
      activo = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={onVolverAlInicio}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525753] transition-colors hover:text-[#1E3A5F] dark:text-[#AEA79B] dark:hover:text-[#D4B277]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Volver a Mesa y Palabra</span>
        </button>
      </div>

      <LiturgiaHorasView
        hora={hora}
        fechaSeleccionada={fecha}
        horaActiva={horaActiva}
        horaSugerida={horaSugerida}
        cargando={cargando}
        estadoCarga={estadoCarga}
        mensajeEstado={mensajeEstado}
        origenDatos={origenDatos}
        esOrigenExterno={esOrigenExterno}
        urlConsultada={urlConsultada}
        fechasDisponibles={fechasDisponibles}
        onCambiarHora={setHoraActiva}
        onCambiarFecha={setFecha}
        onRecargar={() => void cargarHora(true)}
        tema={tema}
        onAlternarTema={onAlternarTema}
        onIrAAdmin={onIrAAdmin}
      />
    </div>
  );
}
