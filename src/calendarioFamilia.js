import { escaparHtml } from './seguridad.js';
import { normalizarFechaFirestore } from './rentabilidad.js';

const MAPA_DIAS_ICS = [
  { key: 'lunes', byday: 'MO', jsDay: 1 },
  { key: 'martes', byday: 'TU', jsDay: 2 },
  { key: 'miercoles', byday: 'WE', jsDay: 3 },
  { key: 'jueves', byday: 'TH', jsDay: 4 },
  { key: 'viernes', byday: 'FR', jsDay: 5 }
];

const UBICACION_COLEGIO = 'Piscina Colegio San Buenaventura, C. de El Greco 16, 28011 Madrid';

const VTIMEZONE_MADRID = [
  'BEGIN:VTIMEZONE',
  'TZID:Europe/Madrid',
  'BEGIN:DAYLIGHT',
  'TZOFFSETFROM:+0100',
  'TZOFFSETTO:+0200',
  'TZNAME:CEST',
  'DTSTART:19700329T020000',
  'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU',
  'END:DAYLIGHT',
  'BEGIN:STANDARD',
  'TZOFFSETFROM:+0200',
  'TZOFFSETTO:+0100',
  'TZNAME:CET',
  'DTSTART:19701025T030000',
  'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU',
  'END:STANDARD',
  'END:VTIMEZONE'
];

const normalizar = (v = '') => String(v || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase();

const pad2 = (n) => String(n).padStart(2, '0');

const escaparIcs = (texto = '') => String(texto || '')
  .replace(/\\/g, '\\\\')
  .replace(/;/g, '\\;')
  .replace(/,/g, '\\,')
  .replace(/\r?\n/g, '\\n');

function formatearFechaLocalIcs(date) {
  return (
    `${date.getFullYear()}${pad2(date.getMonth() + 1)}${pad2(date.getDate())}` +
    `T${pad2(date.getHours())}${pad2(date.getMinutes())}00`
  );
}

function formatearFechaUtcIcs(date) {
  return (
    `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}` +
    `T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`
  );
}

export function parsearFechaLocalCalendario(valor) {
  if (!valor) return null;
  if (typeof valor === 'string') {
    const m = valor.trim().match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T)/);
    if (m) {
      const y = Number(m[1]);
      const mo = Number(m[2]);
      const d = Number(m[3]);
      if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
        return new Date(y, mo - 1, d);
      }
    }
  }
  const fecha = normalizarFechaFirestore(valor);
  if (!fecha) return null;
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
}

export function extraerDiasIcs(textoDias = '') {
  const norm = normalizar(textoDias);
  return MAPA_DIAS_ICS.filter((d) => norm.includes(d.key));
}

