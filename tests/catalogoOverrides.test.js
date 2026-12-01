import test from 'node:test';
import assert from 'node:assert/strict';

import { OFERTA_ACTIVIDADES } from '../src/catalogo.js';
import {
  aplicarOverridesCatalogo,
  contarDiasOpcion,
  extraerPreciosPorDias,
  prepararPayloadOverride
} from '../src/catalogoOverrides.js';

test('aplicarOverridesCatalogo devuelve el catálogo base intacto cuando no hay overrides', () => {
  const resultado = aplicarOverridesCatalogo(OFERTA_ACTIVIDADES, {});
  assert.equal(resultado.length, OFERTA_ACTIVIDADES.length);
  assert.equal(resultado[0].id, 'chapoteo');
  assert.equal(resultado[0].nombre, OFERTA_ACTIVIDADES[0].nombre);
  assert.equal(resultado[0].visible, true);
  assert.equal(resultado[0].esPersonalizada, false);
});

test('aplicarOverridesCatalogo aplica campos personalizados y sincroniza segmentosFisicos sin perder campos operativos', () => {
  const resultado = aplicarOverridesCatalogo(OFERTA_ACTIVIDADES, {
    primaria_1615: {
      nombre: 'Natación Primaria Renovada (16:15-17:15)',
      descripcion: 'Nueva descripción',
      aviso: 'Nuevo aviso',
      diasResumen: 'L-V',
      precioResumen: '48€ / 68€',
      alumnosMax: 14,
      minAlumnos: 5,
      requierePrueba: false,
      visible: true,
      opciones: [
        { dias: '[PACK 2 DÍAS] Lunes y Miércoles', horario: '16:15-17:15', precio: '68€' },
        { dias: '[1 DÍA] Lunes', horario: '16:15-17:15', precio: '48€' }
      ]
    }
  });

  const primaria = resultado.find((a) => a.id === 'primaria_1615');
  assert.ok(primaria);
  assert.equal(primaria.nombre, 'Natación Primaria Renovada (16:15-17:15)');
  assert.equal(primaria.alumnosMax, 14);
  assert.equal(primaria.minAlumnos, 5);
  assert.equal(primaria.requierePrueba, false);
  assert.equal(primaria.esPersonalizada, true);
  assert.deepEqual(primaria.cursos, ['1PRI', '2PRI', '3PRI', '4PRI', '5PRI', '6PRI']);
  assert.equal(primaria.segmentosFisicos.length, 2);
  assert.equal(primaria.segmentosFisicos[0].alumnosMax, 14);
  assert.equal(primaria.segmentosFisicos[0].minAlumnos, 5);
  assert.equal(primaria.segmentosFisicos[1].alumnosMax, 14);
});

test('aplicarOverridesCatalogo permite ocultar una tarjeta sin eliminarla del catálogo interno', () => {
  const resultado = aplicarOverridesCatalogo(OFERTA_ACTIVIDADES, {
    waterpolo: { visible: false }
  });
  const waterpolo = resultado.find((a) => a.id === 'waterpolo');
  assert.ok(waterpolo);
  assert.equal(waterpolo.visible, false);
  assert.equal(waterpolo.esPersonalizada, true);
  assert.equal(waterpolo.nombre, OFERTA_ACTIVIDADES.find((a) => a.id === 'waterpolo').nombre);
});

test('extraerPreciosPorDias y contarDiasOpcion detectan tarifas de 1 y 2 días', () => {
  assert.equal(contarDiasOpcion('[PACK 2 DÍAS] Lunes y Miércoles'), 2);
  assert.equal(contarDiasOpcion('[1 DÍA] Miércoles'), 1);

  const precios = extraerPreciosPorDias([
    { dias: '[PACK 2 DÍAS] Lunes y Miércoles', horario: '17:30-18:30', precio: '62€' },
    { dias: '[1 DÍA] Lunes', horario: '17:30-18:30', precio: '47€' }
  ]);
  assert.deepEqual(precios, { precio1Dia: '47€', precio2Dias: '62€' });
});

test('prepararPayloadOverride valida errores y genera payload limpio con precio1Dia/precio2Dias', () => {
  const base = OFERTA_ACTIVIDADES.find((a) => a.id === 'waterpolo');

  const invalidoMin = prepararPayloadOverride({ ...base, alumnosMax: 8, minAlumnos: 10 }, base, 'admin@sanbuenaventura.org');
  assert.equal(invalidoMin.ok, false);

  const invalidoDia = prepararPayloadOverride({
    ...base,
    opciones: [{ dias: 'Sin dia valido', horario: '17:30-18:30', precio: '45€' }]
  }, base, 'admin@sanbuenaventura.org');
  assert.equal(invalidoDia.ok, false);

  const valido = prepararPayloadOverride({
    ...base,
    nombre: '  Waterpolo CSB  ',
    precioResumen: '48€ / 64€',
    opciones: [
      { dias: '[PACK 2 DÍAS] Lunes y Miércoles', horario: '17:30-18:30', precio: '64€' },
      { dias: '[1 DÍA] Lunes', horario: '17:30-18:30', precio: '48€' }
    ]
  }, base, 'Extraescolares@SanBuenaventura.org');

  assert.equal(valido.ok, true);
  assert.equal(valido.payload.nombre, 'Waterpolo CSB');
  assert.equal(valido.payload.precio1Dia, '48€');
  assert.equal(valido.payload.precio2Dias, '64€');
  assert.equal(valido.payload.updatedBy, 'extraescolares@sanbuenaventura.org');
});
