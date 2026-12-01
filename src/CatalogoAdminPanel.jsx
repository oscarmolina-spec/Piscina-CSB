import React, { useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { OFERTA_ACTIVIDADES } from './catalogo.js';
import { extraerPreciosPorDias, prepararPayloadOverride } from './catalogoOverrides.js';
import {
  IconAlert,
  IconCalendar,
  IconEye,
  IconSave,
  IconTag,
  IconTarget,
  IconUsers,
  limpiarEmojisTexto
} from './Icons.jsx';

function crearBorrador(act) {
  return {
    nombre: act.nombre || '',
    descripcion: act.descripcion || '',
    aviso: act.aviso || '',
    diasResumen: act.diasResumen || '',
    precioResumen: act.precioResumen || '',
    alumnosMax: String(act.alumnosMax ?? ''),
    minAlumnos: String(act.minAlumnos ?? ''),
    requierePrueba: Boolean(act.requierePrueba),
    visible: act.visible !== false,
    opciones: (act.opciones || []).map((op) => ({
      dias: op.dias || '',
      horario: op.horario || '',
      precio: op.precio || ''
    }))
  };
}

export default function CatalogoAdminPanel({ catalogoActivo, userEmail, showToast }) {
  const [selectedId, setSelectedId] = useState(catalogoActivo[0]?.id || OFERTA_ACTIVIDADES[0]?.id || '');
  const [draft, setDraft] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [restaurando, setRestaurando] = useState(false);

  const selectedAct = useMemo(
    () => catalogoActivo.find((a) => a.id === selectedId) || catalogoActivo[0] || null,
    [catalogoActivo, selectedId]
  );

  const baseAct = useMemo(
    () => OFERTA_ACTIVIDADES.find((a) => a.id === selectedAct?.id) || null,
    [selectedAct]
  );

  useEffect(() => {
    if (selectedAct) {
      setDraft(crearBorrador(selectedAct));
    }
  }, [selectedAct]);

  const preciosDetectados = useMemo(
    () => extraerPreciosPorDias(draft?.opciones || []),
    [draft?.opciones]
  );

  const sincronizarMaximoAforos = async (actividadId, nuevoMaximo) => {
    try {
      const q = query(collection(db, 'aforos'), where('actividadId', '==', actividadId));
      const snap = await getDocs(q);
      const actorUid = auth.currentUser?.uid || '';
      const updates = snap.docs
        .filter((d) => Number(d.data()?.maximo) !== Number(nuevoMaximo))
        .map((d) =>
          updateDoc(d.ref, {
            maximo: Number(nuevoMaximo),
            lastActorUid: actorUid,
            lastOperation: 'AJUSTE_MAXIMO',
            updatedAt: serverTimestamp()
          })
        );
      if (updates.length > 0) {
        await Promise.all(updates);
      }
      return updates.length;
    } catch (err) {
      console.warn('No se pudieron sincronizar los documentos de aforos:', err);
      return 0;
    }
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    if (!selectedAct || !baseAct || !draft) return;

    const validacion = prepararPayloadOverride(draft, baseAct, userEmail);
    if (!validacion.ok) {
      showToast(validacion.error, 'error');
      return;
    }

    setGuardando(true);
    try {
      await setDoc(doc(db, 'catalogo_piscina', selectedAct.id), {
        ...validacion.payload,
        updatedAt: serverTimestamp()
      });

      let actualizadosAforo = 0;
      if (Number(selectedAct.alumnosMax) !== Number(validacion.payload.alumnosMax)) {
        actualizadosAforo = await sincronizarMaximoAforos(selectedAct.id, validacion.payload.alumnosMax);
      }

      showToast(
        actualizadosAforo > 0
          ? `Tarjeta guardada y aforo máximo sincronizado en ${actualizadosAforo} franjas.`
          : 'Tarjeta de actividad guardada correctamente.',
        'success'
      );
    } catch (err) {
      console.error('Error guardando tarjeta de actividad:', err);
      showToast(`No se pudo guardar la tarjeta: ${err.message}`, 'error');
    } finally {
      setGuardando(false);
    }
  };

  const handleRestaurar = async () => {
    if (!selectedAct || !baseAct) return;
    if (!window.confirm(`¿Restaurar los valores originales de "${baseAct.nombre}"?\n\nSe eliminarán los cambios personalizados de esta tarjeta.`)) {
      return;
    }

    setRestaurando(true);
    try {
      await deleteDoc(doc(db, 'catalogo_piscina', selectedAct.id));
      if (Number(selectedAct.alumnosMax) !== Number(baseAct.alumnosMax)) {
        await sincronizarMaximoAforos(selectedAct.id, baseAct.alumnosMax);
      }
      setDraft(crearBorrador({ ...baseAct, visible: true, esPersonalizada: false }));
      showToast('Tarjeta restaurada a sus valores originales.', 'success');
    } catch (err) {
      console.error('Error restaurando tarjeta:', err);
      showToast(`No se pudo restaurar la tarjeta: ${err.message}`, 'error');
    } finally {
      setRestaurando(false);
    }
  };

  const actualizarOpcion = (idx, campo, valor) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const opciones = prev.opciones.map((op, i) => (i === idx ? { ...op, [campo]: valor } : op));
      return { ...prev, opciones };
    });
  };

  const anadirOpcion = () => {
    setDraft((prev) => {
      if (!prev || prev.opciones.length >= 20) return prev;
      const ultima = prev.opciones[prev.opciones.length - 1] || { dias: '[1 DÍA] Lunes', horario: '17:30-18:00', precio: '45€' };
      return {
        ...prev,
        opciones: [...prev.opciones, { dias: '', horario: ultima.horario, precio: ultima.precio }]
      };
    });
  };

  const eliminarOpcion = (idx) => {
    setDraft((prev) => {
      if (!prev || prev.opciones.length <= 1) return prev;
      return {
        ...prev,
        opciones: prev.opciones.filter((_, i) => i !== idx)
      };
    });
  };

  if (!selectedAct || !draft) return null;

  const personalizadasCount = catalogoActivo.filter((a) => a.esPersonalizada).length;
  const ocultasCount = catalogoActivo.filter((a) => a.visible === false).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <IconTag className="w-5 h-5 text-blue-600" /> Editor de Tarjetas de Actividades
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Edita títulos, descripciones, avisos, aforos, precios y horarios en tiempo real. Las inscripciones existentes, rentabilidad y traslados siguen intactos.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-100">
            {catalogoActivo.length} tarjetas
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-100">
            {personalizadasCount} personalizadas
          </span>
          {ocultasCount > 0 && (
            <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
              {ocultasCount} ocultas
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Selector de tarjetas */}
        <div className="lg:col-span-4 space-y-2.5">
          {catalogoActivo.map((act) => {
            const activa = act.id === selectedAct.id;
            return (
              <button
                key={act.id}
                type="button"
                onClick={() => setSelectedId(act.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-all ${
                  activa
                    ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/20'
                    : 'bg-white text-slate-800 border-gray-200 hover:border-blue-300 hover:bg-blue-50/30'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-extrabold text-sm leading-snug">{limpiarEmojisTexto(act.nombre)}</div>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full shrink-0 ${
                    activa ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {act.precioResumen}
                  </span>
                </div>
                <div className={`mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-bold ${
                  activa ? 'text-blue-100' : 'text-slate-500'
                }`}>
                  <span className="inline-flex items-center gap-1"><IconCalendar className="w-3 h-3" /> {act.diasResumen}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1"><IconUsers className="w-3 h-3" /> Máx. {act.alumnosMax}</span>
                  {act.esPersonalizada && (
                    <span className={`px-2 py-0.5 rounded-full ${
                      activa ? 'bg-white text-blue-700' : 'bg-indigo-100 text-indigo-700'
                    }`}>
                      Editada
                    </span>
                  )}
                  {act.visible === false && (
                    <span className={`px-2 py-0.5 rounded-full ${
                      activa ? 'bg-amber-300 text-amber-950' : 'bg-amber-100 text-amber-800'
                    }`}>
                      Oculta
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Formulario + Vista previa */}
        <div className="lg:col-span-8 space-y-6">
          <form onSubmit={handleGuardar} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
              <div>
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                  ID interno protegido: <code className="text-slate-600">{selectedAct.id}</code>
                </div>
                <h3 className="text-base font-black text-slate-900 mt-0.5">{baseAct?.nombre}</h3>
              </div>
              <div className="flex items-center gap-2">
                {selectedAct.esPersonalizada && (
                  <button
                    type="button"
                    disabled={restaurando || guardando}
                    onClick={handleRestaurar}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 disabled:opacity-50"
                  >
                    {restaurando ? 'Restaurando…' : '↺ Restaurar original'}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={guardando || restaurando}
                  className="px-5 py-2 rounded-xl text-xs font-black bg-blue-600 text-white hover:bg-blue-700 shadow-sm disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  <IconSave className="w-3.5 h-3.5" />
                  <span>{guardando ? 'Guardando…' : 'Guardar cambios'}</span>
                </button>
              </div>
            </div>

            {/* Visibilidad + Prueba de nivel */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="flex items-start gap-3 p-3.5 rounded-xl border border-gray-200 bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.visible}
                  onChange={(e) => setDraft((prev) => ({ ...prev, visible: e.target.checked }))}
                  className="mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600"
                />
                <div>
                  <div className="text-xs font-black text-slate-800">Visible en portada e inscripciones</div>
                  <div className="text-[11px] text-slate-500">
                    Si la desactivas, se oculta para nuevas familias sin borrar alumnos ni datos de rentabilidad.
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3.5 rounded-xl border border-gray-200 bg-slate-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.requierePrueba}
                  onChange={(e) => setDraft((prev) => ({ ...prev, requierePrueba: e.target.checked }))}
                  className="mt-0.5 h-4 w-4 rounded border-gray-300 text-blue-600"
                />
                <div>
                  <div className="text-xs font-black text-slate-800">Requiere prueba de nivel</div>
                  <div className="text-[11px] text-slate-500">
                    Muestra la etiqueta «Requiere Prueba» en la tarjeta y activa la cita previa en inscripción.
                  </div>
                </div>
              </label>
            </div>

            {/* Título */}
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">Título de la tarjeta</label>
              <input
                type="text"
                maxLength={140}
                value={draft.nombre}
                onChange={(e) => setDraft((prev) => ({ ...prev, nombre: e.target.value }))}
                className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm font-semibold focus:border-blue-500 focus:outline-none"
                required
              />
            </div>

            {/* Chips resumen y aforos */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">Días (resumen)</label>
                <input
                  type="text"
                  maxLength={60}
                  value={draft.diasResumen}
                  onChange={(e) => setDraft((prev) => ({ ...prev, diasResumen: e.target.value }))}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">Precio (resumen)</label>
                <input
                  type="text"
                  maxLength={60}
                  value={draft.precioResumen}
                  onChange={(e) => setDraft((prev) => ({ ...prev, precioResumen: e.target.value }))}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">Máx. alumnos</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={draft.alumnosMax}
                  onChange={(e) => setDraft((prev) => ({ ...prev, alumnosMax: e.target.value }))}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1">Mín. alumnos</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={draft.minAlumnos}
                  onChange={(e) => setDraft((prev) => ({ ...prev, minAlumnos: e.target.value }))}
                  className="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            {/* Descripción */}
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">
                Descripción visible en la tarjeta
              </label>
              <textarea
                rows={5}
                maxLength={2000}
                value={draft.descripcion}
                onChange={(e) => setDraft((prev) => ({ ...prev, descripcion: e.target.value }))}
                className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm leading-relaxed focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Aviso */}
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1">
                Aviso destacado (opcional)
              </label>
              <input
                type="text"
                maxLength={400}
                value={draft.aviso}
                onChange={(e) => setDraft((prev) => ({ ...prev, aviso: e.target.value }))}
                placeholder="Ej. Plazas limitadas por nivel y estricto orden de inscripción."
                className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Opciones de horarios y tarifas */}
            <div className="space-y-3 pt-2 border-t border-gray-100">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                    Opciones de inscripción (días, horario y tarifa)
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Tarifas activas detectadas para validación de matrícula:{' '}
                    <strong>1 día: {preciosDetectados.precio1Dia || '—'}</strong>
                    {' · '}
                    <strong>2 días: {preciosDetectados.precio2Dias || '—'}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={anadirOpcion}
                  disabled={draft.opciones.length >= 20}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-50"
                >
                  + Añadir opción
                </button>
              </div>

              <div className="space-y-2">
                {draft.opciones.map((op, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      value={op.dias}
                      onChange={(e) => actualizarOpcion(idx, 'dias', e.target.value)}
                      placeholder="Ej. [1 DÍA] Lunes"
                      className="col-span-6 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
                      required
                    />
                    <input
                      type="text"
                      value={op.horario}
                      onChange={(e) => actualizarOpcion(idx, 'horario', e.target.value)}
                      placeholder="16:00-17:00"
                      className="col-span-3 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs focus:border-blue-500 focus:outline-none"
                      required
                    />
                    <input
                      type="text"
                      value={op.precio}
                      onChange={(e) => actualizarOpcion(idx, 'precio', e.target.value)}
                      placeholder="45€"
                      className="col-span-2 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-bold focus:border-blue-500 focus:outline-none"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => eliminarOpcion(idx)}
                      disabled={draft.opciones.length <= 1}
                      title="Eliminar opción"
                      className="col-span-1 text-center py-1.5 rounded-lg text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-30"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </form>

          {/* Vista previa en directo estilo LandingPage */}
          <div className="bg-slate-100/80 rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="text-[11px] font-black uppercase tracking-wider text-slate-500 inline-flex items-center gap-1.5">
              <IconEye className="w-4 h-4" /> Vista previa de la tarjeta en portada
            </div>
            <div className={`bg-white rounded-3xl shadow-md border border-slate-200 overflow-hidden max-w-md ${!draft.visible ? 'opacity-60' : ''}`}>
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-5 text-white">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-2.5 py-1 rounded-full">
                    {selectedAct.cursos?.join(', ')}
                  </span>
                  {draft.requierePrueba && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-amber-400 text-amber-950 px-2.5 py-1 rounded-full">
                      <IconTarget className="w-3 h-3" /> Requiere Prueba
                    </span>
                  )}
                </div>
                <h4 className="text-lg font-black leading-tight">{limpiarEmojisTexto(draft.nombre) || 'Sin título'}</h4>
              </div>
              <div className="p-5 space-y-4">
                <div className="flex flex-wrap gap-2 text-xs font-bold text-slate-600">
                  <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg"><IconCalendar className="w-3.5 h-3.5" /> {draft.diasResumen || '—'}</span>
                  <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg"><IconUsers className="w-3.5 h-3.5" /> Máx. {draft.alumnosMax || '—'}</span>
                  <span className="bg-slate-100 px-2.5 py-1 rounded-lg">Mín. {draft.minAlumnos || '—'}</span>
                </div>
                <p className="text-xs text-slate-600 whitespace-pre-line leading-relaxed">
                  {limpiarEmojisTexto(draft.descripcion)}
                </p>
                {draft.aviso && (
                  <div className="text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2">
                    <IconAlert className="w-4 h-4 text-amber-600 mt-0.5" />
                    <span>{limpiarEmojisTexto(draft.aviso)}</span>
                  </div>
                )}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-slate-400">Cuota mensual</div>
                    <div className="text-xl font-black text-blue-700">{draft.precioResumen || '—'}</div>
                  </div>
                  <span className="px-4 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs font-black">
                    Inscribirse →
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
