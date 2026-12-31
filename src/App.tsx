import { useEffect, useMemo, useState } from 'react';
import type { SeccionId, TamanoFuente, TemaLectura } from './types/content';
import { obtenerInfoDiaLiturgico } from './utils/liturgyCalendar';
import { EncabezadoPrincipal } from './components/EncabezadoPrincipal';
import { PieDePagina } from './components/PieDePagina';
import { InicioSeccion } from './sections/InicioSeccion';
import { RosarioSeccion } from './sections/RosarioSeccion';
import { LecturasSeccion } from './sections/LecturasSeccion';
import { BibliaSeccion } from './sections/BibliaSeccion';
import { LiturgiaSeccion } from './sections/LiturgiaSeccion';
import { CatecismoSeccion } from './sections/CatecismoSeccion';
import { CanonicoSeccion } from './sections/CanonicoSeccion';
import { ProyectoSeccion } from './sections/ProyectoSeccion';
import { AdminSeccion } from './sections/AdminSeccion';
import { LiturgiaHorasSeccion } from './sections/LiturgiaHorasSeccion';

const CLAVE_FUENTE = 'mesa_y_palabra_tamano_fuente';
const CLAVE_TEMA = 'mesa_y_palabra_tema_lectura';

type RutaEspecial = 'ninguna' | 'admin' | 'liturgia-horas';

function detectarRutaEspecial(): RutaEspecial {
  if (typeof window === 'undefined') return 'ninguna';
  const ruta = window.location.pathname.replace(/\/+$/, '');
  if (ruta === '/admin') return 'admin';
  if (ruta === '/liturgia-de-las-horas') return 'liturgia-horas';
  return 'ninguna';
}

function leerTamanoInicial(): TamanoFuente {
  try {
    const guardado = window.localStorage.getItem(CLAVE_FUENTE);
    if (guardado === 'normal' || guardado === 'grande' || guardado === 'muy-grande') {
      return guardado;
    }
  } catch {
    // Entorno sin localStorage disponible
  }
  return 'normal';
}

function leerTemaInicial(): TemaLectura {
  try {
    const guardado = window.localStorage.getItem(CLAVE_TEMA);
    if (guardado === 'claro' || guardado === 'oscuro') {
      return guardado;
    }
  } catch {
    // Entorno sin localStorage disponible
  }
  return 'claro';
}

export default function App() {
  const [rutaEspecial, setRutaEspecial] = useState<RutaEspecial>(detectarRutaEspecial);
  const [seccionActiva, setSeccionActiva] = useState<SeccionId>(() => {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('libro')) {
      return 'biblia';
    }
    return 'inicio';
  });
  const [tamanoFuente, setTamanoFuente] = useState<TamanoFuente>(leerTamanoInicial);
  const [tema, setTema] = useState<TemaLectura>(leerTemaInicial);
  const [fichaCatecismoDestacada, setFichaCatecismoDestacada] = useState<string | null>(null);

  const infoDia = useMemo(() => obtenerInfoDiaLiturgico(new Date()), []);

  useEffect(() => {
    const manejarPopState = () => {
      setRutaEspecial(detectarRutaEspecial());
    };
    window.addEventListener('popstate', manejarPopState);
    return () => window.removeEventListener('popstate', manejarPopState);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    if (tamanoFuente === 'normal') {
      delete html.dataset.fontScale;
    } else {
      html.dataset.fontScale = tamanoFuente;
    }
    try {
      window.localStorage.setItem(CLAVE_FUENTE, tamanoFuente);
    } catch {
      // Ignorar si almacenamiento está bloqueado
    }
  }, [tamanoFuente]);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('dark', tema === 'oscuro');
    try {
      window.localStorage.setItem(CLAVE_TEMA, tema);
    } catch {
      // Ignorar si almacenamiento está bloqueado
    }
  }, [tema]);

  const navegarASeccion = (seccion: SeccionId) => {
    if (seccion === 'liturgia-horas') {
      if (rutaEspecial !== 'liturgia-horas') {
        window.history.pushState({}, '', '/liturgia-de-las-horas');
        setRutaEspecial('liturgia-horas');
      }
      setSeccionActiva('liturgia-horas');
      setFichaCatecismoDestacada(null);
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

    if (rutaEspecial !== 'ninguna') {
      window.history.pushState({}, '', '/');
      setRutaEspecial('ninguna');
    }
    setSeccionActiva(seccion);
    if (seccion !== 'catecismo') {
      setFichaCatecismoDestacada(null);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const abrirRutaEspecial = (ruta: Exclude<RutaEspecial, 'ninguna'>) => {
    const url = ruta === 'admin' ? '/admin' : '/liturgia-de-las-horas';
    window.history.pushState({}, '', url);
    setRutaEspecial(ruta);
    if (ruta === 'liturgia-horas') {
      setSeccionActiva('liturgia-horas');
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const abrirFichaCatecismo = (fichaId: string) => {
    if (rutaEspecial !== 'ninguna') {
      window.history.pushState({}, '', '/');
      setRutaEspecial('ninguna');
    }
    setFichaCatecismoDestacada(fichaId);
    setSeccionActiva('catecismo');
  };

  const alternarTema = () => {
    setTema((prev) => (prev === 'claro' ? 'oscuro' : 'claro'));
  };

  const seccionEnEncabezado: SeccionId =
    rutaEspecial === 'liturgia-horas' ? 'liturgia-horas' : seccionActiva;

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1F2421] transition-colors duration-200 dark:bg-[#151412] dark:text-[#EDE8DF]">
      <EncabezadoPrincipal
        seccionActiva={seccionEnEncabezado}
        onCambiarSeccion={navegarASeccion}
        tamanoFuente={tamanoFuente}
        onCambiarTamanoFuente={setTamanoFuente}
        tema={tema}
        onAlternarTema={alternarTema}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-12">
        {rutaEspecial === 'admin' ? (
          <AdminSeccion
            onVolverAlSitio={() => navegarASeccion('inicio')}
            onAbrirLiturgiaHoras={() => abrirRutaEspecial('liturgia-horas')}
          />
        ) : rutaEspecial === 'liturgia-horas' ? (
          <LiturgiaHorasSeccion
            tema={tema}
            onAlternarTema={alternarTema}
            onVolverAlInicio={() => navegarASeccion('inicio')}
            onIrAAdmin={() => abrirRutaEspecial('admin')}
          />
        ) : (
          <>
            {seccionActiva === 'inicio' && (
              <InicioSeccion infoDia={infoDia} onNavegar={navegarASeccion} />
            )}
            {seccionActiva === 'rosario' && <RosarioSeccion infoDia={infoDia} />}
            {seccionActiva === 'lecturas' && (
              <LecturasSeccion onAbrirCatecismo={abrirFichaCatecismo} />
            )}
            {seccionActiva === 'biblia' && <BibliaSeccion />}
            {seccionActiva === 'liturgia' && <LiturgiaSeccion />}
            {seccionActiva === 'catecismo' && (
              <CatecismoSeccion
                fichaDestacadaId={fichaCatecismoDestacada}
                onLimpiarDestacada={() => setFichaCatecismoDestacada(null)}
              />
            )}
            {seccionActiva === 'canonico' && <CanonicoSeccion />}
            {seccionActiva === 'proyecto' && <ProyectoSeccion />}
          </>
        )}
      </main>

      <PieDePagina onCambiarSeccion={navegarASeccion} />
    </div>
  );
}
