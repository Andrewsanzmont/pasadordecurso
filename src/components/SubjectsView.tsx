import React, { useState } from 'react';
import type {
  AnioEscolar,
  AppRoute,
  Asignatura,
  AsignaturaPeriodo,
  Calificacion,
  Colegio,
  PeriodScope,
  Periodo,
} from '../types';
import {
  SUBJECT_COLORS,
  calcularPromedioAnualAsignatura,
  calcularPromedioPeriodo,
  doesSubjectImpactPromotionByName,
  formatNota,
  getSubjectStatus,
} from '../utils/calculations';

interface SubjectsViewProps {
  colegio: Colegio;
  anioEscolar: AnioEscolar;
  periodosAnio: Periodo[];
  asignaturasAnio: Asignatura[];
  asignaturaPeriodos: AsignaturaPeriodo[];
  calificaciones: Calificacion[];
  selectedScope: PeriodScope;
  onChangeScope: (scope: PeriodScope) => void;
  onNavigate: (route: AppRoute) => void;
  onAddSubject: (data: { nombre: string; color: string; incide_promocion: boolean }) => void;
  onEditSubject: (
    subjectId: string,
    data: { nombre: string; color: string; incide_promocion: boolean }
  ) => void;
  onDeleteSubject: (subjectId: string) => void;
  onUpdatePeriodWeights: (weights: Record<string, number>) => void;
}

