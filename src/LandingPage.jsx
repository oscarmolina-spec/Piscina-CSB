import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  GALERIA,
  IMG_ESCUDO_BLANCO,
  IMG_ESCUDO_COLOR,
  IMG_PRINCIPAL,
  LISTA_CURSOS,
  MAPA_IMAGEN_URL,
  OFERTA_ACTIVIDADES
} from './catalogo.js';
import {
  construirParrillaSemanal,
  obtenerDuracionActividad,
  obtenerPreciosInteractivos,
  soportaFrecuencia
} from './landingHelpers.js';
import {
  IconAlert,
  IconBackpack,
  IconBuilding,
  IconCalendar,
  IconCheck,
  IconCheckCircle,
  IconClock,
  IconCreditCard,
  IconDroplets,
  IconFlipFlop,
  IconGlobe,
  IconGoggles,
  IconGrid,
  IconHelp,
  IconInfo,
  IconMail,
  IconMap,
  IconMapPin,
  IconPhone,
  IconPlay,
  IconRefresh,
  IconSearch,
  IconShare,
  IconShield,
  IconSwimCap,
  IconSwimsuit,
  IconTarget,
  IconThermometer,
  IconTowel,
  IconUser,
  IconUsers,
  IconWaves,
  IconWind,
  IconZoomIn,
  limpiarEmojisTexto
} from './Icons.jsx';

const MOCHILA_ITEMS = [
  { id: 'banador', Icon: IconSwimsuit, label: 'Bañador', desc: 'Deportivo' },
  { id: 'toalla', Icon: IconTowel, label: 'Toalla', desc: 'O Albornoz' },
  { id: 'gafas', Icon: IconGoggles, label: 'Gafas', desc: 'Ajustadas' },
  { id: 'gorro', Icon: IconSwimCap, label: 'Gorro', desc: 'Silicona/Lycra' },
  { id: 'chanclas', Icon: IconFlipFlop, label: 'Chanclas', desc: 'De goma' }
];

const RECOGIDA_ETAPAS = [
  {
    id: 'infantil',
    label: 'Infantil',
    badge: 'Recogida directa en aula',
    color: 'from-pink-500 to-rose-600',
    pasos: [
      { titulo: '1. Recogida en aula', texto: 'Los monitores recogen directamente a los alumnos de Infantil en sus clases al terminar la jornada.' },
      { titulo: '2. Vestuario asistido', texto: 'El equipo les ayuda a cambiarse con tranquilidad antes y después del baño.' },
      { titulo: '3. Entrega a familias', texto: 'Al finalizar la clase se entregan ya vestidos con ropa de calle en la puerta del vestuario correspondiente.' }
    ]
  },
  {
    id: 'primaria',
    label: 'Primaria (16:15)',
    badge: 'Punto de encuentro: Portón Azul',
    color: 'from-blue-600 to-indigo-700',
    pasos: [
      { titulo: '1. Encuentro en el patio', texto: 'El monitor recoge al grupo en el portón azul al final del patio del colegio.' },
      { titulo: '2. Vestuario autónomo', texto: 'Los alumnos de Primaria se cambian de forma autónoma para fomentar su independencia.' },
      { titulo: '3. Entrega en Portón Azul', texto: 'Al acabar la sesión salen ya con ropa de calle y se entregan a sus familias en el mismo punto.' }
    ]
  },
  {
    id: 'resto',
    label: 'Resto de horarios',
    badge: 'Acceso directo a piscina',
    color: 'from-cyan-600 to-teal-700',
    pasos: [
      { titulo: '1. Llegada con antelación', texto: 'El alumnado acude directamente a la piscina con tiempo suficiente para cambiarse.' },
      { titulo: '2. Acceso hasta 18:30', texto: 'Entrada y salida por el Portón Azul del patio hasta las 18:30 h.' },
      { titulo: '3. A partir de las 18:30', texto: 'El colegio cierra su acceso principal y la entrada/salida se realiza exclusivamente por la puerta del parking.' }
    ]
  },
  {
    id: 'ampliacion',
    label: 'Ampliación',
    badge: 'En caso de retraso en recogida',
    color: 'from-amber-500 to-orange-600',
    pasos: [
      { titulo: '1. Puntualidad', texto: 'Se ruega puntualidad a la hora de recogida para cuidar el flujo entre turnos.' },
      { titulo: '2. Traslado seguro', texto: 'Si una familia llega tarde, el alumno pasa al servicio de ampliación del colegio.' },
      { titulo: '3. Recogida hasta 18:00', texto: 'Podrán recogerle hasta las 18:00 h en el servicio de ampliación (consultar coste en secretaría).' }
    ]
  }
];

const FAQ_DATA = [
  {
    categoria: 'accesos',
    catLabel: 'Accesos y Recogidas',
    color: 'text-blue-600',
    q: '¿Dónde se recoge a los alumnos al finalizar la clase?',
    a: 'La recogida se realiza en la puerta de las instalaciones de la piscina. Podrá acceder por el Portón Azul hasta las 18:30. A partir de esa hora, el acceso se realizará exclusivamente por la puerta del parking.'
  },
  {
    categoria: 'accesos',
    catLabel: 'Accesos y Recogidas',
    color: 'text-blue-600',
    q: '¿Por dónde entran y salen los alumnos a partir de las 18:30?',
    a: 'El acceso principal al colegio se cierra. La entrada y salida se realiza exclusivamente por la puerta que está al final del parking del colegio. Pueden consultar el mapa ampliable en esta misma pestaña.'
  },
  {
    categoria: 'accesos',
    catLabel: 'Accesos y Recogidas',
    color: 'text-blue-600',
    q: '¿Cómo es la recogida de los alumnos de Infantil?',
    a: 'Para los alumnos de Infantil que terminan su clase escolar, los monitores los recogen directamente en su aula, les ayudan en vestuario y los entregan vestidos a sus familias.'
  },
  {
    categoria: 'accesos',
    catLabel: 'Accesos y Recogidas',
    color: 'text-blue-600',
    q: '¿Pueden entrar los padres a los vestuarios?',
    a: 'Siguiendo la normativa de autonomía y seguridad, el acceso de adultos a vestuarios está limitado. Los alumnos de Primaria deben cambiarse solos para fomentar su independencia. En Infantil, se permite asistencia mínima si es estrictamente necesario.'
  },
  {
    categoria: 'pagos',
    catLabel: 'Inscripciones y Pagos',
    color: 'text-orange-600',
    q: '¿Cómo me doy de baja en la actividad?',
    a: 'Las bajas deben comunicarse antes del día 25 del mes anterior al que se desea hacer efectiva la baja. La baja se tramita directamente desde el área privada de cada usuario.'
  },
  {
    categoria: 'pagos',
    catLabel: 'Inscripciones y Pagos',
    color: 'text-orange-600',
    q: '¿Qué pasa si devuelvo un recibo mensual?',
    a: 'La devolución de un recibo genera gastos bancarios que deberán ser abonados por la familia. Si el impago persiste, el alumno perderá la plaza automáticamente.'
  },
  {
    categoria: 'pagos',
    catLabel: 'Inscripciones y Pagos',
    color: 'text-orange-600',
    q: '¿Hay que pagar matrícula cada año?',
    a: 'No, no hay matrícula anual.'
  },
  {
    categoria: 'clases',
    catLabel: 'Sobre las Clases',
    color: 'text-emerald-600',
    q: '¿Cuál es el número máximo de alumnos por grupo y qué horarios hay disponibles?',
    a: "Puedes consultar el detalle actualizado de horarios, días de clase y ratios por monitor en la pestaña 'Actividades' (tanto en tarjetas como en la parrilla semanal L–V)."
  },
  {
    categoria: 'clases',
    catLabel: 'Sobre las Clases',
    color: 'text-emerald-600',
    q: '¿A qué temperatura está el agua de la piscina?',
    a: 'Nuestras instalaciones son de uso deportivo, por lo que el agua se mantiene en el rango óptimo recomendado para la actividad física: entre 27 °C y 28 °C. Garantiza confort térmico sin fatiga prematura.'
  },
  {
    categoria: 'clases',
    catLabel: 'Sobre las Clases',
    color: 'text-emerald-600',
    q: '¿Necesito hacer prueba de nivel si soy nuevo?',
    a: 'Sí, todos los alumnos nuevos en actividades marcadas con prueba de nivel deben realizar una breve prueba previa para asignarles el grupo que mejor se adapte a su habilidad actual.'
  },
  {
    categoria: 'clases',
    catLabel: 'Sobre las Clases',
    color: 'text-emerald-600',
    q: '¿Qué material debe traer el alumno siempre?',
    a: 'Bañador, gorro de silicona o lycra, gafas de natación, chanclas y toalla o albornoz. Todo marcado con el nombre del alumno a ser posible.'
  },
  {
    categoria: 'clases',
    catLabel: 'Sobre las Clases',
    color: 'text-emerald-600',
    q: '¿Puedo cambiar de horario a mitad de curso?',
    a: 'Solo si hay plazas disponibles en el nivel correspondiente del nuevo horario solicitado. Deberá consultarse con el coordinador de la actividad.'
  }
];

