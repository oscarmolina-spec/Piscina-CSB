import test from 'node:test';
import assert from 'node:assert/strict';

import { OFERTA_ACTIVIDADES } from '../src/catalogo.js';
import {
  calcularMinutosHorario,
  construirParrillaSemanal,
  obtenerDuracionActividad,
  soportaFrecuencia
} from '../src/landingHelpers.js';

test('calcularMinutosHorario y obtenerDuracionActividad calculan duraciones exactas y mixtas', () => {
  assert.equal(calcularMinutosHorario('16:00-17:00'), 60);
  assert.equal(calcularMinutosHorario('17:30-18:15'), 45);
  assert.equal(calcularMinutosHorario('17:30-18:00'), 30);

  const chapoteo = OFERTA_ACTIVIDADES.find((a) => a.id === 'chapoteo');
  const eso = OFERTA_ACTIVIDADES.find((a) => a.id === 'eso_bach');
  assert.equal(obtenerDuracionActividad(chapoteo), '60 min');
  assert.equal(obtenerDuracionActividad(eso), '30–45 min');
});

test('soportaFrecuencia distingue actividades con pack 2 días de actividades solo 1 día', () => {
  const chapoteo = OFERTA_ACTIVIDADES.find((a) => a.id === 'chapoteo');
  const primaria = OFERTA_ACTIVIDADES.find((a) => a.id === 'primaria_1615');
  assert.equal(soportaFrecuencia(chapoteo, '1dia'), true);
  assert.equal(soportaFrecuencia(chapoteo, '2dias'), false);
  assert.equal(soportaFrecuencia(primaria, '2dias'), true);
});

test('construirParrillaSemanal agrupa por día L-V, ordena por hora y omite actividades ocultas', () => {
  const catalogo = OFERTA_ACTIVIDADES.map((a) => (a.id === 'waterpolo' ? { ...a, visible: false } : a));
  const parrilla = construirParrillaSemanal(catalogo);
  assert.equal(parrilla.length, 5);
  assert.equal(parrilla[0].dia, 'Lunes');

  const lunes = parrilla[0].bloques;
  assert.ok(lunes.length > 0);
  assert.equal(lunes.some((b) => b.actId === 'waterpolo'), false);
  for (let i = 1; i < lunes.length; i++) {
    assert.ok(lunes[i].startMins >= lunes[i - 1].startMins);
  }

  const viernes = parrilla[4].bloques;
  const esoViernes = viernes.find((b) => b.actId === 'eso_bach');
  assert.ok(esoViernes);
  assert.equal(esoViernes.horario, '14:15-15:00');
  assert.equal(esoViernes.duracion, '45 min');
});
