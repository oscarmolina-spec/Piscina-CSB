import { contarDiasOpcion, extraerPreciosPorDias } from './catalogoOverrides.js';

const DIAS_ORDEN = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes'];
const DIAS_CLAVE = [
  { key: 'lunes', label: 'Lunes' },
  { key: 'martes', label: 'Martes' },
  { key: 'miercoles', label: 'Miércoles' },
  { key: 'jueves', label: 'Jueves' },
  { key: 'viernes', label: 'Viernes' }
];

const normalizar = (texto = '') => String(texto || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase();

export function calcularMinutosHorario(horario = '') {
  const match = String(horario || '').match(/(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const inicio = Number(match[1]) * 60 + Number(match[2]);
  const fin = Number(match[3]) * 60 + Number(match[4]);
  const diff = fin - inicio;
  return diff > 0 && diff <= 240 ? diff : null;
}

export function obtenerDuracionActividad(act = {}) {
  const minutos = new Set();
  for (const op of Array.isArray(act.opciones) ? act.opciones : []) {
    const mins = calcularMinutosHorario(op?.horario);
    if (mins) minutos.add(mins);
  }
  const ordenados = Array.from(minutos).sort((a, b) => a - b);
  if (ordenados.length === 0) return '';
  if (ordenados.length === 1) return `${ordenados[0]} min`;
  return `${ordenados[0]}–${ordenados[ordenados.length - 1]} min`;
}

export function obtenerPreciosInteractivos(act = {}) {
  return extraerPreciosPorDias(act?.opciones || []);
}

export function soportaFrecuencia(act = {}, frecuencia = 'todas') {
  if (!frecuencia || frecuencia === 'todas') return true;
  const opciones = Array.isArray(act.opciones) ? act.opciones : [];
  if (frecuencia === '1dia') {
    return opciones.some((op) => contarDiasOpcion(op?.dias) === 1);
  }
  if (frecuencia === '2dias') {
    return opciones.some((op) => contarDiasOpcion(op?.dias) >= 2);
  }
  return true;
}

export function extraerHoraInicioMinutos(horario = '') {
  const match = String(horario || '').match(/(\d{1,2}):(\d{2})/);
  if (!match) return 9999;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function construirParrillaSemanal(actividades = []) {
  const mapaPorDia = Object.fromEntries(DIAS_ORDEN.map((dia) => [dia, []]));
  const vistos = new Set();

  for (const act of Array.isArray(actividades) ? actividades : []) {
    if (act?.visible === false) continue;
    for (const op of Array.isArray(act.opciones) ? act.opciones : []) {
      const diasNorm = normalizar(op?.dias || '');
      const horario = String(op?.horario || '').trim();
      if (!horario) continue;

      for (const { key, label } of DIAS_CLAVE) {
        if (!diasNorm.includes(key)) continue;
        const dedupKey = `${label}__${act.id}__${horario}`;
        if (vistos.has(dedupKey)) continue;
        vistos.add(dedupKey);

        mapaPorDia[label].push({
          actId: act.id,
          nombre: act.nombre,
          horario,
          duracion: calcularMinutosHorario(horario) ? `${calcularMinutosHorario(horario)} min` : '',
          precioResumen: act.precioResumen,
          requierePrueba: Boolean(act.requierePrueba),
          startMins: extraerHoraInicioMinutos(horario)
        });
      }
    }
  }

  for (const dia of DIAS_ORDEN) {
    mapaPorDia[dia].sort((a, b) => a.startMins - b.startMins || a.nombre.localeCompare(b.nombre, 'es'));
  }

  return DIAS_ORDEN.map((dia) => ({
    dia,
    bloques: mapaPorDia[dia]
  }));
}
