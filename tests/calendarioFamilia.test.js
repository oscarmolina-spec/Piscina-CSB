import test from 'node:test';
import assert from 'node:assert/strict';

import {
  construirEventoClaseIcs,
  construirEventoPruebaNivelIcs,
  construirHtmlJustificante,
  formatearFechaSegura
} from '../src/calendarioFamilia.js';

test('construirEventoClaseIcs genera un ICS RFC5545 válido con VTIMEZONE Europe/Madrid y DTSTAMP UTC', () => {
  const ics = construirEventoClaseIcs(
    {
      id: 'alu-1',
      estado: 'inscrito',
      nombre: 'Sofía Pérez',
      actividad: 'Natación Primaria (16:15-17:15)',
      dias: '[PACK 2 DÍAS] Lunes y Miércoles',
      horario: '16:15-17:15',
      fechaAlta: '2026-10-01'
    },
    new Date(Date.UTC(2026, 9, 1, 10, 0, 0))
  );

  assert.ok(ics);
  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.match(ics, /BEGIN:VTIMEZONE/);
  assert.match(ics, /TZID:Europe\/Madrid/);
  assert.match(ics, /DTSTAMP:20261001T100000Z/);
  assert.match(ics, /RRULE:FREQ=WEEKLY;BYDAY=MO,WE/);
  assert.match(ics, /DTSTART;TZID=Europe\/Madrid:20261005T161500/);
  assert.match(ics, /DTEND;TZID=Europe\/Madrid:20261005T171500/);
  assert.match(ics, /Colegio San Buenaventura/);
});

test('construirEventoClaseIcs no exporta recurrencia infinita para alumnos en baja_pendiente', () => {
  const ics = construirEventoClaseIcs({
    id: 'alu-baja',
    estado: 'baja_pendiente',
    nombre: 'Marcos',
    dias: 'Lunes',
    horario: '16:00-17:00'
  });
  assert.equal(ics, null);
});

test('construirEventoPruebaNivelIcs genera cita de 15 minutos con VTIMEZONE y DTSTAMP UTC', () => {
  const ics = construirEventoPruebaNivelIcs(
    {
      id: 'alu-2',
      nombre: 'Lucas Martín',
      actividad: 'Natación Primaria',
      citaId: '2026-10-14__17-05'
    },
    new Date(Date.UTC(2026, 9, 1, 10, 0, 0))
  );

  assert.ok(ics);
  assert.match(ics, /BEGIN:VTIMEZONE/);
  assert.match(ics, /DTSTAMP:20261001T100000Z/);
  assert.match(ics, /DTSTART;TZID=Europe\/Madrid:20261014T170500/);
  assert.match(ics, /DTEND;TZID=Europe\/Madrid:20261014T172000/);
  assert.match(ics, /Prueba de Nivel/);
});

test('formatearFechaSegura interpreta YYYY-MM-DD como fecha local sin retroceder un día y soporta Timestamp', () => {
  assert.equal(formatearFechaSegura('2026-10-01'), '01/10/2026');
  assert.equal(formatearFechaSegura('2026-10-01T00:00:00.000Z'), '01/10/2026');
  assert.equal(formatearFechaSegura({ toDate: () => new Date(2026, 10, 15) }), '15/11/2026');
  assert.equal(formatearFechaSegura(null), '');
});

test('construirHtmlJustificante escapa HTML peligroso y muestra datos del alumno', () => {
  const html = construirHtmlJustificante(
    {
      nombre: '<script>alert(1)</script>Ana',
      curso: '3PRI',
      actividad: 'Waterpolo',
      dias: 'Lunes y Miércoles',
      horario: '17:30-18:30',
      precio: '60€',
      estado: 'inscrito',
      fechaAlta: '2026-10-01'
    },
    'familia@test.com'
  );
  assert.ok(!html.includes('<script>alert(1)</script>'));
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;Ana'));
  assert.ok(html.includes('PLAZA CONFIRMADA'));
  assert.ok(html.includes('60€'));
});