function leerMochilaGuardada() {
  try {
    const raw = window.localStorage.getItem('piscina_csb_mochila_v1');
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function normalizarBusqueda(texto = '') {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export default function LandingPage({ setView, showToast, catalogo = OFERTA_ACTIVIDADES, onSelectActivity }) {
  const [tab, setTab] = useState('actividades');
  const [filtroEtapa, setFiltroEtapa] = useState('todos');
  const [cursoSeleccionado, setCursoSeleccionado] = useState('');
  const [frecuenciaSeleccionada, setFrecuenciaSeleccionada] = useState('todas');
  const [vistaActividades, setVistaActividades] = useState('tarjetas');
  const [tarifaCard, setTarifaCard] = useState({});
  const [horariosAbiertos, setHorariosAbiertos] = useState({});
  const [highlightedActId, setHighlightedActId] = useState(null);

  const [mochilaChecked, setMochilaChecked] = useState(leerMochilaGuardada);
  const [etapaRecogida, setEtapaRecogida] = useState('infantil');
  const [mapaZoomOpen, setMapaZoomOpen] = useState(false);
  const [faqQuery, setFaqQuery] = useState('');
  const [faqCat, setFaqCat] = useState('todas');

  const [filtroZonaGaleria, setFiltroZonaGaleria] = useState('todas');
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const videoRef = useRef(null);

  const actividadesVisibles = useMemo(
    () => (Array.isArray(catalogo) ? catalogo : OFERTA_ACTIVIDADES).filter((a) => a.visible !== false),
    [catalogo]
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const actId = params.get('act');
    if (actId) {
      const actExists = actividadesVisibles.some((a) => a.id === actId);
      if (actExists) {
        setTab('actividades');
        setFiltroEtapa('todos');
        setVistaActividades('tarjetas');
        setHighlightedActId(actId);

        setTimeout(() => {
          const el = document.getElementById(`card-${actId}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 500);

        setTimeout(() => {
          const url = new URL(window.location.href);
          url.searchParams.delete('act');
          window.history.replaceState({}, '', url.pathname + url.search);
        }, 1500);

        setTimeout(() => setHighlightedActId(null), 4000);
      }
    }
  }, [actividadesVisibles]);

  useEffect(() => {
    try {
      window.localStorage.setItem('piscina_csb_mochila_v1', JSON.stringify(mochilaChecked));
    } catch {
      // ignore storage errors
    }
  }, [mochilaChecked]);

  useEffect(() => {
    if (lightboxIdx === null && !mapaZoomOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null);
        setMapaZoomOpen(false);
      } else if (lightboxIdx !== null && e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % GALERIA.length));
      } else if (lightboxIdx !== null && e.key === 'ArrowLeft') {
        setLightboxIdx((prev) => (prev === null ? null : (prev - 1 + GALERIA.length) % GALERIA.length));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, mapaZoomOpen]);

  const getThemeByActivity = (act) => {
    const id = act.id || '';
    if (id === 'chapoteo') {
      return {
        headerGrad: 'from-pink-500 to-rose-600',
        pillBg: 'bg-pink-100 text-pink-800 border-pink-200',
        badgeText: 'Iniciación Infantil',
        btnBg: 'bg-pink-50 text-pink-700 border-pink-200 hover:bg-pink-600 hover:text-white',
        btnHover: 'group-hover:bg-pink-600 group-hover:text-white',
        shadowGlow: 'hover:shadow-pink-900/15 hover:border-pink-200',
        priceColor: 'from-pink-600 to-rose-500'
      };
    }
    if (id.includes('primaria')) {
      return {
        headerGrad: 'from-blue-600 to-indigo-700',
        pillBg: 'bg-blue-100 text-blue-800 border-blue-200',
        badgeText: 'Perfeccionamiento Primaria',
        btnBg: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-600 hover:text-white',
        btnHover: 'group-hover:bg-blue-600 group-hover:text-white',
        shadowGlow: 'hover:shadow-blue-900/15 hover:border-blue-200',
        priceColor: 'from-blue-600 to-indigo-500'
      };
    }
    if (id === 'waterpolo') {
      return {
        headerGrad: 'from-orange-500 to-red-600',
        pillBg: 'bg-orange-100 text-orange-800 border-orange-200',
        badgeText: 'Deporte de Equipo',
        btnBg: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-600 hover:text-white',
        btnHover: 'group-hover:bg-orange-600 group-hover:text-white',
        shadowGlow: 'hover:shadow-orange-900/15 hover:border-orange-200',
        priceColor: 'from-orange-600 to-red-500'
      };
    }
    if (id === 'eso_bach') {
      return {
        headerGrad: 'from-purple-600 to-violet-700',
        pillBg: 'bg-purple-100 text-purple-800 border-purple-200',
        badgeText: 'Jóvenes y Mantenimiento',
        btnBg: 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-600 hover:text-white',
        btnHover: 'group-hover:bg-purple-600 group-hover:text-white',
        shadowGlow: 'hover:shadow-purple-900/15 hover:border-purple-200',
        priceColor: 'from-purple-600 to-violet-500'
      };
    }
    if (id === 'aquagym') {
      return {
        headerGrad: 'from-cyan-500 to-teal-600',
        pillBg: 'bg-cyan-100 text-cyan-800 border-cyan-200',
        badgeText: 'Fitness Acuático',
        btnBg: 'bg-cyan-50 text-cyan-700 border-cyan-200 hover:bg-cyan-600 hover:text-white',
        btnHover: 'group-hover:bg-cyan-600 group-hover:text-white',
        shadowGlow: 'hover:shadow-cyan-900/15 hover:border-cyan-200',
        priceColor: 'from-cyan-600 to-teal-500'
      };
    }
    if (id === 'nado_libre') {
      return {
        headerGrad: 'from-slate-600 to-slate-800',
        pillBg: 'bg-slate-200 text-slate-800 border-slate-300',
        badgeText: 'Nado Independiente',
        btnBg: 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-800 hover:text-white',
        btnHover: 'group-hover:bg-slate-800 group-hover:text-white',
        shadowGlow: 'hover:shadow-slate-900/15 hover:border-slate-300',
        priceColor: 'from-slate-700 to-slate-500'
      };
    }
    return {
      headerGrad: 'from-emerald-600 to-teal-700',
      pillBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      badgeText: 'Salud y Bienestar Adultos',
      btnBg: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-600 hover:text-white',
      btnHover: 'group-hover:bg-emerald-600 group-hover:text-white',
      shadowGlow: 'hover:shadow-emerald-900/15 hover:border-emerald-200',
      priceColor: 'from-emerald-600 to-teal-500'
    };
  };

  const actividadesFiltradas = useMemo(() => {
    return actividadesVisibles.filter((act) => {
      if (cursoSeleccionado && !act.cursos.includes(cursoSeleccionado)) return false;
      if (!soportaFrecuencia(act, frecuenciaSeleccionada)) return false;
      if (filtroEtapa === 'todos') return true;
      if (filtroEtapa === 'infantil') return act.cursos.some((c) => c.includes('INF'));
      if (filtroEtapa === 'primaria') return act.cursos.some((c) => c.includes('PRI'));
      if (filtroEtapa === 'secundaria') return act.cursos.some((c) => c.includes('ESO') || c.includes('BACH'));
      if (filtroEtapa === 'adultos') return act.cursos.includes('ADULTO');
      return true;
    });
  }, [actividadesVisibles, cursoSeleccionado, frecuenciaSeleccionada, filtroEtapa]);

  const parrillaSemanal = useMemo(
    () => construirParrillaSemanal(actividadesFiltradas),
    [actividadesFiltradas]
  );

  const faqsFiltradas = useMemo(() => {
    const q = normalizarBusqueda(faqQuery).trim();
    return FAQ_DATA.filter((item) => {
      if (faqCat !== 'todas' && item.categoria !== faqCat) return false;
      if (!q) return true;
      return normalizarBusqueda(item.q).includes(q) || normalizarBusqueda(item.a).includes(q);
    });
  }, [faqQuery, faqCat]);

  const galeriaFiltrada = useMemo(() => {
    return GALERIA.map((foto, originalIdx) => ({ ...foto, originalIdx })).filter((foto) => {
      if (filtroZonaGaleria === 'todas') return true;
      const z = normalizarBusqueda(`${foto.zona} ${foto.nombre}`);
      if (filtroZonaGaleria === 'vaso') return z.includes('vaso') || z.includes('agua') || z.includes('general');
      if (filtroZonaGaleria === 'vestuarios') return z.includes('vestuario') || z.includes('ducha') || z.includes('equipado');
      if (filtroZonaGaleria === 'accesos') return z.includes('entrada') || z.includes('hall');
      return true;
    });
  }, [filtroZonaGaleria]);

  const poolTelemetry = useMemo(() => {
    const now = new Date();
    const seed = now.getDate() + now.getHours();
    const getFluctuation = (base, range, seedValue) => {
      const hash = Math.sin(seedValue) * 10000;
      const random = hash - Math.floor(hash);
      return Number((base + random * range).toFixed(1));
    };
    const temp = getFluctuation(27.4, 0.6, seed);
    const ph = getFluctuation(7.1, 0.3, seed + 1);
    return {
      hora: `${String(now.getHours()).padStart(2, '0')}:00h`,
      stats: [
        {
          label: 'Temperatura Agua',
          val: `${temp.toFixed(1)}°C`,
          status: 'ÓPTIMO 27–28°C',
          Icon: IconThermometer,
          color: 'text-blue-600',
          iconBg: 'bg-blue-50 text-blue-600',
          barColor: 'from-sky-400 to-blue-600',
          pct: Math.min(100, Math.round(((temp - 24) / 6) * 100))
        },
        {
          label: 'Nivel de pH',
          val: ph.toFixed(1),
          status: 'EQUILIBRADO',
          Icon: IconDroplets,
          color: 'text-emerald-600',
          iconBg: 'bg-emerald-50 text-emerald-600',
          barColor: 'from-emerald-400 to-teal-600',
          pct: 88
        },
        {
          label: 'Calidad del Aire',
          val: '98%',
          status: 'RENOVACIÓN ACTIVA',
          Icon: IconWind,
          color: 'text-cyan-600',
          iconBg: 'bg-cyan-50 text-cyan-600',
          barColor: 'from-cyan-400 to-sky-600',
          pct: 98
        },
        {
          label: 'Estado del Vaso',
          val: 'FILTRANDO',
          status: 'CICLO CONTINUO',
          Icon: IconRefresh,
          color: 'text-indigo-600',
          iconBg: 'bg-indigo-50 text-indigo-600',
          barColor: 'from-indigo-400 to-blue-600',
          pct: 100
        }
      ]
    };
  }, []);

  const copiarTexto = async (texto, mensajeOk) => {
    try {
      await navigator.clipboard.writeText(texto);
      showToast(mensajeOk, 'success');
    } catch {
      showToast('No se pudo copiar al portapapeles.', 'error');
    }
  };

  const irATarjetaDesdeHorario = (actId) => {
    setVistaActividades('tarjetas');
    setHighlightedActId(actId);
    setTimeout(() => {
      const el = document.getElementById(`card-${actId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
    setTimeout(() => setHighlightedActId(null), 3200);
  };

  const toggleMochilaItem = (id) => {
    setMochilaChecked((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const etapaRecogidaActual = RECOGIDA_ETAPAS.find((e) => e.id === etapaRecogida) || RECOGIDA_ETAPAS[0];
  const progresoMochila = Math.round((mochilaChecked.length / MOCHILA_ITEMS.length) * 100);

  return (
    <div className="font-sans text-gray-800 bg-slate-50 min-h-screen flex flex-col">
      {/* HERO SECTION */}
      <div className="relative min-h-[540px] md:min-h-[580px] flex items-center justify-center text-white bg-slate-950 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={IMG_PRINCIPAL}
            className="w-full h-full object-cover scale-105 opacity-70"
            alt="Piscina Colegio San Buenaventura"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-blue-950/65 to-blue-900/90" />
        </div>

        <div className="relative z-20 text-center px-4 py-12 max-w-5xl mx-auto flex flex-col items-center">
          <img
            src={IMG_ESCUDO_BLANCO}
            className="h-24 sm:h-28 md:h-32 mx-auto mb-6 drop-shadow-2xl object-contain max-w-[88vw]"
            alt="Escudo Colegio San Buenaventura"
          />

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black mb-3 text-white leading-[1.08] tracking-tight drop-shadow-lg">
            Natación Colegio <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-200 via-white to-cyan-200">
              San Buenaventura
            </span>
          </h1>

          <p className="text-base sm:text-xl font-medium text-sky-100/95 mb-2 max-w-2xl">
            Deporte, salud y educación en el agua para todas las edades
          </p>
          <p className="text-[11px] md:text-xs italic text-sky-100/75 mb-6 max-w-2xl">
            &ldquo;Estas actividades tienen carácter voluntario, no discriminatorio y no lucrativo&rdquo;
          </p>

          {/* 4 PILLS DE CONFIANZA */}
          <div className="flex flex-wrap justify-center gap-2 mb-7 max-w-3xl">
            {[
              { Icon: IconThermometer, label: 'Agua climatizada 27–28 °C' },
              { Icon: IconUsers, label: 'Grupos reducidos' },
              { Icon: IconCreditCard, label: 'Sin matrícula anual' },
              { Icon: IconShield, label: 'Monitor dentro del agua en Infantil' }
            ].map(({ Icon, label }) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] font-bold text-white/95 shadow-sm"
              >
                <Icon className="w-3.5 h-3.5 text-sky-200" />
                <span>{label}</span>
              </span>
            ))}
          </div>

          {/* DOBLE CTA */}
          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (typeof onSelectActivity === 'function') onSelectActivity('');
                setView('login');
              }}
              className="bg-white text-blue-950 px-7 py-3.5 rounded-full font-black text-sm md:text-base hover:bg-sky-50 transition shadow-xl transform hover:scale-105 active:scale-95 flex items-center gap-2"
            >
              <span>Acceder al Área Privada</span>
              <span>→</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('actividades');
                setTimeout(() => {
                  const el = document.getElementById('recomendador');
                  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 80);
              }}
              className="bg-white/15 backdrop-blur-md text-white border border-white/30 px-6 py-3.5 rounded-full font-bold text-sm md:text-base hover:bg-white/25 transition shadow-lg inline-flex items-center gap-2"
            >
              <IconSearch className="w-4 h-4" />
              <span>Encontrar mi grupo</span>
            </button>
          </div>
        </div>

        {/* OLA DECORATIVA INFERIOR */}
        <div className="absolute bottom-0 left-0 right-0 z-10 pointer-events-none leading-none">
          <svg viewBox="0 0 1440 70" className="w-full h-8 md:h-12 fill-slate-50" preserveAspectRatio="none">
            <path d="M0,32 C240,72 480,0 720,32 C960,64 1200,12 1440,36 L1440,70 L0,70 Z" />
          </svg>
        </div>
      </div>

      {/* NAV TABS FLOTANTE ESTILO APP */}
      <div className="sticky top-0 z-40 bg-white/90 backdrop-blur-lg border-b border-slate-200/80 shadow-sm">
        <div className="max-w-4xl mx-auto px-3 py-2.5">
          <div className="grid grid-cols-4 gap-1.5 bg-slate-100 p-1 rounded-2xl">
            {[
              { id: 'actividades', Icon: IconWaves, label: 'Actividades' },
              { id: 'info', Icon: IconInfo, label: 'Info' },
              { id: 'instalaciones', Icon: IconBuilding, label: 'Instalaciones' },
              { id: 'tutorial', Icon: IconPlay, label: 'Tutorial' }
            ].map(({ id, Icon, label }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`py-2.5 px-2 rounded-xl font-black text-[11px] sm:text-xs uppercase tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                    active
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
                      : 'text-slate-600 hover:text-blue-700 hover:bg-white/70'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* CONTENT AREA */}
      <div className="flex-1 bg-slate-50 py-8 md:py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">

          {/* PESTAÑA 1: ACTIVIDADES */}
          {tab === 'actividades' && (
            <div className="flex flex-col animate-fade-in w-full space-y-8">
              <div
                id="recomendador"
                className="scroll-mt-24 bg-white rounded-3xl border border-slate-200/80 shadow-sm p-5 md:p-6"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">
                      Recomendador rápido
                    </span>
                    <h2 className="text-lg md:text-xl font-black text-slate-900">
                      ¿Qué grupo le corresponde a tu hijo/a?
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100 text-xs font-black">
                      {actividadesFiltradas.length} {actividadesFiltradas.length === 1 ? 'actividad' : 'actividades'}
                    </span>
                    {(cursoSeleccionado || frecuenciaSeleccionada !== 'todas' || filtroEtapa !== 'todos') && (
                      <button
                        type="button"
                        onClick={() => {
                          setCursoSeleccionado('');
                          setFrecuenciaSeleccionada('todas');
                          setFiltroEtapa('todos');
                        }}
                        className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 text-xs font-bold transition"
                      >
                        Limpiar
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                  <div className="md:col-span-5">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                      1. Elige curso o edad
                    </label>
                    <select
                      value={cursoSeleccionado}
                      onChange={(e) => {
                        setCursoSeleccionado(e.target.value);
                        if (e.target.value) setFiltroEtapa('todos');
                      }}
                      className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none"
                    >
                      <option value="">Todos los cursos y edades</option>
                      {LISTA_CURSOS.map((c) => (
                        <option key={c.val} value={c.val}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="md:col-span-4">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                      2. Días por semana
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl">
                      {[
                        { id: 'todas', label: 'Todas' },
                        { id: '1dia', label: '1 día' },
                        { id: '2dias', label: '2 días' }
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setFrecuenciaSeleccionada(f.id)}
                          className={`py-2 rounded-lg text-xs font-black transition ${
                            frecuenciaSeleccionada === f.id
                              ? 'bg-white text-blue-700 shadow-sm'
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="md:col-span-3">
                    <label className="block text-[11px] font-black uppercase tracking-wider text-slate-500 mb-1.5">
                      Vista
                    </label>
                    <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
                      <button
                        type="button"
                        onClick={() => setVistaActividades('tarjetas')}
                        className={`py-2 rounded-lg text-xs font-black transition inline-flex items-center justify-center gap-1.5 ${
                          vistaActividades === 'tarjetas'
                            ? 'bg-slate-900 text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <IconGrid className="w-3.5 h-3.5" />
                        <span>Tarjetas</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setVistaActividades('horario')}
                        className={`py-2 rounded-lg text-xs font-black transition inline-flex items-center justify-center gap-1.5 ${
                          vistaActividades === 'horario'
                            ? 'bg-slate-900 text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <IconCalendar className="w-3.5 h-3.5" />
                        <span>Horario L–V</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* FILTROS POR ETAPA */}
              <div className="flex flex-wrap justify-center gap-2.5">
                {[
                  { id: 'todos', label: 'Todas', color: 'bg-slate-900' },
                  { id: 'infantil', label: 'Infantil', color: 'bg-pink-500' },
                  { id: 'primaria', label: 'Primaria', color: 'bg-blue-600' },
                  { id: 'secundaria', label: 'ESO / Bach', color: 'bg-purple-600' },
                  { id: 'adultos', label: 'Adultos', color: 'bg-emerald-600' }
                ].map((boton) => (
                  <button
                    key={boton.id}
                    type="button"
                    onClick={() => {
                      setFiltroEtapa(boton.id);
                      setCursoSeleccionado('');
                    }}
                    className={`px-4 py-2 rounded-full font-black text-xs uppercase tracking-wider transition-all duration-200 ${
                      filtroEtapa === boton.id && !cursoSeleccionado
                        ? `${boton.color} text-white shadow-md scale-105`
                        : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                    }`}
                  >
                    {boton.label}
                  </button>
                ))}
              </div>

              {/* SIN RESULTADOS */}
              {actividadesFiltradas.length === 0 && (
                <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                    <IconSearch className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-black text-slate-800">No hay actividades con esa combinación</h3>
                  <p className="text-sm text-slate-500">
                    Por ejemplo, Chapoteo Infantil solo tiene modalidad de 1 día/semana. Prueba a quitar algún filtro.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setCursoSeleccionado('');
                      setFrecuenciaSeleccionada('todas');
                      setFiltroEtapa('todos');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-black uppercase tracking-wider hover:bg-blue-700"
                  >
                    Ver todas las actividades
                  </button>
                </div>
              )}

              {/* MODO PARRILLA SEMANAL L–V */}
              {vistaActividades === 'horario' && actividadesFiltradas.length > 0 && (
                <div className="space-y-4">
                  <p className="text-xs font-bold text-slate-500 px-1">
                    Pulsa en cualquier franja para ver su tarjeta completa y reservar plaza.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                    {parrillaSemanal.map((col) => (
                      <div key={col.dia} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                        <div className="bg-slate-900 text-white px-4 py-3 font-black text-xs uppercase tracking-widest flex items-center justify-between">
                          <span>{col.dia}</span>
                          <span className="text-[10px] bg-white/15 px-2 py-0.5 rounded-full">{col.bloques.length}</span>
                        </div>
                        <div className="p-2.5 space-y-2 flex-1">
                          {col.bloques.length === 0 ? (
                            <p className="text-xs text-slate-400 text-center py-6">Sin sesiones con este filtro</p>
                          ) : (
                            col.bloques.map((b) => {
                              const actObj = actividadesVisibles.find((a) => a.id === b.actId) || { id: b.actId };
                              const theme = getThemeByActivity(actObj);
                              return (
                                <button
                                  key={`${col.dia}-${b.actId}-${b.horario}`}
                                  type="button"
                                  onClick={() => irATarjetaDesdeHorario(b.actId)}
                                  className="w-full text-left p-3 rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-white hover:border-blue-300 hover:shadow-md transition-all group"
                                >
                                  <div className="flex items-center justify-between gap-1 mb-1">
                                    <span className="text-[11px] font-black text-blue-700 font-mono">{b.horario}</span>
                                    {b.duracion && (
                                      <span className="text-[10px] font-bold text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                                        {b.duracion}
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-xs font-extrabold text-slate-800 leading-snug group-hover:text-blue-700">
                                    {limpiarEmojisTexto(b.nombre)}
                                  </div>
                                  <div className="mt-2 flex items-center justify-between gap-1">
                                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${theme.pillBg}`}>
                                      {b.precioResumen}
                                    </span>
                                    {b.requierePrueba && (
                                      <span className="inline-flex items-center gap-1 text-[9px] font-black text-red-600 uppercase">
                                        <IconTarget className="w-3 h-3" /> Prueba
                                      </span>
                                    )}
                                  </div>
                                </button>
                              );
                            })
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* MODO TARJETAS */}
              {vistaActividades === 'tarjetas' && actividadesFiltradas.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {actividadesFiltradas.map((act) => {
                    const theme = getThemeByActivity(act);
                    const duracion = obtenerDuracionActividad(act);
                    const precios = obtenerPreciosInteractivos(act);
                    const tieneDobleTarifa = Boolean(precios.precio1Dia && precios.precio2Dias);
                    const modoTarifa = tarifaCard[act.id] || (frecuenciaSeleccionada === '2dias' ? '2dias' : frecuenciaSeleccionada === '1dia' ? '1dia' : 'resumen');
                    const precioMostrado = modoTarifa === '1dia' && precios.precio1Dia
                      ? precios.precio1Dia
                      : modoTarifa === '2dias' && precios.precio2Dias
                        ? precios.precio2Dias
                        : act.precioResumen;
                    const etiquetaPrecio = modoTarifa === '1dia'
                      ? 'Cuota 1 día / mes'
                      : modoTarifa === '2dias'
                        ? 'Cuota 2 días / mes'
                        : 'Cuota mensual';
                    const abierto = Boolean(horariosAbiertos[act.id]);
                    const nombreLimpio = limpiarEmojisTexto(act.nombre);
                    const descripcionLimpia = String(act.descripcion || '')
                      .split('\n')
                      .map((l) => limpiarEmojisTexto(l))
                      .join('\n')
                      .replace(/\n{3,}/g, '\n\n')
                      .trim();

                    return (
                      <div
                        key={act.id}
                        id={`card-${act.id}`}
                        onClick={() => {
                          if (typeof onSelectActivity === 'function') onSelectActivity(act.id);
                          setView('login');
                        }}
                        className={`bg-white rounded-3xl shadow-md overflow-hidden border flex flex-col hover:shadow-2xl transition-all duration-300 group cursor-pointer transform hover:-translate-y-1 ${
                          highlightedActId === act.id
                            ? 'ring-4 ring-blue-500 border-blue-500 scale-[1.02] shadow-2xl z-10'
                            : 'border-slate-200/80'
                        } ${theme.shadowGlow}`}
                      >
                        <div className={`bg-gradient-to-br ${theme.headerGrad} p-5 relative text-left`}>
                          <div className="flex justify-between items-center gap-2 mb-2.5">
                            <span className="bg-white/20 backdrop-blur-sm text-white text-[10px] px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider border border-white/15">
                              {theme.badgeText}
                            </span>
                            <span className="text-[10px] font-black text-white/90 bg-black/20 px-2.5 py-1 rounded-lg opacity-80 group-hover:opacity-100 transition">
                              ENTRAR →
                            </span>
                          </div>
                          <h3 className="text-white font-black text-lg uppercase tracking-tight leading-tight">
                            {nombreLimpio}
                          </h3>

                          <div className="flex flex-wrap gap-1.5 mt-3.5">
                            <span className="inline-flex items-center gap-1 bg-white/20 backdrop-blur-sm text-white text-[10px] px-2.5 py-1 rounded-lg border border-white/15 font-mono font-bold">
                              <IconCalendar className="w-3 h-3" /> {act.diasResumen}
                            </span>
                            {duracion && (
                              <span className="inline-flex items-center gap-1 bg-white/20 backdrop-blur-sm text-white text-[10px] px-2.5 py-1 rounded-lg border border-white/15 font-bold">
                                <IconClock className="w-3 h-3" /> {duracion}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 bg-white/20 backdrop-blur-sm text-white text-[10px] px-2.5 py-1 rounded-lg font-bold border border-white/15">
                              <IconUsers className="w-3 h-3" /> Máx. {act.alumnosMax}
                            </span>
                            {act.requierePrueba && (
                              <span className="inline-flex items-center gap-1 bg-red-500 text-white text-[10px] px-2.5 py-1 rounded-lg font-black shadow-sm whitespace-nowrap">
                                <IconTarget className="w-3 h-3" /> Requiere Prueba
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="p-5 flex-1 flex flex-col">
                          <p className="text-slate-600 text-sm mb-4 flex-1 whitespace-pre-line leading-relaxed text-left font-medium">
                            {descripcionLimpia}
                          </p>

                          {Array.isArray(act.opciones) && act.opciones.length > 0 && (
                            <div className="mb-4" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => setHorariosAbiertos((prev) => ({ ...prev, [act.id]: !prev[act.id] }))}
                                className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs font-extrabold text-slate-700 transition"
                              >
                                <span className="inline-flex items-center gap-1.5">
                                  <IconClock className="w-3.5 h-3.5 text-slate-500" />
                                  Ver {act.opciones.length} turnos y tarifas exactas
                                </span>
                                <span className={`transition-transform ${abierto ? 'rotate-180' : ''}`}>▾</span>
                              </button>
                              {abierto && (
                                <div className="mt-2 space-y-1.5 bg-slate-50/80 p-2.5 rounded-xl border border-slate-200/70 max-h-48 overflow-y-auto">
                                  {act.opciones.map((op, i) => (
                                    <div key={i} className="flex items-center justify-between gap-2 text-[11px] bg-white px-2.5 py-1.5 rounded-lg border border-slate-100">
                                      <div className="text-left">
                                        <div className="font-bold text-slate-800">{op.dias}</div>
                                        <div className="text-[10px] text-slate-500 font-mono">{op.horario}</div>
                                      </div>
                                      <span className="font-black text-blue-700 shrink-0">{op.precio}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}

                          {act.aviso && (
                            <div className="bg-amber-50 border border-amber-200/80 p-3 rounded-xl text-xs text-amber-900 mb-4 font-semibold flex items-start gap-2 text-left">
                              <IconAlert className="w-4 h-4 text-amber-600 mt-0.5" />
                              <span>{limpiarEmojisTexto(act.aviso)}</span>
                            </div>
                          )}

                          {tieneDobleTarifa && (
                            <div
                              className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl mb-3"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <button
                                type="button"
                                onClick={() => setTarifaCard((prev) => ({ ...prev, [act.id]: '1dia' }))}
                                className={`py-1.5 rounded-lg text-[11px] font-black transition ${
                                  modoTarifa === '1dia' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                                }`}
                              >
                                1 día ({precios.precio1Dia})
                              </button>
                              <button
                                type="button"
                                onClick={() => setTarifaCard((prev) => ({ ...prev, [act.id]: '2dias' }))}
                                className={`py-1.5 rounded-lg text-[11px] font-black transition ${
                                  modoTarifa === '2dias' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                                }`}
                              >
                                2 días ({precios.precio2Dias})
                              </button>
                            </div>
                          )}

                          <div className="border-t border-slate-100 pt-3 mt-auto flex justify-between items-center">
                            <div className="text-left">
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Mínimo grupo</p>
                              <p className="text-xs font-black text-blue-900">{act.minAlumnos} alumnos</p>
                            </div>
                            <div className="flex flex-col items-end">
                              <span className="text-[10px] text-slate-400 font-bold uppercase">{etiquetaPrecio}</span>
                              <p className={`text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r ${theme.priceColor}`}>
                                {precioMostrado}
                              </p>
                            </div>
                          </div>

                          <div className="mt-4 flex gap-2 w-full">
                            <div className={`flex-1 py-2.5 text-[11px] font-black uppercase tracking-wider rounded-xl text-center transition-all border flex items-center justify-center ${theme.btnBg} ${theme.btnHover}`}>
                              {act.requierePrueba ? 'Reservar Prueba / Inscribirme' : 'Inscribirme ahora'}
                            </div>
                            <button
                              type="button"
                              onClick={async (e) => {
                                e.stopPropagation();
                                const urlCompartir = `${window.location.origin}${window.location.pathname}?act=${act.id}`;
                                const textoCompartir = `Actividad de natación "${nombreLimpio}" — Colegio San Buenaventura`;

                                if (navigator.share) {
                                  try {
                                    await navigator.share({
                                      title: nombreLimpio,
                                      text: textoCompartir,
                                      url: urlCompartir
                                    });
                                    showToast('Enlace compartido correctamente.', 'success');
                                  } catch (err) {
                                    if (err.name !== 'AbortError') console.error(err);
                                  }
                                } else {
                                  await copiarTexto(urlCompartir, 'Enlace copiado al portapapeles.');
                                }
                              }}
                              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors flex items-center justify-center"
                              title="Compartir enlace directo"
                              aria-label="Compartir enlace directo"
                            >
                              <IconShare className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* PESTAÑA 2: INFORMACIÓN INTERACTIVA */}
          {tab === 'info' && (
            <div className="space-y-8 animate-fade-in">
              <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm max-w-4xl mx-auto">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mb-4 text-center">
                  Acceso Rápido
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {[
                    { href: '#material', Icon: IconBackpack, label: 'Mochila' },
                    { href: '#recogida', Icon: IconUsers, label: 'Recogida' },
                    { href: '#mapa', Icon: IconMap, label: 'Mapa' },
                    { href: '#normativa', Icon: IconCalendar, label: 'Normas' },
                    { href: '#faq', Icon: IconHelp, label: 'Dudas' },
                    { href: '#contacto', Icon: IconPhone, label: 'Contacto' }
                  ].map(({ href, Icon, label }) => (
                    <a
                      key={href}
                      href={href}
                      className="flex flex-col items-center justify-center gap-2 p-3 bg-slate-50 hover:bg-blue-50 rounded-2xl border border-slate-100 hover:border-blue-200 text-slate-700 hover:text-blue-700 transition-all"
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-black text-[10px] uppercase tracking-wider">{label}</span>
                    </a>
                  ))}
                </div>
              </div>

              {/* CHECKLIST INTERACTIVO DE MOCHILA */}
              <div id="material" className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden scroll-mt-24">
                <div className="bg-gradient-to-r from-blue-700 to-cyan-600 p-5 text-white flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                      <IconBackpack className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-black uppercase tracking-wider text-sm">Prepara la Mochila (Checklist)</h3>
                      <p className="text-blue-100 text-xs">Marca cada prenda antes de salir de casa</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-white/20 text-xs font-black">
                      {mochilaChecked.length}/{MOCHILA_ITEMS.length} {progresoMochila === 100 ? '· Completo' : ''}
                    </span>
                    {mochilaChecked.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setMochilaChecked([])}
                        className="px-2.5 py-1 rounded-full bg-black/20 hover:bg-black/30 text-[11px] font-bold"
                      >
                        Reiniciar
                      </button>
                    )}
                  </div>
                </div>

                <div className="h-1.5 bg-slate-100">
                  <div
                    className={`h-full transition-all duration-500 ${progresoMochila === 100 ? 'bg-emerald-500' : 'bg-blue-500'}`}
                    style={{ width: `${progresoMochila}%` }}
                  />
                </div>

                <div className="p-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
                  {MOCHILA_ITEMS.map(({ id, Icon, label, desc }) => {
                    const checked = mochilaChecked.includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => toggleMochilaItem(id)}
                        className={`group p-4 rounded-2xl border-2 transition-all duration-200 flex flex-col items-center relative ${
                          checked
                            ? 'border-emerald-400 bg-emerald-50/70 shadow-sm'
                            : 'border-slate-100 bg-slate-50/50 hover:bg-blue-50/50 hover:border-blue-200'
                        }`}
                      >
                        <span className={`absolute top-2.5 right-2.5 w-5 h-5 rounded-full flex items-center justify-center ${
                          checked ? 'bg-emerald-500 text-white' : 'bg-white border border-slate-300 text-transparent'
                        }`}>
                          <IconCheck className="w-3 h-3" />
                        </span>
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform mb-2.5 ${
                          checked ? 'bg-emerald-600 text-white' : 'bg-white text-blue-700 border border-slate-100'
                        }`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <span className={`font-black text-xs uppercase tracking-wide ${checked ? 'text-emerald-900 line-through' : 'text-slate-800'}`}>
                          {label}
                        </span>
                        <span className="text-[10px] text-slate-500 font-bold uppercase mt-0.5">{desc}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="bg-slate-50 px-6 py-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500 font-semibold">Recuerda marcar todo con el nombre y ducharse antes de entrar al agua.</span>
                  {progresoMochila === 100 && (
                    <span className="font-black text-emerald-700 inline-flex items-center gap-1">
                      <IconCheckCircle className="w-4 h-4" /> Mochila completa
                    </span>
                  )}
                </div>
              </div>

              {/* RECOGIDA INTERACTIVA POR ETAPA */}
              <div id="recogida" className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden scroll-mt-24">
                <div className="p-5 md:p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">Paso a paso</span>
                    <h3 className="text-lg font-black text-slate-900">¿Cómo funciona la recogida y entrega?</h3>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {RECOGIDA_ETAPAS.map((et) => (
                      <button
                        key={et.id}
                        type="button"
                        onClick={() => setEtapaRecogida(et.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-black transition ${
                          etapaRecogida === et.id
                            ? 'bg-slate-900 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {et.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r ${etapaRecogidaActual.color} text-white text-xs font-black shadow-sm`}>
                    <span>{etapaRecogidaActual.label}</span>
                    <span>•</span>
                    <span>{etapaRecogidaActual.badge}</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {etapaRecogidaActual.pasos.map((paso, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-1.5">
                        <h4 className="font-black text-sm text-slate-900">{paso.titulo}</h4>
                        <p className="text-xs text-slate-600 leading-relaxed">{paso.texto}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* MAPA DE ACCESOS CON ZOOM */}
              <div id="mapa" className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200/80 scroll-mt-24 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                      <IconMap className="w-5 h-5 text-blue-600" /> Mapa de Accesos
                    </h3>
                    <p className="text-xs text-slate-500">Toca el plano para ampliarlo a pantalla completa.</p>
                  </div>
                  <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                      <span className="w-2 h-2 rounded-full bg-blue-600" /> Portón Azul: hasta 18:30
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                      <span className="w-2 h-2 rounded-full bg-slate-600" /> Puerta Parking: desde 18:30
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setMapaZoomOpen(true)}
                  className="w-full bg-slate-100 rounded-2xl overflow-hidden border border-slate-200 relative flex justify-center p-4 group cursor-zoom-in"
                >
                  <img
                    src={MAPA_IMAGEN_URL}
                    loading="lazy"
                    className="max-h-[460px] object-contain rounded-xl shadow-sm group-hover:scale-[1.02] transition-transform duration-300"
                    alt="Mapa de accesos a la piscina"
                  />
                  <span className="absolute bottom-4 right-4 px-3.5 py-2 rounded-xl bg-slate-900/85 text-white text-xs font-black backdrop-blur-sm shadow-lg inline-flex items-center gap-1.5">
                    <IconZoomIn className="w-4 h-4" /> Ampliar mapa
                  </span>
                </button>
              </div>

              {/* GESTIÓN DE ALTAS Y BAJAS */}
              <div id="normativa" className="bg-white rounded-3xl shadow-sm border border-amber-200/70 overflow-hidden scroll-mt-24">
                <div className="bg-gradient-to-r from-amber-600 to-orange-500 p-5 text-white">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                      <IconCalendar className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-black uppercase tracking-wider text-sm">Calendario Administrativo</h3>
                      <p className="text-amber-100 text-[11px] font-medium">NORMAS DE INSCRIPCIÓN Y CANCELACIÓN</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 md:p-8 space-y-8">
                  <div className="relative pl-7 border-l-2 border-amber-300">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 bg-amber-500 rounded-full border-4 border-white shadow-sm" />
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="max-w-xl">
                        <h4 className="font-black text-amber-900 text-lg uppercase tracking-tight">Solicitud de Bajas</h4>
                        <p className="text-amber-900/80 text-sm mt-1.5 leading-relaxed font-medium">
                          La fecha límite para procesar cualquier baja es el{' '}
                          <span className="bg-amber-200 text-amber-950 px-1.5 py-0.5 rounded font-black">Día 25</span> de cada mes.
                        </p>
                      </div>
                      <div className="bg-amber-100/70 px-5 py-3 rounded-2xl border border-amber-200 flex flex-col items-center min-w-[140px]">
                        <span className="text-[10px] font-black text-amber-700 uppercase">Corte mensual</span>
                        <span className="text-2xl font-black text-amber-950 leading-none mt-1">Día 25</span>
                      </div>
                    </div>
                    <p className="mt-4 text-xs text-amber-800 font-bold bg-amber-50 p-3 rounded-xl border border-amber-100 flex items-center gap-2">
                      <IconAlert className="w-4 h-4 text-amber-600" />
                      <span>Comunicaciones posteriores al día 25 implican el cobro de la siguiente mensualidad completa.</span>
                    </p>
                  </div>

                  <div className="relative pl-7 border-l-2 border-blue-500">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 bg-blue-600 rounded-full border-4 border-white shadow-sm" />
                    <h4 className="font-black text-slate-900 text-lg uppercase tracking-tight">Altas y Mensualidades</h4>
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-5 bg-blue-50/60 rounded-2xl border border-blue-100">
                        <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Política de Pago</span>
                        <p className="text-slate-800 text-sm font-bold mt-2 leading-relaxed">
                          Las incorporaciones con el mes ya iniciado requieren el abono de la{' '}
                          <span className="text-blue-700 underline decoration-2 underline-offset-4">mensualidad completa</span>.
                        </p>
                      </div>
                      <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200/70">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Aviso de Prorrateos</span>
                        <p className="text-slate-800 text-sm font-bold mt-2 leading-relaxed">
                          No se realizan descuentos ni devoluciones por días sueltos o falta de asistencia.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* PREGUNTAS FRECUENTES CON BUSCADOR */}
              <div id="faq" className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden scroll-mt-24">
                <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                      <IconHelp className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-black uppercase tracking-wider text-sm">Preguntas Frecuentes</h3>
                      <p className="text-slate-300 text-xs">Busca cualquier duda en un segundo</p>
                    </div>
                  </div>
                  <span className="text-xs font-black bg-white/15 px-3 py-1 rounded-full self-start sm:self-auto">
                    {faqsFiltradas.length} resultados
                  </span>
                </div>

                <div className="p-6 space-y-5">
                  <div className="flex flex-col md:flex-row gap-3">
                    <div className="relative flex-1">
                      <IconSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={faqQuery}
                        onChange={(e) => setFaqQuery(e.target.value)}
                        placeholder="Escribe una palabra clave (ej. baja, vestuario, temperatura, recibo)..."
                        className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm font-medium focus:border-blue-500 focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: 'todas', label: 'Todas' },
                        { id: 'accesos', label: 'Accesos' },
                        { id: 'pagos', label: 'Pagos' },
                        { id: 'clases', label: 'Clases' }
                      ].map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setFaqCat(c.id)}
                          className={`px-3 py-2 rounded-xl text-xs font-black transition ${
                            faqCat === c.id ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {faqsFiltradas.length === 0 ? (
                    <div className="text-center py-8 text-sm text-slate-500">
                      No encontramos preguntas con «{faqQuery}». Prueba con otra palabra o escríbenos abajo.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {faqsFiltradas.map((item, idx) => (
                        <details key={idx} className="group border border-slate-200/80 rounded-2xl overflow-hidden">
                          <summary className="flex justify-between items-center gap-3 p-4 bg-slate-50/70 cursor-pointer list-none hover:bg-white transition">
                            <div className="text-left">
                              <span className={`block text-[10px] font-black uppercase tracking-wider mb-0.5 ${item.color}`}>
                                {item.catLabel}
                              </span>
                              <span className="text-sm font-bold text-slate-800 leading-snug">{item.q}</span>
                            </div>
                            <span className="text-blue-600 transition-transform group-open:rotate-180 shrink-0">▾</span>
                          </summary>
                          <div className="p-4 bg-white text-sm text-slate-600 leading-relaxed border-t border-slate-100 text-left">
                            {item.a}
                          </div>
                        </details>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* CONTACTO Y UBICACIÓN */}
              <div id="contacto" className="grid md:grid-cols-2 gap-6 pt-2 scroll-mt-24">
                <div className="bg-white border-l-4 border-blue-600 rounded-3xl p-6 shadow-sm border border-slate-200/70">
                  <h3 className="text-lg font-black text-blue-950 mb-5 flex items-center gap-2 uppercase tracking-tight">
                    <IconPhone className="w-5 h-5 text-blue-600" /> Contacto y Redes
                  </h3>

                  <div className="space-y-5">
                    <div className="flex items-center gap-4">
                      <div className="bg-blue-100 text-blue-700 w-12 h-12 flex items-center justify-center rounded-2xl shrink-0">
                        <IconPhone className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Secretaría General</p>
                        <a href="tel:915267161" className="text-2xl font-black text-blue-700 hover:text-blue-900 transition">
                          915 26 71 61
                        </a>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <a
                        href="https://www.sanbuenaventura.org/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-200/80 hover:bg-blue-50 transition group"
                      >
                        <IconGlobe className="w-4 h-4 text-blue-700" />
                        <span className="text-[11px] font-black text-slate-700 uppercase">Web Colegio</span>
                      </a>

                      <a
                        href="https://www.instagram.com/cs_buenaventura"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-200/80 hover:bg-pink-50 transition group"
                        onClick={() => {
                          const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
                          if (isMobile) {
                            window.location.href = 'instagram://user?username=cs_buenaventura';
                          }
                        }}
                      >
                        <svg viewBox="0 0 24 24" className="w-4 h-4 group-hover:scale-110 transition-transform">
                          <defs>
                            <radialGradient id="insta_final_api" r="150%" cx="30%" cy="107%">
                              <stop offset="0%" stopColor="#fdf497" />
                              <stop offset="45%" stopColor="#fd5949" />
                              <stop offset="60%" stopColor="#d6249f" />
                              <stop offset="90%" stopColor="#285AEB" />
                            </radialGradient>
                          </defs>
                          <path
                            fill="url(#insta_final_api)"
                            d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"
                          />
                        </svg>
                        <span className="text-[11px] font-black text-slate-700 uppercase">Instagram</span>
                      </a>
                    </div>

                    <div className="border-t border-slate-100 pt-4 space-y-2.5">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest inline-flex items-center gap-1.5">
                        <IconMail className="w-3.5 h-3.5" /> Correos Electrónicos
                      </p>
                      {[
                        'extraescolarespiscina@sanbuenaventura.org',
                        'extraescolares@sanbuenaventura.org'
                      ].map((email) => (
                        <div key={email} className="flex items-center justify-between gap-2 bg-slate-50 px-3 py-2 rounded-xl border border-slate-100">
                          <a href={`mailto:${email}`} className="text-xs font-bold text-slate-700 hover:text-blue-600 truncate">
                            {email}
                          </a>
                          <button
                            type="button"
                            onClick={() => copiarTexto(email, `Correo copiado: ${email}`)}
                            className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[10px] font-black text-slate-600 hover:bg-blue-50 hover:text-blue-700 shrink-0"
                          >
                            Copiar
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-white border-l-4 border-emerald-600 rounded-3xl p-6 shadow-sm border border-slate-200/70 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-black text-emerald-950 mb-5 flex items-center gap-2 uppercase tracking-tight">
                      <IconMapPin className="w-5 h-5 text-emerald-600" /> Ubicación
                    </h3>
                    <div className="flex items-start gap-4 mb-6">
                      <div className="bg-emerald-100 text-emerald-700 w-12 h-12 flex items-center justify-center rounded-2xl shrink-0">
                        <IconBuilding className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-black text-slate-900 uppercase text-sm">Colegio San Buenaventura</p>
                        <p className="text-sm font-medium text-slate-600 mt-1 leading-relaxed">
                          C. de El Greco, 16,<br />
                          Latina, 28011 Madrid
                        </p>
                      </div>
                    </div>
                  </div>

                  <a
                    href="https://www.google.com/maps/dir/?api=1&destination=Colegio+San+Buenaventura+Madrid"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full bg-slate-900 text-white font-black py-3.5 rounded-2xl hover:bg-emerald-700 transition shadow-lg uppercase tracking-wider text-xs"
                  >
                    <IconMapPin className="w-4 h-4" /> Cómo llegar en Google Maps →
                  </a>
                </div>
              </div>
            </div>
          )}

          {/* PESTAÑA 3: INSTALACIONES */}
          {tab === 'instalaciones' && (
            <div className="flex flex-col animate-fade-in w-full space-y-10">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">
                      Confort y calidad del agua
                    </span>
                    <h2 className="text-xl font-black text-slate-900">Estado de la Piscina Climatizada</h2>
                  </div>
                  <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-white rounded-2xl border border-blue-100 shadow-sm text-xs">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                    </span>
                    <span className="font-bold text-slate-600">
                      Control automático · <strong className="text-blue-700">{poolTelemetry.hora}</strong>
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {poolTelemetry.stats.map(({ label, val, status, Icon, color, iconBg, barColor, pct }, idx) => (
                    <div
                      key={idx}
                      className="relative overflow-hidden bg-white p-5 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all flex flex-col items-center text-center"
                    >
                      <div className={`w-11 h-11 rounded-2xl ${iconBg} flex items-center justify-center mb-3`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.18em] mb-1.5">{label}</p>
                      <p className={`text-2xl sm:text-3xl font-black ${color} leading-none mb-3`}>{val}</p>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mb-2.5">
                        <div className={`h-full rounded-full bg-gradient-to-r ${barColor}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider bg-slate-50 px-2.5 py-1 rounded-full border border-slate-100">
                        {status}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
                  {[
                    { Icon: IconWaves, titulo: 'Vaso deportivo', desc: 'Climatizado todo el curso' },
                    { Icon: IconDroplets, titulo: 'Vestuarios completos', desc: 'Femenino, masculino y duchas' },
                    { Icon: IconWind, titulo: 'Deshumidificación', desc: 'Ambiente confortable en playa' },
                    { Icon: IconShield, titulo: 'Entorno seguro', desc: 'Control de accesos del centro' }
                  ].map(({ Icon, titulo, desc }) => (
                    <div key={titulo} className="bg-white/80 rounded-2xl border border-slate-200/70 px-4 py-3 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-black text-slate-800">{titulo}</div>
                        <div className="text-[11px] text-slate-500">{desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* GALERÍA EDITORIAL CON FILTROS + LIGHTBOX */}
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-[0.25em] text-blue-600">
                      Recorrido fotográfico
                    </span>
                    <h3 className="text-xl font-black text-slate-900">Explora las instalaciones</h3>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { id: 'todas', label: `Todas (${GALERIA.length})` },
                      { id: 'vaso', label: 'Vaso' },
                      { id: 'vestuarios', label: 'Vestuarios y Duchas' },
                      { id: 'accesos', label: 'Accesos' }
                    ].map((z) => (
                      <button
                        key={z.id}
                        type="button"
                        onClick={() => setFiltroZonaGaleria(z.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-black transition ${
                          filtroZonaGaleria === z.id
                            ? 'bg-slate-900 text-white shadow-sm'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {z.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {galeriaFiltrada.map((foto, idx) => {
                    const destacada = filtroZonaGaleria === 'todas' && idx === 0;
                    return (
                      <button
                        key={foto.originalIdx}
                        type="button"
                        onClick={() => setLightboxIdx(foto.originalIdx)}
                        className={`group text-left flex flex-col bg-white rounded-3xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl transition-all ${
                          destacada ? 'md:col-span-2 lg:col-span-2' : ''
                        }`}
                      >
                        <div className={`relative overflow-hidden bg-slate-100 w-full ${destacada ? 'aspect-[16/9]' : 'aspect-[4/3]'}`}>
                          <img
                            src={foto.url}
                            loading="lazy"
                            onError={(e) => {
                              if (foto.fallback && e.currentTarget.src !== foto.fallback) {
                                e.currentTarget.src = foto.fallback;
                              }
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                            alt={foto.nombre}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-end p-4">
                            <span className="px-3 py-1.5 rounded-xl bg-white/90 text-slate-900 text-xs font-black shadow inline-flex items-center gap-1.5">
                              <IconZoomIn className="w-3.5 h-3.5" /> Ver en grande
                            </span>
                          </div>
                        </div>
                        <div className="p-4 flex items-center justify-between gap-2">
                          <div>
                            <h4 className="font-black text-slate-900 text-sm uppercase tracking-wide">{foto.nombre}</h4>
                            <p className="text-[11px] text-blue-600 font-bold uppercase mt-0.5">{foto.zona}</p>
                          </div>
                          <span className="text-slate-400 group-hover:text-blue-600 font-black text-sm">↗</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* PESTAÑA 4: TUTORIAL GUIADO */}
          {tab === 'tutorial' && (
            <div className="max-w-4xl mx-auto animate-fade-in space-y-8">
              <div className="text-center space-y-2">
                <span className="inline-block px-3.5 py-1 rounded-full bg-blue-100 text-blue-800 text-[11px] font-black uppercase tracking-widest">
                  Guía para familias
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                  Cómo inscribirse en menos de 2 minutos
                </h2>
                <p className="text-sm text-slate-500 max-w-xl mx-auto">
                  Mira el vídeo explicativo o sigue los 4 pasos de abajo para completar tu alta sin complicaciones.
                </p>
              </div>

              <div className="bg-slate-950 p-3 sm:p-4 rounded-3xl shadow-2xl border border-slate-800 overflow-hidden">
                <video
                  ref={videoRef}
                  src="https://firebasestorage.googleapis.com/v0/b/piscina-sanbuenaventura.firebasestorage.app/o/Inscripci%C3%B3n%20piscina.mp4?alt=media&token=5e916f7d-52b0-4a1c-90cb-a969bd7836fd"
                  controls
                  preload="metadata"
                  className="w-full rounded-2xl shadow-inner bg-black"
                  poster={IMG_PRINCIPAL}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { num: '01', Icon: IconUser, titulo: 'Crea tu cuenta', desc: 'Regístrate en el Área Privada con tu correo electrónico y datos de contacto.' },
                  { num: '02', Icon: IconUsers, titulo: 'Añade a tu hijo/a', desc: 'Indica curso escolar, fecha de nacimiento y autorizaciones básicas.' },
                  { num: '03', Icon: IconWaves, titulo: 'Elige turno o prueba', desc: 'Verás automáticamente los grupos compatibles y plazas disponibles.' },
                  { num: '04', Icon: IconCheckCircle, titulo: 'Confirmación', desc: 'Recibirás el justificante por email y podrás gestionar todo desde tu panel.' }
                ].map(({ num, Icon, titulo, desc }) => (
                  <div key={num} className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-black text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full">{num}</span>
                    </div>
                    <h3 className="font-black text-slate-900 text-sm mt-1">{titulo}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{desc}</p>
                  </div>
                ))}
              </div>

              <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xl">
                <div className="text-center sm:text-left">
                  <h3 className="text-lg sm:text-xl font-black">¿Todo claro? Comienza tu inscripción</h3>
                  <p className="text-xs sm:text-sm text-blue-100 mt-1">
                    Si te queda alguna duda, también puedes consultar la pestaña de Información o llamarnos.
                  </p>
                </div>
                <div className="flex flex-wrap justify-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof onSelectActivity === 'function') onSelectActivity('');
                      setView('login');
                    }}
                    className="px-6 py-3 rounded-2xl bg-white text-blue-900 font-black text-xs sm:text-sm hover:bg-sky-50 transition shadow-lg"
                  >
                    Empezar inscripción →
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('info')}
                    className="px-4 py-3 rounded-2xl bg-white/15 border border-white/25 text-white font-bold text-xs sm:text-sm hover:bg-white/25 transition"
                  >
                    Ver contacto
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* LIGHTBOX GALERÍA */}
      {lightboxIdx !== null && GALERIA[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[90] bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxIdx(null)}
        >
          <div className="max-w-5xl w-full space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between text-white">
              <div>
                <h4 className="font-black text-base sm:text-lg">{GALERIA[lightboxIdx].nombre}</h4>
                <p className="text-xs text-sky-300 font-bold uppercase">
                  {GALERIA[lightboxIdx].zona} · {lightboxIdx + 1} / {GALERIA.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-black"
              >
                Cerrar
              </button>
            </div>

            <div className="relative bg-black rounded-2xl overflow-hidden flex items-center justify-center max-h-[75vh]">
              <img
                src={GALERIA[lightboxIdx].url}
                onError={(e) => {
                  if (GALERIA[lightboxIdx].fallback && e.currentTarget.src !== GALERIA[lightboxIdx].fallback) {
                    e.currentTarget.src = GALERIA[lightboxIdx].fallback;
                  }
                }}
                alt={GALERIA[lightboxIdx].nombre}
                className="max-h-[75vh] w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx - 1 + GALERIA.length) % GALERIA.length)}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 text-white text-lg font-black"
                aria-label="Foto anterior"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % GALERIA.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/80 text-white text-lg font-black"
                aria-label="Foto siguiente"
              >
                ›
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL ZOOM MAPA DE ACCESOS */}
      {mapaZoomOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[90] bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-4"
          onClick={() => setMapaZoomOpen(false)}
        >
          <div className="max-w-5xl w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between text-white">
              <h4 className="font-black text-base inline-flex items-center gap-2">
                <IconMap className="w-5 h-5 text-sky-300" /> Mapa de Accesos · Piscina CSB
              </h4>
              <button
                type="button"
                onClick={() => setMapaZoomOpen(false)}
                className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-black"
              >
                Cerrar
              </button>
            </div>
            <div className="bg-white rounded-2xl p-3 max-h-[82vh] overflow-auto flex justify-center">
              <img src={MAPA_IMAGEN_URL} alt="Mapa ampliado de accesos" className="max-w-full h-auto rounded-xl" />
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="bg-slate-950 text-white py-8 mt-12 w-full border-t border-white/10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={IMG_ESCUDO_COLOR}
              className="h-12 w-auto brightness-0 invert opacity-90 transition-opacity hover:opacity-100"
              alt="CSB"
            />
            <div className="h-8 w-[1px] bg-slate-700 hidden md:block" />
          </div>

          <div className="text-center md:text-left flex-1 md:ml-6">
            <p className="text-sm font-medium text-slate-400 tracking-[0.08em]">
              © {new Date().getFullYear()} <span className="text-white font-black uppercase ml-1">Colegio San Buenaventura</span> — Natación
            </p>
            <p className="text-xs text-slate-500 mt-1">Calle de El Greco, 16, 28011 Madrid</p>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Madrid</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
