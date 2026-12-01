import type {
  AnioEscolar,
  Asignatura,
  AsignaturaPeriodo,
  Calificacion,
  MetodoRedondeo,
  Periodo,
} from '../types';
import {
  calcularPromedioAnualAsignatura,
  calcularPromedioGeneralAnual,
  formatNotaCompact,
} from './calculations';

export type Decreto67VisualState = 'cumple' | 'riesgo' | 'insuficiente';

export interface AsignaturaEvaluacionDecreto67 {
  id: string;
  nombre: string;
  color: string;
  promedio: number | null;
  incide_promocion: boolean;
  aprobada: boolean | null;
}

export interface Decreto67Evaluation {
  visualState: Decreto67VisualState;
  esProyeccion: boolean;
  periodosPendientes: number;
  tituloEstado: string;
  badgeTexto: string;
  explicacion: string;
  promedioGeneralAnual: number | null;
  aprobadasCount: number;
  reprobadasIncidentes: Array<{ id: string; nombre: string; promedio: number }>;
  noIncidentesCount: number;
  asistenciaPorcentaje: number;
  asistenciaCumple: boolean;
  todasAsignaturasConfirmadas: boolean;
  detalleAsignaturas: AsignaturaEvaluacionDecreto67[];
}

export function evaluarDecreto67(params: {
  anioEscolar: AnioEscolar;
  periodos: Periodo[];
  asignaturas: Asignatura[];
  asignaturaPeriodos?: AsignaturaPeriodo[];
  calificaciones: Calificacion[];
  metodoRedondeo?: MetodoRedondeo;
}): Decreto67Evaluation {
  const {
    anioEscolar,
    periodos,
    asignaturas,
    asignaturaPeriodos = [],
    calificaciones,
    metodoRedondeo = 'estandar',
  } = params;

  const periodosAnio = periodos.filter((p) => p.anio_escolar_id === anioEscolar.id);
  const asignaturasAnio = asignaturas.filter((a) => a.anio_escolar_id === anioEscolar.id);

  const detalleAsignaturas: AsignaturaEvaluacionDecreto67[] = asignaturasAnio.map((asig) => {
    const anual = calcularPromedioAnualAsignatura(
      asig.id,
      periodosAnio,
      calificaciones,
      metodoRedondeo,
      asignaturaPeriodos
    );
    return {
      id: asig.id,
      nombre: asig.nombre,
      color: asig.color,
      promedio: anual.promedio,
      incide_promocion: asig.incide_promocion,
      aprobada: anual.promedio === null ? null : anual.promedio >= 4.0,
    };
  });

  const incidentes = detalleAsignaturas.filter((d) => d.incide_promocion);
  const noIncidentesCount = detalleAsignaturas.filter((d) => !d.incide_promocion).length;
  const incidentesConNota = incidentes.filter(
    (d): d is AsignaturaEvaluacionDecreto67 & { promedio: number } => d.promedio !== null
  );

  const reprobadasIncidentes = incidentesConNota
    .filter((d) => d.promedio < 4.0)
    .map((d) => ({ id: d.id, nombre: d.nombre, promedio: d.promedio }));

  const aprobadasCount = incidentesConNota.filter((d) => d.promedio >= 4.0).length;

  const generalResult = calcularPromedioGeneralAnual(
    asignaturasAnio,
    periodosAnio,
    calificaciones,
    metodoRedondeo,
    asignaturaPeriodos,
    true
  );

  const periodosPendientes = periodosAnio.filter((p) => {
    if (!p.cerrado) return true;
    const tieneNotas = calificaciones.some((c) => c.periodo_id === p.id);
    return !tieneNotas;
  }).length;

  const esProyeccion = periodosPendientes > 0 || generalResult.esParcial;
  const asistenciaPorcentaje = anioEscolar.porcentaje_asistencia;
  const asistenciaCumple = asistenciaPorcentaje >= 85;
  const todasAsignaturasConfirmadas = anioEscolar.todas_asignaturas_confirmadas;

  // Insufficient info check
  if (
    incidentesConNota.length === 0 ||
    !todasAsignaturasConfirmadas ||
    incidentesConNota.length < incidentes.length
  ) {
    const faltantes: string[] = [];
    if (!todasAsignaturasConfirmadas) {
      faltantes.push('confirmar que registraste todas las asignaturas de tu plan de estudios');
    }
    if (incidentesConNota.length === 0) {
      faltantes.push('registrar calificaciones en tus asignaturas incidentes');
    } else if (incidentesConNota.length < incidentes.length) {
      const sinNota = incidentes.length - incidentesConNota.length;
      faltantes.push(`registrar notas en ${sinNota} asignatura(s) que aún figuran "Sin calificaciones"`);
    }

    return {
      visualState: 'insuficiente',
      esProyeccion: true,
      periodosPendientes,
      tituloEstado: 'Información insuficiente',
      badgeTexto: 'Por completar',
      explicacion: `Para emitir una proyección completa según el Decreto 67, falta ${faltantes.join(' y ')}.`,
      promedioGeneralAnual: generalResult.promedio,
      aprobadasCount,
      reprobadasIncidentes,
      noIncidentesCount,
      asistenciaPorcentaje,
      asistenciaCumple,
      todasAsignaturasConfirmadas,
      detalleAsignaturas,
    };
  }

  const promGeneral = generalResult.promedio ?? 0;
  const promStr = formatNotaCompact(generalResult.promedio);
  const reprobadasCount = reprobadasIncidentes.length;

  let criterioNotasCumple = false;
  if (reprobadasCount === 0) {
    criterioNotasCumple = promGeneral >= 4.0;
  } else if (reprobadasCount === 1) {
    criterioNotasCumple = promGeneral >= 4.5;
  } else if (reprobadasCount === 2) {
    criterioNotasCumple = promGeneral >= 5.0;
  } else {
    criterioNotasCumple = false;
  }

  const cumpleTodo = asistenciaCumple && criterioNotasCumple;
  const prefijo = esProyeccion ? 'Proyección: ' : '';

  if (cumpleTodo) {
    let explicacion = '';
    if (reprobadasCount === 0) {
      explicacion = `Cumples con los criterios generales de promoción: apruebas todas las asignaturas incidentes con promedio general anual ${esProyeccion ? 'proyectado ' : ''}de ${promStr} y tu asistencia (${asistenciaPorcentaje}%) alcanza o supera el 85% requerido.`;
    } else if (reprobadasCount === 1) {
      const r = reprobadasIncidentes[0];
      explicacion = `Cumples con los criterios generales de promoción: aunque presentas 1 asignatura reprobada (${r.nombre}, ${formatNotaCompact(r.promedio)}), tu promedio general anual ${esProyeccion ? 'proyectado ' : ''}(${promStr}) es igual o superior a 4,5 y tu asistencia (${asistenciaPorcentaje}%) supera el mínimo de 85%.`;
    } else {
      const nombres = reprobadasIncidentes
        .map((r) => `${r.nombre} (${formatNotaCompact(r.promedio)})`)
        .join(' y ');
      explicacion = `Cumples con los criterios generales de promoción: aunque presentas 2 asignaturas reprobadas (${nombres}), tu promedio general anual ${esProyeccion ? 'proyectado ' : ''}(${promStr}) es igual o superior a 5,0 y tu asistencia (${asistenciaPorcentaje}%) supera el mínimo de 85%.`;
    }

    return {
      visualState: 'cumple',
      esProyeccion,
      periodosPendientes,
      tituloEstado: `${prefijo}Cumple criterios generales de promoción`,
      badgeTexto: esProyeccion ? 'Proyección favorable' : 'Cumple Decreto 67',
      explicacion,
      promedioGeneralAnual: generalResult.promedio,
      aprobadasCount,
      reprobadasIncidentes,
      noIncidentesCount,
      asistenciaPorcentaje,
      asistenciaCumple,
      todasAsignaturasConfirmadas,
      detalleAsignaturas,
    };
  }

  // En riesgo académico (never declare definitive retention; reference Art. 10 & 11)
  const motivos: string[] = [];
  if (!asistenciaCumple) {
    motivos.push(`tu asistencia (${asistenciaPorcentaje}%) se encuentra bajo el 85% exigido`);
  }
  if (!criterioNotasCumple) {
    if (reprobadasCount === 1) {
      motivos.push(
        `con 1 asignatura reprobada se requiere promedio general anual mínimo de 4,5 (actual: ${promStr})`
      );
    } else if (reprobadasCount === 2) {
      motivos.push(
        `con 2 asignaturas reprobadas se requiere promedio general anual mínimo de 5,0 (actual: ${promStr})`
      );
    } else if (reprobadasCount >= 3) {
      motivos.push(
        `registras ${reprobadasCount} asignaturas bajo 4,0 (el criterio general de promoción directa exige máximo 2 asignaturas reprobadas con promedio ≥ 5,0)`
      );
    } else {
      motivos.push(`el promedio general actual (${promStr}) es inferior a 4,0`);
    }
  }

  return {
    visualState: 'riesgo',
    esProyeccion,
    periodosPendientes,
    tituloEstado: `${prefijo}En riesgo académico, requiere revisión`,
    badgeTexto: esProyeccion ? 'Proyección en riesgo' : 'Requiere revisión',
    explicacion: `No se cumplen todos los criterios generales de promoción directa porque ${motivos.join(' y ')}. Conforme a los artículos 10 y 11 del Decreto 67, el establecimiento debe realizar un análisis pedagógico y psicosocial antes de cualquier decisión.`,
    promedioGeneralAnual: generalResult.promedio,
    aprobadasCount,
    reprobadasIncidentes,
    noIncidentesCount,
    asistenciaPorcentaje,
    asistenciaCumple,
    todasAsignaturasConfirmadas,
    detalleAsignaturas,
  };
}
