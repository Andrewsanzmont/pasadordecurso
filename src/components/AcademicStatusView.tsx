import type {
  AnioEscolar,
  Asignatura,
  AsignaturaPeriodo,
  Calificacion,
  Colegio,
  Periodo,
} from '../types';
import { formatNotaCompact } from '../utils/calculations';
import { evaluarDecreto67 } from '../utils/decreto67';

interface AcademicStatusViewProps {
  colegio: Colegio;
  anioEscolar: AnioEscolar;
  aniosDisponibles: AnioEscolar[];
  periodos: Periodo[];
  asignaturas: Asignatura[];
  asignaturaPeriodos: AsignaturaPeriodo[];
  calificaciones: Calificacion[];
  onToggleConfirmPlan: (confirmed: boolean) => void;
  onSelectYear: (anioId: string) => void;
}

export function AcademicStatusView({
  colegio,
  anioEscolar,
  aniosDisponibles,
  periodos,
  asignaturas,
  asignaturaPeriodos,
  calificaciones,
  onToggleConfirmPlan,
  onSelectYear,
}: AcademicStatusViewProps) {
  const result = evaluarDecreto67({
    anioEscolar,
    periodos,
    asignaturas,
    asignaturaPeriodos,
    calificaciones,
    metodoRedondeo: colegio.metodo_redondeo,
  });

  // Verde (cumple) | Amarillo (riesgo) | Gris (insuficiente)
  const styleByState = {
    cumple: {
      border: 'border-success',
      iconBg: 'bg-success-container text-on-success-container',
      title: 'text-success',
      icon: 'check_circle',
    },
    riesgo: {
      border: 'border-warning',
      iconBg: 'bg-warning-container text-on-warning-container',
      title: 'text-warning',
      icon: 'warning',
    },
    insuficiente: {
      border: 'border-outline-variant',
      iconBg: 'bg-surface-container text-on-surface-variant',
      title: 'text-on-surface',
      icon: 'help',
    },
  }[result.visualState];

  return (
    <div className="max-w-4xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-headline-lg text-on-surface">Situación académica</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            {result.esProyeccion
              ? `Proyección referencial de tu año escolar ${anioEscolar.anio} (${anioEscolar.curso}) según Decreto 67.`
              : `Evaluación referencial del año escolar ${anioEscolar.anio} (${anioEscolar.curso}) según Decreto 67.`}
          </p>
        </div>

        {aniosDisponibles.length > 1 && (
          <select
            aria-label="Año escolar en situación académica"
            value={anioEscolar.id}
            onChange={(e) => onSelectYear(e.target.value)}
            className="self-start rounded border border-outline-variant bg-surface px-3 py-2 font-label text-label-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
          >
            {aniosDisponibles.map((a) => (
              <option key={a.id} value={a.id}>
                {a.anio} · {a.curso}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Decreto 67 Status Banner Card (Verde / Amarillo / Gris) */}
      <section className={`bg-surface border ${styleByState.border} rounded-md p-6 flex flex-col gap-4`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-md flex items-center justify-center shrink-0 ${styleByState.iconBg}`}
            >
              <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                {styleByState.icon}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-label-md text-on-surface-variant">
                {result.esProyeccion
                  ? 'Proyección estimada (períodos pendientes)'
                  : 'Estado estimado de promoción'}
              </span>
              <h2 className={`font-headline text-headline-md ${styleByState.title}`}>
                {result.tituloEstado}
              </h2>
            </div>
          </div>
          <span
            role="status"
            className={`self-start sm:self-center inline-flex items-center px-3 py-1 rounded-full ${styleByState.iconBg}`}
          >
            <span className="font-label text-label-md">{result.badgeTexto}</span>
          </span>
        </div>

        <p className="font-body text-body-md text-on-surface text-pretty max-w-prose">
          {result.explicacion}
        </p>

        {result.noIncidentesCount > 0 && (
          <p className="font-body text-body-sm text-on-surface-variant">
            Nota: {result.noIncidentesCount} asignatura(s) como Religión, Orientación o Consejo de Curso no inciden en la promoción escolar según el Decreto 67.
          </p>
        )}
      </section>

      {/* Curriculum Confirmation Card */}
      <section className="bg-surface border border-outline-variant rounded-md p-4 flex items-start gap-3">
        <input
          id="confirm-all-subjects"
          type="checkbox"
          checked={anioEscolar.todas_asignaturas_confirmadas}
          onChange={(e) => onToggleConfirmPlan(e.target.checked)}
          className="mt-1 rounded border-outline text-primary focus:ring-primary"
        />
        <label htmlFor="confirm-all-subjects" className="flex flex-col cursor-pointer">
          <span className="font-label text-label-lg text-on-surface">
            Confirmo que he registrado todas las asignaturas de mi plan de estudios
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            El Decreto 67 evalúa el total de asignaturas del plan de estudios vigente (excepto Religión, Orientación y Consejo de Curso).
          </span>
        </label>
      </section>

      {/* 4 Summary Metrics */}
      <section aria-label="Indicadores de promoción" className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <article className="bg-surface border border-outline-variant rounded-md p-4 md:p-5 flex flex-col gap-1 h-full">
          <span className="font-label text-label-md text-on-surface-variant">
            {result.esProyeccion ? 'Promedio proyectado' : 'Promedio anual'}
          </span>
          <p className="font-display text-display-lg-mobile md:text-display-lg text-primary tabular-nums">
            {formatNotaCompact(result.promedioGeneralAnual)}
          </p>
          <span
            className={`font-body text-body-sm ${
              (result.promedioGeneralAnual ?? 0) >= 4.5 ? 'text-success' : 'text-on-surface-variant'
            }`}
          >
            {result.reprobadasIncidentes.length === 2
              ? 'Mín. 5,0 con 2 reprobadas'
              : result.reprobadasIncidentes.length === 1
                ? 'Sobre 4,5 requerido'
                : 'Mín. 4,0 requerido'}
          </span>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-4 md:p-5 flex flex-col gap-1 h-full">
          <span className="font-label text-label-md text-on-surface-variant">Aprobadas</span>
          <p className="font-display text-display-lg-mobile md:text-display-lg text-success tabular-nums">
            {result.aprobadasCount}
          </p>
          <span className="font-body text-body-sm text-on-surface-variant">Nota ≥ 4,0</span>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-4 md:p-5 flex flex-col gap-1 h-full">
          <span className="font-label text-label-md text-on-surface-variant">Reprobadas</span>
          <p
            className={`font-display text-display-lg-mobile md:text-display-lg tabular-nums ${
              result.reprobadasIncidentes.length > 0 ? 'text-error' : 'text-success'
            }`}
          >
            {result.reprobadasIncidentes.length}
          </p>
          <span
            className={`font-body text-body-sm ${
              result.reprobadasIncidentes.length > 0 ? 'text-error' : 'text-on-surface-variant'
            }`}
          >
            {result.reprobadasIncidentes.length === 0
              ? 'Ninguna bajo 4,0'
              : result.reprobadasIncidentes
                  .map((f) => `${f.nombre} (${formatNotaCompact(f.promedio)})`)
                  .join(', ')}
          </span>
        </article>

        <article className="bg-surface border border-outline-variant rounded-md p-4 md:p-5 flex flex-col gap-1 h-full">
          <span className="font-label text-label-md text-on-surface-variant">Asistencia</span>
          <p
            className={`font-display text-display-lg-mobile md:text-display-lg tabular-nums ${
              result.asistenciaCumple ? 'text-success' : 'text-warning'
            }`}
          >
            {result.asistenciaPorcentaje}%
          </p>
          <span className="font-body text-body-sm text-on-surface-variant">Mínimo 85%</span>
        </article>
      </section>

      {/* Official Disclaimer (Articles 10 & 11 Decreto 67) */}
      <section className="bg-surface-container rounded-md p-4 border border-outline-variant flex items-start gap-3">
        <span className="material-symbols-outlined text-[20px] text-on-surface-variant shrink-0 mt-0.5" aria-hidden="true">
          gavel
        </span>
        <p className="font-body text-body-sm text-on-surface-variant text-pretty">
          Este resultado es solo una estimación informativa basada en los criterios generales del Decreto 67 del Ministerio de Educación de Chile. Nunca constituye una declaración definitiva de repitencia: conforme a los artículos 10 y 11 del Decreto 67, la decisión final corresponde exclusivamente al establecimiento educacional tras el análisis pedagógico y de acompañamiento correspondiente.
        </p>
      </section>
    </div>
  );
}