export function SubjectsView({
  colegio,
  anioEscolar,
  periodosAnio,
  asignaturasAnio,
  asignaturaPeriodos,
  calificaciones,
  selectedScope,
  onChangeScope,
  onNavigate,
  onAddSubject,
  onEditSubject,
  onDeleteSubject,
  onUpdatePeriodWeights,
}: SubjectsViewProps) {
  const orderedPeriods = [...periodosAnio].sort((a, b) => a.numero - b.numero);

  const [modalMode, setModalMode] = useState<'add' | 'edit' | null>(null);
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [nombreInput, setNombreInput] = useState('');
  const [colorInput, setColorInput] = useState(SUBJECT_COLORS[0]);
  const [incideInput, setIncideInput] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteSubject, setConfirmDeleteSubject] = useState<Asignatura | null>(null);

  const [showWeightsModal, setShowWeightsModal] = useState(false);
  const [weightInputs, setWeightInputs] = useState<Record<string, string>>({});
  const [weightsError, setWeightsError] = useState<string | null>(null);

  const subjectStats = asignaturasAnio.map((asig) => {
    const periodAvg =
      selectedScope === 'annual'
        ? null
        : calcularPromedioPeriodo(calificaciones, asig.id, selectedScope, colegio.metodo_redondeo);

    const annualResult = calcularPromedioAnualAsignatura(
      asig.id,
      orderedPeriods,
      calificaciones,
      colegio.metodo_redondeo,
      asignaturaPeriodos
    );

    const avg = selectedScope === 'annual' ? annualResult.promedio : periodAvg;
    const status = getSubjectStatus(avg);
    return { asig, avg, annualResult, status };
  });

  const passedCount = subjectStats.filter((s) => s.avg !== null && s.avg >= 4.0).length;
  const failedCount = subjectStats.filter((s) => s.avg !== null && s.avg < 4.0).length;

  function openAddModal() {
    setModalMode('add');
    setEditingSubjectId(null);
    setNombreInput('');
    setColorInput(SUBJECT_COLORS[asignaturasAnio.length % SUBJECT_COLORS.length]);
    setIncideInput(true);
    setFormError(null);
  }

  function openEditModal(asig: Asignatura) {
    setModalMode('edit');
    setEditingSubjectId(asig.id);
    setNombreInput(asig.nombre);
    setColorInput(asig.color);
    setIncideInput(asig.incide_promocion);
    setFormError(null);
  }

  function handleNameChange(value: string) {
    setNombreInput(value);
    if (modalMode === 'add') {
      setIncideInput(doesSubjectImpactPromotionByName(value));
    }
  }

  function handleSaveSubject(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = nombreInput.trim();
    if (!trimmed) {
      setFormError('Ingresa el nombre de la asignatura.');
      return;
    }
    if (modalMode === 'add') {
      onAddSubject({ nombre: trimmed, color: colorInput, incide_promocion: incideInput });
    } else if (modalMode === 'edit' && editingSubjectId) {
      onEditSubject(editingSubjectId, {
        nombre: trimmed,
        color: colorInput,
        incide_promocion: incideInput,
      });
    }
    setModalMode(null);
  }

  function openWeightsModal() {
    const map: Record<string, string> = {};
    for (const p of orderedPeriods) {
      map[p.id] = String(p.ponderacion);
    }
    setWeightInputs(map);
    setWeightsError(null);
    setShowWeightsModal(true);
  }

  function handleSaveWeights(e: React.FormEvent) {
    e.preventDefault();
    setWeightsError(null);
    const parsed: Record<string, number> = {};
    let total = 0;

    for (const p of orderedPeriods) {
      const val = Number((weightInputs[p.id] ?? '').replace(',', '.'));
      if (Number.isNaN(val) || val <= 0 || val > 100) {
        setWeightsError(`La ponderación de ${p.nombre} debe ser mayor a 0 y menor o igual a 100.`);
        return;
      }
      parsed[p.id] = Math.round(val * 10) / 10;
      total += parsed[p.id];
    }

    if (Math.abs(total - 100) > 0.5) {
      setWeightsError(`Las ponderaciones deben sumar 100% (actualmente suman ${total.toFixed(1)}%).`);
      return;
    }

    onUpdatePeriodWeights(parsed);
    setShowWeightsModal(false);
  }

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Mis asignaturas</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {asignaturasAnio.length}{' '}
            {asignaturasAnio.length === 1 ? 'asignatura inscrita' : 'asignaturas inscritas'} ·{' '}
            {passedCount} {passedCount === 1 ? 'aprobada' : 'aprobadas'}, {failedCount}{' '}
            {failedCount === 1 ? 'reprobada' : 'reprobadas'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Período en asignaturas"
            value={selectedScope}
            onChange={(e) => onChangeScope(e.target.value)}
            className="rounded border border-outline-variant bg-surface px-3 py-2 font-label text-label-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          >
            {orderedPeriods.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
            <option value="annual">Anual {anioEscolar.anio}</option>
          </select>

          <button
            type="button"
            onClick={openWeightsModal}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-surface text-on-surface border border-outline-variant hover:bg-surface-container font-label text-label-md transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              tune
            </span>
            <span>Ponderaciones</span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-secondary transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg">Agregar asignatura</span>
          </button>
        </div>
      </div>

      {asignaturasAnio.length === 0 ? (
        <section className="bg-surface border border-outline-variant rounded-md p-8 text-center flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-[36px] text-outline" aria-hidden="true">
            menu_book
          </span>
          <h2 className="font-title text-title-md text-on-surface">Sin asignaturas registradas</h2>
          <p className="font-body text-body-md text-on-surface-variant max-w-md">
            Agrega tus ramos para comenzar a registrar notas y seguir tu promedio escolar.
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Agregar asignatura</span>
          </button>
        </section>
      ) : (
        <section aria-label="Listado de asignaturas" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
          {subjectStats.map(({ asig, avg, annualResult, status }) => {
            const cardBorder = status === 'failed' ? 'border-error' : 'border-outline-variant';
            const badgeClass =
              status === 'failed'
                ? 'bg-error-container text-on-error-container'
                : status === 'warning'
                  ? 'bg-warning-container text-on-warning-container'
                  : status === 'approved'
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-surface-container text-on-surface-variant';
            const badgeText =
              status === 'failed'
                ? 'Reprobada'
                : status === 'warning'
                  ? 'Al límite'
                  : status === 'approved'
                    ? 'Aprobada'
                    : 'Sin calificaciones';
            const avgTextClass =
              status === 'failed'
                ? 'text-error'
                : status === 'warning'
                  ? 'text-warning'
                  : status === 'approved'
                    ? 'text-success'
                    : 'text-outline';

            return (
              <article
                key={asig.id}
                className={`bg-surface border ${cardBorder} rounded-md p-5 flex flex-col justify-between gap-4 h-full`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: asig.color }}
                        aria-hidden="true"
                      />
                      <h2 className="font-title text-title-md text-on-surface truncate">
                        {asig.nombre}
                      </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        role="status"
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full ${badgeClass}`}
                      >
                        <span className="font-label text-label-sm">{badgeText}</span>
                      </span>
                      {!asig.incide_promocion && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">
                          No incide D.67
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end shrink-0">
                    <span
                      className={`tabular-nums ${
                        avg === null
                          ? 'font-body text-body-sm text-outline text-right'
                          : `font-headline text-headline-lg ${avgTextClass}`
                      }`}
                    >
                      {avg === null ? 'Sin calificaciones' : formatNota(avg)}
                    </span>
                    {selectedScope !== 'annual' && annualResult.promedio !== null && (
                      <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                        Anual: {formatNota(annualResult.promedio)}
                      </span>
                    )}
                  </div>
                </div>

                <footer className="flex items-center justify-between gap-2 pt-3 border-t border-outline-variant">
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'subject-detail', subjectId: asig.id })}
                    className="font-label text-label-md text-primary hover:underline"
                  >
                    Ver notas
                  </button>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(asig)}
                      aria-label={`Editar ${asig.nombre}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-container"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        edit
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteSubject(asig)}
                      aria-label={`Eliminar ${asig.nombre}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded text-error hover:bg-error-container"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </footer>
              </article>
            );
          })}
        </section>
      )}

      {/* Add / Edit Subject Modal */}
      {modalMode && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="subject-modal-title"
        >
          <div className="w-full max-w-md bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 id="subject-modal-title" className="font-headline text-headline-md text-on-surface">
                {modalMode === 'add' ? 'Agregar asignatura' : 'Editar asignatura'}
              </h2>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                aria-label="Cerrar"
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded bg-error-container text-on-error-container font-body text-body-sm">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveSubject} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Nombre de la asignatura</span>
                <input
                  type="text"
                  autoFocus
                  value={nombreInput}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Ej. Biología"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Color identificador</span>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setColorInput(hex)}
                      aria-label={`Seleccionar color ${hex}`}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-transform ${
                        colorInput === hex ? 'ring-2 ring-offset-2 ring-primary scale-105' : ''
                      }`}
                      style={{ backgroundColor: hex }}
                    >
                      {colorInput === hex && (
                        <span className="material-symbols-outlined text-[16px] text-white">check</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-start gap-2.5 p-3 rounded bg-surface-container-low border border-outline-variant cursor-pointer">
                <input
                  type="checkbox"
                  checked={incideInput}
                  onChange={(e) => setIncideInput(e.target.checked)}
                  className="mt-0.5 rounded border-outline text-primary focus:ring-primary"
                />
                <span className="flex flex-col">
                  <span className="font-label text-label-md text-on-surface">
                    Incide en la promoción escolar
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Religión, Orientación y Consejo de Curso no inciden en el Decreto 67.
                  </span>
                </span>
              </label>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="px-4 py-2 rounded bg-surface text-primary border border-outline-variant hover:bg-primary-container font-label text-label-lg transition-colors duration-state-change ease-state-change"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg transition-colors duration-state-change ease-state-change"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Period Weights Modal */}
      {showWeightsModal && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="weights-modal-title"
        >
          <div className="w-full max-w-md bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 id="weights-modal-title" className="font-headline text-headline-md text-on-surface">
                Ponderación de períodos
              </h2>
              <button
                type="button"
                onClick={() => setShowWeightsModal(false)}
                aria-label="Cerrar"
                className="w-8 h-8 rounded inline-flex items-center justify-center text-on-surface-variant hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <p className="font-body text-body-sm text-on-surface-variant">
              Configura el peso de cada semestre o trimestre en el promedio anual según el reglamento de {colegio.nombre}.
            </p>

            {weightsError && (
              <div className="p-3 rounded bg-error-container text-on-error-container font-body text-body-sm">
                {weightsError}
              </div>
            )}

            <form onSubmit={handleSaveWeights} className="flex flex-col gap-3">
              {orderedPeriods.map((p) => (
                <label key={p.id} className="flex items-center justify-between gap-4">
                  <span className="font-label text-label-md text-on-surface">{p.nombre}</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step="0.1"
                      min={1}
                      max={100}
                      value={weightInputs[p.id] ?? ''}
                      onChange={(e) =>
                        setWeightInputs((prev) => ({ ...prev, [p.id]: e.target.value }))
                      }
                      className="w-24 rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                    <span className="font-body text-body-sm text-on-surface-variant">%</span>
                  </div>
                </label>
              ))}

              <div className="flex justify-end gap-3 pt-3 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={() => setShowWeightsModal(false)}
                  className="px-4 py-2 rounded bg-surface text-primary border border-outline-variant hover:bg-primary-container font-label text-label-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg"
                >
                  Guardar ponderaciones
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Subject Confirmation Modal */}
      {confirmDeleteSubject && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-subject-title"
        >
          <div className="w-full max-w-md bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-4">
            <h2 id="delete-subject-title" className="font-headline text-headline-md text-on-surface">
              ¿Eliminar {confirmDeleteSubject.nombre}?
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Se eliminarán también todas las calificaciones registradas en esta asignatura. Esta acción no se puede deshacer.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteSubject(null)}
                className="px-4 py-2 rounded bg-surface text-on-surface border border-outline-variant hover:bg-surface-container font-label text-label-lg"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteSubject(confirmDeleteSubject.id);
                  setConfirmDeleteSubject(null);
                }}
                className="px-4 py-2 rounded bg-error text-on-error hover:opacity-90 font-label text-label-lg"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
