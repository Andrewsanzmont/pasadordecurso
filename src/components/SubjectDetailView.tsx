import { useState } from 'react';
import type {
  AnioEscolar,
  AppRoute,
  Asignatura,
  AsignaturaPeriodo,
  Calificacion,
  Colegio,
  Periodo,
} from '../types';
import {
  calcularPromedioAnualAsignatura,
  calcularPromedioPeriodo,
  formatFechaCL,
  formatNota,
  getSubjectStatus,
} from '../utils/calculations';

interface SubjectDetailViewProps {
  colegio: Colegio;
  anioEscolar: AnioEscolar;
  subject: Asignatura;
  periodosAnio: Periodo[];
  asignaturaPeriodos: AsignaturaPeriodo[];
  calificaciones: Calificacion[];
  defaultPeriodId?: string;
  onNavigate: (route: AppRoute) => void;
  onDeleteGrade: (gradeId: string) => void;
}

export function SubjectDetailView({
  colegio,
  subject,
  periodosAnio,
  asignaturaPeriodos,
  calificaciones,
  defaultPeriodId,
  onNavigate,
  onDeleteGrade,
}: SubjectDetailViewProps) {
  const orderedPeriods = [...periodosAnio].sort((a, b) => a.numero - b.numero);
  const initialPeriodId =
    orderedPeriods.find((p) => p.id === defaultPeriodId)?.id ??
    orderedPeriods[orderedPeriods.length - 1]?.id ??
    '';

  const [periodId, setPeriodId] = useState(initialPeriodId);
  const [confirmDeleteGrade, setConfirmDeleteGrade] = useState<Calificacion | null>(null);

  const currentPeriod = orderedPeriods.find((p) => p.id === periodId) ?? orderedPeriods[0];

  const periodGrades = calificaciones
    .filter((c) => c.asignatura_id === subject.id && c.periodo_id === (currentPeriod?.id ?? ''))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  const periodAvg = currentPeriod
    ? calcularPromedioPeriodo(calificaciones, subject.id, currentPeriod.id, colegio.metodo_redondeo)
    : null;

  const annualResult = calcularPromedioAnualAsignatura(
    subject.id,
    orderedPeriods,
    calificaciones,
    colegio.metodo_redondeo,
    asignaturaPeriodos
  );

  const status = getSubjectStatus(periodAvg ?? annualResult.promedio);

  const badgeClass =
    status === 'failed'
      ? 'bg-error-container text-on-error-container'
      : status === 'warning'
        ? 'bg-warning-container text-on-warning-container'
        : status === 'approved'
          ? 'bg-success-container text-on-success-container'
          : 'bg-surface-container text-on-surface-variant';

  const badgeLabel =
    status === 'failed'
      ? 'Reprobada'
      : status === 'warning'
        ? 'Al límite'
        : status === 'approved'
          ? 'Aprobada'
          : 'Sin calificaciones';

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      {/* Breadcrumb & Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'subjects' })}
            className="hidden md:inline-flex items-center gap-1 text-on-surface-variant hover:text-primary font-label text-label-md self-start mb-1"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Volver a Mis asignaturas</span>
          </button>
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="w-3.5 h-3.5 rounded-full shrink-0"
              style={{ backgroundColor: subject.color }}
              aria-hidden="true"
            />
            <h1 className="font-headline text-headline-lg text-on-surface">{subject.nombre}</h1>
            <span
              role="status"
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full ${badgeClass}`}
            >
              <span className="font-label text-label-sm">{badgeLabel}</span>
            </span>
            {!subject.incide_promocion && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label text-label-sm">
                No incide en promoción (D.67)
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            aria-label="Selector de semestre o trimestre"
            value={currentPeriod?.id ?? ''}
            onChange={(e) => setPeriodId(e.target.value)}
            className="rounded border border-outline-variant bg-surface px-3 py-2 font-label text-label-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          >
            {orderedPeriods.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.nombre}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() =>
              onNavigate({
                page: 'add-grade',
                subjectId: subject.id,
                periodId: currentPeriod?.id,
                returnTo: 'subject-detail',
              })
            }
            className="hidden md:inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-secondary transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg">Agregar nota</span>
          </button>
        </div>
      </div>

      {/* Period & Annual Averages */}
      <section aria-label={`Promedios de ${subject.nombre}`} className="grid grid-cols-2 gap-4 items-stretch">
        <article className="bg-surface border border-outline-variant rounded-md p-4 md:p-5 flex flex-col justify-between gap-1 h-full">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface-variant">
              Promedio del período ({currentPeriod?.nombre_corto})
            </span>
            {currentPeriod && !currentPeriod.cerrado && periodAvg !== null && (
              <span className="font-label text-label-sm text-outline">Parcial</span>
            )}
          </div>
          <p
            className={`tabular-nums ${
              periodAvg === null
                ? 'font-title text-title-md text-outline'
                : `font-display text-display-lg-mobile md:text-display-lg ${
                    periodAvg < 4.0 ? 'text-error' : 'text-primary'
                  }`
            }`}
          >
            {formatNota(periodAvg)}
          </p>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-4 md:p-5 flex flex-col justify-between gap-1 h-full">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-on-surface-variant">
              {annualResult.esProyeccion ? 'Promedio anual (Proyección)' : 'Promedio anual'}
            </span>
            {annualResult.esParcial && (
              <span className="font-label text-label-sm text-outline">
                {annualResult.periodosConNotas}/{annualResult.totalPeriodos} per.
              </span>
            )}
          </div>
          <p
            className={`tabular-nums ${
              annualResult.promedio === null
                ? 'font-title text-title-md text-outline'
                : `font-display text-display-lg-mobile md:text-display-lg ${
                    annualResult.promedio < 4.0
                      ? 'text-error'
                      : annualResult.promedio < 4.5
                        ? 'text-warning'
                        : 'text-success'
                  }`
            }`}
          >
            {formatNota(annualResult.promedio)}
          </p>
        </article>
      </section>

      {/* Grades List */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-headline-md text-on-surface">Calificaciones registradas</h2>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'simulator', subjectId: subject.id })}
            className="font-label text-label-md text-primary hover:underline"
          >
            Simular en este ramo
          </button>
        </div>

        <div className="bg-surface border border-outline-variant rounded-md divide-y divide-outline-variant">
          {periodGrades.length === 0 ? (
            <div className="p-6 text-center flex flex-col items-center gap-2">
              <p className="font-body text-body-md text-on-surface-variant">
                Sin calificaciones registradas en {currentPeriod?.nombre}.
              </p>
              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    page: 'add-grade',
                    subjectId: subject.id,
                    periodId: currentPeriod?.id,
                    returnTo: 'subject-detail',
                  })
                }
                className="font-label text-label-md text-primary hover:underline"
              >
                Agregar primera nota
              </button>
            </div>
          ) : (
            periodGrades.map((grade) => {
              const gradeColor =
                grade.nota < 4.0 ? 'text-error' : grade.nota < 4.5 ? 'text-warning' : 'text-success';
              return (
                <div key={grade.id} className="p-4 flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-1 min-w-0">
                    <span className="font-title text-title-md text-on-surface">{grade.nombre}</span>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                        {formatFechaCL(grade.fecha)}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-surface-container text-on-surface-variant font-label text-label-sm tabular-nums">
                        Ponderación {grade.ponderacion}%
                      </span>
                    </div>
                    {grade.observacion && (
                      <p className="font-body text-body-sm text-on-surface-variant mt-0.5">
                        {grade.observacion}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`font-headline text-headline-md tabular-nums mr-1 ${gradeColor}`}>
                      {formatNota(grade.nota)}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({
                          page: 'add-grade',
                          subjectId: subject.id,
                          periodId: grade.periodo_id,
                          gradeId: grade.id,
                          returnTo: 'subject-detail',
                        })
                      }
                      aria-label={`Editar calificación ${grade.nombre}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded text-on-surface-variant hover:bg-surface-container"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        edit
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteGrade(grade)}
                      aria-label={`Eliminar calificación ${grade.nombre}`}
                      className="inline-flex items-center justify-center w-8 h-8 rounded text-error hover:bg-error-container"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {confirmDeleteGrade && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-grade-title"
        >
          <div className="w-full max-w-md bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-4">
            <h2 id="delete-grade-title" className="font-headline text-headline-md text-on-surface">
              ¿Eliminar calificación?
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Se eliminará <strong>{confirmDeleteGrade.nombre}</strong> ({formatNota(confirmDeleteGrade.nota)}) y se recalcularán tus promedios.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteGrade(null)}
                className="px-4 py-2 rounded bg-surface text-on-surface border border-outline-variant hover:bg-surface-container font-label text-label-lg"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteGrade(confirmDeleteGrade.id);
                  setConfirmDeleteGrade(null);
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