export function parsearHorarioIcs(horario = '') {
  const m = String(horario || '').match(/(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/);
  if (!m) return null;
  return {
    startH: Number(m[1]),
    startM: Number(m[2]),
    endH: Number(m[3]),
    endM: Number(m[4])
  };
}

export function construirEventoClaseIcs(hijo = {}, fechaReferencia = new Date()) {
  if (hijo.estado && hijo.estado !== 'inscrito') return null;
  const dias = extraerDiasIcs(hijo.dias || hijo.opcionDias || '');
  const horario = parsearHorarioIcs(hijo.horario || '');
  if (dias.length === 0 || !horario) return null;

  const base = new Date(fechaReferencia.getFullYear(), fechaReferencia.getMonth(), fechaReferencia.getDate());
  const fechaAlta = parsearFechaLocalCalendario(hijo.fechaAlta);
  const inicioBase = fechaAlta && fechaAlta > base ? fechaAlta : base;

  let primeraFecha = null;
  for (let offset = 0; offset < 7; offset++) {
    const candidata = new Date(inicioBase);
    candidata.setDate(inicioBase.getDate() + offset);
    if (dias.some((d) => d.jsDay === candidata.getDay())) {
      primeraFecha = candidata;
      break;
    }
  }
  if (!primeraFecha) return null;

  const dtStart = new Date(primeraFecha.getFullYear(), primeraFecha.getMonth(), primeraFecha.getDate(), horario.startH, horario.startM, 0);
  const dtEnd = new Date(primeraFecha.getFullYear(), primeraFecha.getMonth(), primeraFecha.getDate(), horario.endH, horario.endM, 0);
  const byDay = dias.map((d) => d.byday).join(',');
  const serieKey = normalizar(`${hijo.actividadId || hijo.actividad || 'natacion'}-${byDay}-${hijo.horario || ''}`).replace(/[^a-z0-9]+/g, '-');
  const uid = `clase-${hijo.id || 'alumno'}-${serieKey}@piscina-csb.local`;
  const summary = `🏊 ${hijo.actividad || 'Natación CSB'} (${hijo.nombre || 'Alumno'})`;
  const description = `Actividad: ${hijo.actividad || ''}\nAlumno: ${hijo.nombre || ''}\nDías: ${hijo.dias || ''}\nHorario: ${hijo.horario || ''}\nRecuerda traer bañador, gorro, gafas, chanclas y toalla.`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Piscina CSB//Calendario Familias//ES',
    'CALSCALE:GREGORIAN',
    ...VTIMEZONE_MADRID,
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatearFechaUtcIcs(fechaReferencia)}`,
    `DTSTART;TZID=Europe/Madrid:${formatearFechaLocalIcs(dtStart)}`,
    `DTEND;TZID=Europe/Madrid:${formatearFechaLocalIcs(dtEnd)}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${byDay}`,
    `SUMMARY:${escaparIcs(summary)}`,
    `DESCRIPTION:${escaparIcs(description)}`,
    `LOCATION:${escaparIcs(UBICACION_COLEGIO)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT30M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Clase de natación en 30 minutos',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

export function construirEventoPruebaNivelIcs(hijo = {}, fechaReferencia = new Date()) {
  let fechaStr = String(hijo.citaFecha || '').trim();
  let horaStr = String(hijo.citaHora || '').trim();

  if ((!fechaStr || !horaStr) && typeof hijo.citaId === 'string') {
    const mId = hijo.citaId.match(/^(\d{4}-\d{2}-\d{2})__(\d{2})-(\d{2})$/);
    if (mId) {
      fechaStr = fechaStr || mId[1];
      horaStr = horaStr || `${mId[2]}:${mId[3]}`;
    }
  }

  const mFecha = fechaStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const mHora = horaStr.match(/^(\d{1,2}):(\d{2})$/);
  if (!mFecha || !mHora) return null;

  const dtStart = new Date(Number(mFecha[1]), Number(mFecha[2]) - 1, Number(mFecha[3]), Number(mHora[1]), Number(mHora[2]), 0);
  const dtEnd = new Date(dtStart.getTime() + 15 * 60 * 1000);
  const uid = `prueba-${hijo.id || 'alumno'}-${dtStart.getTime()}@piscina-csb.local`;
  const summary = `🎯 Prueba de Nivel Natación CSB (${hijo.nombre || 'Alumno'})`;
  const description = `Prueba de nivel para ${hijo.nombre || ''}.\nActividad preseleccionada: ${hijo.actividad || 'Natación CSB'}.\nTraer bañador, gorro, gafas, chanclas y toalla.`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Piscina CSB//Calendario Familias//ES',
    'CALSCALE:GREGORIAN',
    ...VTIMEZONE_MADRID,
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${formatearFechaUtcIcs(fechaReferencia)}`,
    `DTSTART;TZID=Europe/Madrid:${formatearFechaLocalIcs(dtStart)}`,
    `DTEND;TZID=Europe/Madrid:${formatearFechaLocalIcs(dtEnd)}`,
    `SUMMARY:${escaparIcs(summary)}`,
    `DESCRIPTION:${escaparIcs(description)}`,
    `LOCATION:${escaparIcs(UBICACION_COLEGIO)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT60M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Prueba de nivel de natación en 1 hora',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

export function descargarArchivoIcs(contenidoIcs, nombreArchivo = 'piscina-csb.ics') {
  if (!contenidoIcs || typeof window === 'undefined') return false;
  const blob = new Blob([contenidoIcs], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = nombreArchivo;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export function formatearFechaSegura(valor) {
  const fecha = parsearFechaLocalCalendario(valor);
  if (!fecha) return '';
  return `${pad2(fecha.getDate())}/${pad2(fecha.getMonth() + 1)}/${fecha.getFullYear()}`;
}

export function construirHtmlJustificante(hijo = {}, userEmail = '') {
  const fechaEmision = formatearFechaSegura(new Date());
  const fechaAlta = formatearFechaSegura(hijo.fechaAlta) || 'Pendiente de confirmación';
  const estadoLabel = hijo.estado === 'inscrito'
    ? 'PLAZA CONFIRMADA'
    : hijo.estado === 'baja_pendiente'
      ? 'BAJA SOLICITADA (VIGENTE HASTA FIN DE MES)'
      : hijo.estado === 'prueba_reservada'
        ? 'PRUEBA DE NIVEL RESERVADA'
        : 'EN LISTA DE ESPERA';

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Justificante Piscina CSB - ${escaparHtml(hijo.nombre || '')}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 32px; background: #f8fafc; }
    .card { max-width: 720px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 18px; overflow: hidden; box-shadow: 0 10px 30px rgba(15,23,42,0.08); }
    .header { background: linear-gradient(135deg, #1d4ed8, #1e3a8a); color: #fff; padding: 24px 28px; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
    .header h1 { margin: 0; font-size: 20px; letter-spacing: -0.02em; }
    .header p { margin: 4px 0 0; font-size: 12px; opacity: 0.85; }
    .badge { display: inline-block; background: #dcfce7; color: #166534; font-weight: 800; font-size: 11px; padding: 6px 12px; border-radius: 999px; letter-spacing: 0.06em; }
    .body { padding: 28px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 20px; }
    .field { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px 14px; }
    .label { font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; }
    .val { font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 4px; }
    .footer { margin-top: 24px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; display: flex; justify-content: space-between; gap: 12px; }
    .actions { max-width: 720px; margin: 16px auto 0; text-align: right; }
    .btn { background: #1d4ed8; color: #fff; border: none; padding: 10px 18px; border-radius: 10px; font-weight: 700; cursor: pointer; }
    @media print { body { background: #fff; padding: 0; } .card { box-shadow: none; border: 1px solid #cbd5e1; } .actions { display: none; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="header">
      <div>
        <h1>Justificante de Actividad · Piscina CSB</h1>
        <p>Colegio San Buenaventura · C. de El Greco, 16, 28011 Madrid</p>
      </div>
      <div class="badge">${escaparHtml(estadoLabel)}</div>
    </div>
    <div class="body">
      <div class="grid">
        <div class="field"><div class="label">Alumno / Participante</div><div class="val">${escaparHtml(hijo.nombre || '—')}</div></div>
        <div class="field"><div class="label">Curso</div><div class="val">${escaparHtml([hijo.curso, hijo.letra].filter(Boolean).join(' ') || '—')}</div></div>
        <div class="field"><div class="label">Actividad</div><div class="val">${escaparHtml(hijo.actividad || '—')}</div></div>
        <div class="field"><div class="label">Cuota mensual</div><div class="val">${escaparHtml(hijo.precio || 'Según tarifa vigente')}</div></div>
        <div class="field"><div class="label">Días</div><div class="val">${escaparHtml(hijo.dias || hijo.opcionDias || '—')}</div></div>
        <div class="field"><div class="label">Horario</div><div class="val">${escaparHtml(hijo.horario || '—')}</div></div>
        <div class="field"><div class="label">Fecha de inicio</div><div class="val">${escaparHtml(fechaAlta)}</div></div>
        <div class="field"><div class="label">Cuenta familiar</div><div class="val">${escaparHtml(userEmail || '—')}</div></div>
      </div>
      <div class="footer">
        <span>Documento informativo generado desde el Área Privada de Familias.</span>
        <span>Emitido: ${escaparHtml(fechaEmision)}</span>
      </div>
    </div>
  </div>
  <div class="actions">
    <button class="btn" onclick="window.print()">🖨️ Imprimir / Guardar PDF</button>
  </div>
</body>
</html>`;
}

export function abrirJustificanteAlumno(hijo, userEmail = '') {
  if (typeof window === 'undefined') return false;
  const win = window.open('', '_blank', 'width=820,height=720');
  if (!win) return false;
  win.document.open();
  win.document.write(construirHtmlJustificante(hijo, userEmail));
  win.document.close();
  return true;
}
