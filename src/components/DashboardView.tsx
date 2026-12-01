import type {
  AnioEscolar,
  AppRoute,
  Asignatura,
  AsignaturaPeriodo,
  Calificacion,
  Colegio,
  Perfil,
  PeriodScope,
  Periodo,
} from '../types';
import {
  calcularPromedioAnualAsignatura,
  calcularPromedioGeneralAnual,
  calcularPromedioGeneralPeriodo,
  calcularPromedioPeriodo,
  formatNota,
  formatNotaCompact,
  getAverageQualitativeBadge,
  getSubjectStatus,
} from '../utils/calculations';
import { evaluarDecreto67 } from '../utils/decreto67';

interface DashboardViewProps {
  perfil: Perfil;
  colegio: Colegio;
  anioEscolar: AnioEscolar;
  aniosDisponibles: AnioEscolar[];
  periodosAnio: Periodo[];
  asignaturasAnio: Asignatura[];
  asignaturaPeriodos: AsignaturaPeriodo[];
  calificaciones: Calificacion[];
  selectedScope: PeriodScope;
  onChangeScope: (scope: PeriodScope) => void;
  onChangeActiveYear: (anioId: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export function DashboardView({
  perfil,
  colegio,
  anioEscolar,
  aniosDisponibles,
  periodosAnio,
  asignaturasAnio,
  asignaturaPeriodos,
  calificaciones,
  selectedScope,
  onChangeScope,
  onChangeActiveYear,
  onNavigate,
}: DashboardViewProps) {
  const firstName = perfil.nombre.trim().split(/\s+/)[0] || 'Estudiante';
  const orderedPeriods = [...periodosAnio].sort((a, b) => a.numero - b.numero);

  const generalResult =
    selectedScope === 'annual'
      ? calcularPromedioGeneralAnual(
          asignaturasAnio,
          orderedPeriods,
          calificaciones,
          colegio.metodo_redondeo,
          asignaturaPeriodos,
          true
        )
      : calcularPromedioGeneralPeriodo(
          asignaturasAnio,
          selectedScope,
          calificaciones,
          colegio.metodo_redondeo,
          true
        );

  const qualBadge = getAverageQualitativeBadge(generalResult.promedio);
  const decreto = evaluarDecreto67({
    anioEscolar,
    periodos: orderedPeriods,
    asignaturas: asignaturasAnio,
    asignaturaPeriodos,
    calificaciones,
    metodoRedondeo: colegio.metodo_redondeo,
  });

  const subjectAverages = asignaturasAnio.map((asig) => {
    const avg =
      selectedScope === 'annual'
        ? calcularPromedioAnualAsignatura(
            asig.id,
            orderedPeriods,
            calificaciones,
            colegio.metodo_redondeo,
            asignaturaPeriodos
          ).promedio
        : calcularPromedioPeriodo(
            calificaciones,
            asig.id,
            selectedScope,
            colegio.metodo_redondeo
          );

    const count =
      selectedScope === 'annual'
        ? calificaciones.filter(
            (c) =>
              c.asignatura_id === asig.id && orderedPeriods.some((p) => p.id === c.periodo_id)
          ).length
        : calificaciones.filter(
            (c) => c.asignatura_id === asig.id && c.periodo_id === selectedScope
          ).length;

    return { asig, avg, count };
  });

  const passedCount = subjectAverages.filter((s) => s.avg !== null && s.avg >= 4.0).length;
  const failedCount = subjectAverages.filter((s) => s.avg !== null && s.avg < 4.0).length;

  const badgeColors: Record<'success' | 'warning' | 'error' | 'neutral', string> = {
    success: 'bg-success-container text-on-success-container',
    warning: 'bg-warning-container text-on-warning-container',
    error: 'bg-error-container text-on-error-container',
    neutral: 'bg-surface-container text-on-surface-variant',
  };

  const decretoBadgeColors = {
    cumple: 'bg-success-container text-on-success-container',
    riesgo: 'bg-warning-container text-on-warning-container',
    insuficiente: 'bg-surface-container text-on-surface-variant',
  }[decreto.visualState];

  const decretoIcon =
    decreto.visualState === 'cumple'
      ? 'check_circle'
      : decreto.visualState === 'riesgo'
        ? 'warning'
        : 'help';

  const defaultAddPeriodId =
    selectedScope === 'annual'
      ? orderedPeriods[orderedPeriods.length - 1]?.id
      : selectedScope;

  const previewSubjects = subjectAverages.slice(0, 5);

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      {/* Greeting + Year & Period Selector + Primary Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">¡Hola, {firstName}!</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {colegio.nombre} · {anioEscolar.curso} · Año escolar {anioEscolar.anio}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {aniosDisponibles.length > 1 && (
            <label className="flex items-center gap-2">
              <span className="sr-only">Año escolar</span>
              <select
                aria-label="Selector de año escolar"
                value={anioEscolar.id}
                onChange={(e) => onChangeActiveYear(e.target.value)}
                className="rounded border border-outline-variant bg-surface px-3 py-2 font-label text-label-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                {aniosDisponibles.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.anio} ({a.curso})
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="flex items-center gap-2">
            <span className="sr-only">Período académico</span>
            <select
              aria-label="Selector de período académico"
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
          </label>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'simulator' })}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded bg-surface text-primary border border-outline-variant hover:bg-primary-container transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              calculate
            </span>
            <span className="font-label text-label-lg">Simular notas</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigate({
                page: 'add-grade',
                subjectId: asignaturasAnio[0]?.id,
                periodId: defaultAddPeriodId,
                returnTo: 'dashboard',
              })
            }
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-secondary transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg">Agregar nota</span>
          </button>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <section aria-label="Resumen académico" className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <article className="bg-surface border border-outline-variant rounded-md p-4 md:p-5 flex flex-col justify-between gap-2 h-full">
          <div className="flex items-center justify-between gap-1">
            <span className="font-label text-label-md text-on-surface-variant">Promedio general</span>
            {generalResult.esParcial && (
              <span className="font-label text-label-sm text-outline">Parcial</span>
            )}
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-display text-display-lg-mobile md:text-display-lg text-primary tabular-nums">
              {formatNotaCompact(generalResult.promedio)}
            </p>
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full font-label text-label-sm ${badgeColors[qualBadge.variant]}`}
            >
              {qualBadge.label}
            </span>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-4 md:p-5 flex flex-col justify-between gap-2 h-full">
          <span className="font-label text-label-md text-on-surface-variant">Asistencia</span>
          <div className="flex items-center justify-between gap-2">
            <p
              className={`font-display text-display-lg-mobile md:text-display-lg tabular-nums ${
                anioEscolar.porcentaje_asistencia >= 85 ? 'text-success' : 'text-warning'
              }`}
            >
              {anioEscolar.porcentaje_asistencia}%
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">Mín. 85%</span>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-4 md:p-5 flex flex-col justify-between gap-2 h-full">
          <span className="font-label text-label-md text-on-surface-variant">Aprobadas / Reprob.</span>
          <div className="flex items-baseline justify-between gap-2">
            <p
              className={`font-display text-display-lg-mobile md:text-display-lg tabular-nums ${
                failedCount > 0 ? 'text-error' : 'text-success'
              }`}
            >
              {passedCount}
              <span className="text-headline-md text-on-surface-variant font-normal">
                /{failedCount}
              </span>
            </p>
            <span className="font-body text-body-sm text-on-surface-variant">
              {failedCount} {failedCount === 1 ? 'reprobada' : 'reprobadas'}
            </span>
          </div>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-4 md:p-5 flex flex-col justify-between gap-2 h-full">
          <span className="font-label text-label-md text-on-surface-variant">Estado estimado</span>
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'academic-status' })}
              className={`self-start inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${decretoBadgeColors}`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                {decretoIcon}
              </span>
              <span className="font-label text-label-md">{decreto.badgeTexto}</span>
            </button>
            <span className="font-body text-body-sm text-on-surface-variant">
              {decreto.esProyeccion ? 'Proyección Decreto 67' : 'Según Decreto 67'}
            </span>
          </div>
        </article>
      </section>

      {/* Summary List of Subjects */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-headline text-headline-md text-on-surface">Resumen de asignaturas</h2>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'subjects' })}
            className="font-label text-label-md text-primary hover:underline"
          >
            Ver todas
          </button>
        </div>

        <div className="bg-surface border border-outline-variant rounded-md divide-y divide-outline-variant">
          {previewSubjects.length === 0 ? (
            <div className="p-6 text-center flex flex-col items-center gap-2">
              <p className="font-body text-body-md text-on-surface-variant">
                Aún no tienes asignaturas inscritas en {anioEscolar.anio}.
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'subjects' })}
                className="font-label text-label-md text-primary hover:underline"
              >
                Agregar tu primera asignatura
              </button>
            </div>
          ) : (
            previewSubjects.map(({ asig, avg, count }) => {
              const status = getSubjectStatus(avg);

              const subtitleColor =
                status === 'failed'
                  ? 'text-error'
                  : status === 'warning'
                    ? 'text-warning'
                    : 'text-on-surface-variant';

              const subtitleText =
                count === 0
                  ? 'Sin calificaciones'
                  : status === 'failed'
                    ? `${count} ${count === 1 ? 'nota' : 'notas'} · Bajo 4,0`
                    : status === 'warning'
                      ? `${count} ${count === 1 ? 'nota' : 'notas'} · Al límite`
                      : `${count} ${count === 1 ? 'nota registrada' : 'notas registradas'}`;

              const avgColor =
                status === 'failed'
                  ? 'text-error'
                  : status === 'warning'
                    ? 'text-warning'
                    : status === 'approved'
                      ? 'text-success'
                      : 'text-outline';

              return (
                <button
                  key={asig.id}
                  type="button"
                  onClick={() => onNavigate({ page: 'subject-detail', subjectId: asig.id })}
                  className="w-full p-4 flex items-center justify-between gap-4 hover:bg-surface-container-low transition-colors duration-state-change ease-state-change text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: asig.color }}
                      aria-hidden="true"
                    />
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="font-title text-title-md text-on-surface truncate">
                        {asig.nombre}
                      </span>
                      <span className={`font-body text-body-sm ${subtitleColor}`}>{subtitleText}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span
                      className={`tabular-nums ${
                        avg === null
                          ? 'font-body text-body-sm text-outline'
                          : `font-headline text-headline-md ${avgColor}`
                      }`}
                    >
                      {avg === null ? 'Sin calificaciones' : formatNota(avg)}
                    </span>
                    <span className="material-symbols-outlined text-[20px] text-outline" aria-hidden="true">
                      chevron_right
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
