const DIAS_SEMANA = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes'];

const normalizarTexto = (valor = '') => String(valor || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase();

export function contarDiasOpcion(textoDias = '') {
  const limpio = normalizarTexto(textoDias);
  return DIAS_SEMANA.filter((dia) => limpio.includes(dia)).length;
}

export function extraerPreciosPorDias(opciones = []) {
  let precio1Dia = '';
  let precio2Dias = '';

  for (const op of Array.isArray(opciones) ? opciones : []) {
    const precio = String(op?.precio || '').trim();
    if (!precio) continue;
    const numDias = contarDiasOpcion(op?.dias || '');
    if (numDias === 1 && !precio1Dia) precio1Dia = precio;
    if (numDias >= 2 && !precio2Dias) precio2Dias = precio;
  }

  return { precio1Dia, precio2Dias };
}

export function sanitizarOpcionesActividad(opciones, fallback = []) {
  if (!Array.isArray(opciones) || opciones.length === 0) {
    return Array.isArray(fallback) ? fallback.map((op) => ({ ...op })) : [];
  }

  const limpias = opciones
    .map((op) => ({
      dias: String(op?.dias || '').trim(),
      horario: String(op?.horario || '').trim(),
      precio: String(op?.precio || '').trim()
    }))
    .filter((op) => op.dias.length > 0 && op.horario.length > 0 && op.precio.length > 0);

  if (limpias.length === 0) {
    return Array.isArray(fallback) ? fallback.map((op) => ({ ...op })) : [];
  }

  return limpias.slice(0, 20);
}

export function aplicarOverridesCatalogo(catalogoBase = [], overridesPorId = {}) {
  const mapa = overridesPorId && typeof overridesPorId === 'object' ? overridesPorId : {};

  return (Array.isArray(catalogoBase) ? catalogoBase : []).map((baseAct) => {
    const override = mapa[baseAct.id];
    if (!override || typeof override !== 'object') {
      return {
        ...baseAct,
        visible: true,
        esPersonalizada: false,
        opciones: Array.isArray(baseAct.opciones) ? baseAct.opciones.map((op) => ({ ...op })) : [],
        ...(Array.isArray(baseAct.segmentosFisicos)
          ? { segmentosFisicos: baseAct.segmentosFisicos.map((seg) => ({ ...seg })) }
          : {})
      };
    }

    const alumnosMaxRaw = Number(override.alumnosMax);
    const alumnosMax = Number.isInteger(alumnosMaxRaw) && alumnosMaxRaw >= 1 && alumnosMaxRaw <= 60
      ? alumnosMaxRaw
      : baseAct.alumnosMax;

    const minAlumnosRaw = Number(override.minAlumnos);
    const minAlumnos = Number.isInteger(minAlumnosRaw) && minAlumnosRaw >= 1 && minAlumnosRaw <= alumnosMax
      ? minAlumnosRaw
      : Math.min(baseAct.minAlumnos, alumnosMax);

    const nombre = typeof override.nombre === 'string' && override.nombre.trim()
      ? override.nombre.trim()
      : baseAct.nombre;

    const descripcion = typeof override.descripcion === 'string'
      ? override.descripcion
      : baseAct.descripcion;

    const aviso = typeof override.aviso === 'string'
      ? override.aviso.trim()
      : (baseAct.aviso || '');

    const diasResumen = typeof override.diasResumen === 'string' && override.diasResumen.trim()
      ? override.diasResumen.trim()
      : baseAct.diasResumen;

    const precioResumen = typeof override.precioResumen === 'string' && override.precioResumen.trim()
      ? override.precioResumen.trim()
      : baseAct.precioResumen;

    const requierePrueba = typeof override.requierePrueba === 'boolean'
      ? override.requierePrueba
      : Boolean(baseAct.requierePrueba);

    const visible = typeof override.visible === 'boolean' ? override.visible : true;
    const opciones = sanitizarOpcionesActividad(override.opciones, baseAct.opciones);

    const segmentosFisicos = Array.isArray(baseAct.segmentosFisicos)
      ? baseAct.segmentosFisicos.map((seg) => ({
          ...seg,
          alumnosMax,
          minAlumnos
        }))
      : undefined;

    return {
      ...baseAct,
      nombre,
      descripcion,
      aviso,
      diasResumen,
      precioResumen,
      alumnosMax,
      minAlumnos,
      requierePrueba,
      visible,
      opciones,
      ...(segmentosFisicos ? { segmentosFisicos } : {}),
      esPersonalizada: true,
      updatedAt: override.updatedAt || null,
      updatedBy: override.updatedBy || ''
    };
  });
}

export function prepararPayloadOverride(draft = {}, baseAct = {}, userEmail = '') {
  const nombre = String(draft.nombre ?? baseAct.nombre ?? '').trim();
  const descripcion = String(draft.descripcion ?? baseAct.descripcion ?? '').trim();
  const aviso = String(draft.aviso ?? '').trim();
  const diasResumen = String(draft.diasResumen ?? baseAct.diasResumen ?? '').trim();
  const precioResumen = String(draft.precioResumen ?? baseAct.precioResumen ?? '').trim();
  const alumnosMax = Number.parseInt(String(draft.alumnosMax ?? baseAct.alumnosMax ?? ''), 10);
  const minAlumnos = Number.parseInt(String(draft.minAlumnos ?? baseAct.minAlumnos ?? ''), 10);
  const requierePrueba = Boolean(draft.requierePrueba);
  const visible = draft.visible !== false;
  const updatedBy = String(userEmail || '').trim().toLowerCase();

  if (!nombre || nombre.length > 140) {
    return { ok: false, error: 'El título de la actividad debe tener entre 1 y 140 caracteres.' };
  }
  if (descripcion.length > 2000) {
    return { ok: false, error: 'La descripción no puede superar los 2000 caracteres.' };
  }
  if (aviso.length > 400) {
    return { ok: false, error: 'El aviso no puede superar los 400 caracteres.' };
  }
  if (!diasResumen || diasResumen.length > 60) {
    return { ok: false, error: 'El resumen de días debe tener entre 1 y 60 caracteres.' };
  }
  if (!precioResumen || precioResumen.length > 60) {
    return { ok: false, error: 'El resumen de precios debe tener entre 1 y 60 caracteres.' };
  }
  if (!Number.isInteger(alumnosMax) || alumnosMax < 1 || alumnosMax > 60) {
    return { ok: false, error: 'El máximo de alumnos por grupo debe ser un número entero entre 1 y 60.' };
  }
  if (!Number.isInteger(minAlumnos) || minAlumnos < 1 || minAlumnos > alumnosMax) {
    return { ok: false, error: 'El mínimo de alumnos debe ser un número entero entre 1 y el máximo del grupo.' };
  }

  const rawOpciones = Array.isArray(draft.opciones) ? draft.opciones : [];
  if (rawOpciones.length === 0 || rawOpciones.length > 20) {
    return { ok: false, error: 'Debe haber entre 1 y 20 opciones de horario/tarifa.' };
  }

  const opciones = [];
  for (let i = 0; i < rawOpciones.length; i++) {
    const op = rawOpciones[i] || {};
    const dias = String(op.dias || '').trim();
    const horario = String(op.horario || '').trim();
    const precio = String(op.precio || '').trim();
    if (!dias || !horario || !precio) {
      return { ok: false, error: `La opción #${i + 1} debe tener días, horario y precio completos.` };
    }
    if (contarDiasOpcion(dias) === 0) {
      return { ok: false, error: `La opción #${i + 1} ("${dias}") debe incluir al menos un día de lunes a viernes.` };
    }
    opciones.push({ dias, horario, precio });
  }

  const { precio1Dia, precio2Dias } = extraerPreciosPorDias(opciones);

  const payload = {
    nombre,
    descripcion,
    aviso,
    diasResumen,
    precioResumen,
    alumnosMax,
    minAlumnos,
    requierePrueba,
    visible,
    opciones,
    ...(precio1Dia ? { precio1Dia } : {}),
    ...(precio2Dias ? { precio2Dias } : {}),
    updatedBy: updatedBy || 'admin@sanbuenaventura.org'
  };

  return { ok: true, payload };
}
