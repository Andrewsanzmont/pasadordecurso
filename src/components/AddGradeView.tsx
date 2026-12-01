import React, { useState } from 'react';
import type { Asignatura, Calificacion, Periodo } from '../types';
import { formatNotaCompact, parseNotaInput } from '../utils/calculations';

interface AddGradeViewProps {
  asignaturas: Asignatura[];
  periodos: Periodo[];
  existingGrade?: Calificacion;
  defaultSubjectId?: string;
  defaultPeriodId?: string;
  onCancel: () => void;
  onSave: (gradeData: Omit<Calificacion, 'id'>, existingId?: string) => void;
}

export function AddGradeView({
  asignaturas,
  periodos,
  existingGrade,
  defaultSubjectId,
  defaultPeriodId,
  onCancel,
  onSave,
}: AddGradeViewProps) {
  const orderedPeriods = [...periodos].sort((a, b) => a.numero - b.numero);

  const [asignaturaId, setAsignaturaId] = useState(
    existingGrade?.asignatura_id ?? defaultSubjectId ?? asignaturas[0]?.id ?? ''
  );
  const [periodoId, setPeriodoId] = useState(
    existingGrade?.periodo_id ??
      defaultPeriodId ??
      orderedPeriods[orderedPeriods.length - 1]?.id ??
      ''
  );
  const [nombre, setNombre] = useState(existingGrade?.nombre ?? '');
  const [notaText, setNotaText] = useState(
    existingGrade ? formatNotaCompact(existingGrade.nota) : ''
  );
  const [ponderacion, setPonderacion] = useState(
    existingGrade ? String(existingGrade.ponderacion) : '25'
  );
  const [fecha, setFecha] = useState(
    existingGrade?.fecha ?? new Date().toISOString().slice(0, 10)
  );
  const [observacion, setObservacion] = useState(existingGrade?.observacion ?? '');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isEditing = Boolean(existingGrade);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    if (!asignaturaId) {
      setErrorMsg('Selecciona una asignatura.');
      return;
    }
    if (!periodoId) {
      setErrorMsg('Selecciona un período académico.');
      return;
    }
    if (!nombre.trim()) {
      setErrorMsg('Ingresa el nombre de la evaluación.');
      return;
    }
    const parsedNota = parseNotaInput(notaText);
    if (parsedNota === null) {
      setErrorMsg('Ingresa una calificación válida entre 1,0 y 7,0 (usa coma o punto decimal).');
      return;
    }
    const parsedWeight = Number(ponderacion.replace(',', '.'));
    if (Number.isNaN(parsedWeight) || parsedWeight < 1 || parsedWeight > 100) {
      setErrorMsg('La ponderación debe estar entre 1% y 100%.');
      return;
    }
    if (!fecha) {
      setErrorMsg('Selecciona la fecha de la evaluación.');
      return;
    }

    onSave(
      {
        asignatura_id: asignaturaId,
        periodo_id: periodoId,
        nombre: nombre.trim(),
        nota: parsedNota,
        ponderacion: Math.round(parsedWeight),
        fecha,
        observacion: observacion.trim() ? observacion.trim() : undefined,
      },
      existingGrade?.id
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface font-body">
      {/* Task Flow Header */}
      <header className="sticky top-0 z-20 bg-surface border-b border-outline-variant px-4 py-3 md:px-8">
        <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-on-surface hover:text-primary font-label text-label-lg"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Volver</span>
          </button>
          <span className="font-title text-title-md text-on-surface">
            {isEditing ? 'Editar nota' : 'Agregar nota'}
          </span>
          <span className="w-16" aria-hidden="true"></span>
        </div>
      </header>

      <main className="flex-1 px-4 py-6 md:py-10">
        <div className="max-w-xl mx-auto flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="font-headline text-headline-lg text-on-surface">
              {isEditing ? 'Editar calificación' : 'Nueva calificación'}
            </h1>
            <p className="font-body text-body-md text-on-surface-variant">
              Ingresa los datos de tu evaluación en escala chilena de 1,0 a 7,0.
            </p>
          </div>

          <section className="bg-surface border border-outline-variant rounded-md p-6">
            {errorMsg && (
              <div className="mb-4 p-3 rounded bg-error-container text-on-error-container font-body text-body-sm">
                {errorMsg}
              </div>
            )}

            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Asignatura</span>
                  <select
                    value={asignaturaId}
                    onChange={(e) => setAsignaturaId(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    {asignaturas.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nombre}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Período académico</span>
                  <select
                    value={periodoId}
                    onChange={(e) => setPeriodoId(e.target.value)}
                    className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  >
                    {orderedPeriods.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.nombre}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Nombre de la evaluación</span>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Prueba Sumativa Logaritmos"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Calificación (1,0 a 7,0)</span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={notaText}
                    onChange={(e) => setNotaText(e.target.value)}
                    placeholder="Ej. 5,8"
                    className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface tabular-nums placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Aprobación desde 4,0
                  </span>
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-on-surface">Ponderación (%)</span>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={ponderacion}
                    onChange={(e) => setPonderacion(e.target.value)}
                    placeholder="Ej. 25"
                    className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface tabular-nums placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Peso en el promedio
                  </span>
                </label>
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Fecha</span>
                <input
                  type="date"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Observación (opcional)</span>
                <textarea
                  rows={2}
                  value={observacion}
                  onChange={(e) => setObservacion(e.target.value)}
                  placeholder="Ej. Incluye décimas de guía entregada"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none resize-none"
                />
              </label>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-3 border-t border-outline-variant">
                <button
                  type="button"
                  onClick={onCancel}
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded bg-surface text-primary border border-outline-variant hover:bg-primary-container transition-colors duration-state-change ease-state-change"
                >
                  <span className="font-label text-label-lg">Cancelar</span>
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded bg-primary text-on-primary hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    check
                  </span>
                  <span className="font-label text-label-lg">Guardar</span>
                </button>
              </div>
            </form>
          </section>
        </div>
      </main>
    </div>
  );
}
