import type {
  AnioEscolar,
  Asignatura,
  AsignaturaPeriodo,
  Calificacion,
  MetodoRedondeo,
  Periodo,
} from '../types';
import {
  applyRounding,
  calcularPromedioAnualAsignatura,
  calcularPromedioPeriodo,
} from './calculations';
import { evaluarDecreto67, type Decreto67Evaluation } from './decreto67';

export interface EvaluacionPendienteInput {
  nombre: string;
  ponderacion: number; // relative weight or percentage among total
}

export interface NotaNecesariaResult {
  notaNecesaria: number; // unrounded exact requirement
  notaMostrar: number; // rounded 1 decimal, clamped min 1.0
  alcanzable: boolean;
  metaSuperada: boolean;
  exigente: boolean;
  notasPorEvaluacion: Array<{ nombre: string; ponderacion: number; nota: number }>;
  mensaje: string;
}

/**
 * Calcula qué nota promedio se necesita en las evaluaciones pendientes
 * para alcanzar un promedio objetivo en un período dado.
 *
 * Modelo matemático:
 * - Si hay evaluaciones existentes con suma de ponderaciones W_exist (ej. 60%)
 *   y las evaluaciones pendientes tienen suma de ponderaciones W_pend (ej. 40%):
 *   Prom_final = (Sum_exist(nota_i * w_i) + nota_req * W_pend) / (W_exist + W_pend)
 *   => nota_req = (objetivo * (W_exist + W_pend) - Sum_exist) / W_pend
 * - Si no hay notas existentes, nota_req = objetivo.
 */
export function calcularNotaNecesariaPeriodo(params: {
  calificacionesExistentes: Array<{ nota: number; ponderacion: number }>;
  promedioObjetivo: number;
  evaluacionesPendientes: EvaluacionPendienteInput[];
  metodoRedondeo?: MetodoRedondeo;
}): NotaNecesariaResult {
  const {
    calificacionesExistentes,
    promedioObjetivo,
    evaluacionesPendientes,
    metodoRedondeo = 'estandar',
  } = params;

  const objetivo = Math.min(7.0, Math.max(1.0, promedioObjetivo));
  const pendientesValidas =
    evaluacionesPendientes.length > 0
      ? evaluacionesPendientes.map((e, i) => ({
          nombre: e.nombre || `Eval. ${i + 1}`,
          ponderacion: e.ponderacion > 0 ? e.ponderacion : 20,
        }))
      : [{ nombre: 'Eval. 1', ponderacion: 25 }];

  const sumWeightPend = pendientesValidas.reduce((acc, p) => acc + p.ponderacion, 0);

  let notaExacta = objetivo;
  if (calificacionesExistentes.length > 0) {
    const sumWeightExist = calificacionesExistentes.reduce(
      (acc, c) => acc + (c.ponderacion > 0 ? c.ponderacion : 1),
      0
    );
    const weightedExist = calificacionesExistentes.reduce(
      (acc, c) => acc + c.nota * (c.ponderacion > 0 ? c.ponderacion : 1),
      0
    );
    const totalWeight = sumWeightExist + sumWeightPend;
    notaExacta = (objetivo * totalWeight - weightedExist) / sumWeightPend;
  }

  const metaSuperada = notaExacta <= 1.0;
  const alcanzable = notaExacta <= 7.0 + 1e-9;
  const clamped = Math.max(1.0, notaExacta);
  const notaMostrar = applyRounding(clamped, metodoRedondeo);
  const exigente = alcanzable && notaMostrar >= 6.0;

  let mensaje = '';
  if (!alcanzable) {
    mensaje = `Con las ponderaciones ingresadas necesitarías un ${notaMostrar.toFixed(1).replace('.', ',')}, lo cual supera la nota máxima (7,0). Matemáticamente no es alcanzable bajo estas condiciones.`;
  } else if (metaSuperada) {
    mensaje = 'Incluso obteniendo un 1,0 en las evaluaciones pendientes cumplirías tu meta.';
  } else if (exigente) {
    mensaje = `Meta exigente: debes promediar ${notaMostrar.toFixed(1).replace('.', ',')} en las evaluaciones pendientes.`;
  } else {
    mensaje = `Meta alcanzable: necesitas promediar ${notaMostrar.toFixed(1).replace('.', ',')} en las evaluaciones pendientes.`;
  }

  return {
    notaNecesaria: notaExacta,
    notaMostrar,
    alcanzable,
    metaSuperada,
    exigente,
    notasPorEvaluacion: pendientesValidas.map((p) => ({
      nombre: p.nombre,
      ponderacion: p.ponderacion,
      nota: notaMostrar,
    })),
    mensaje,
  };
}

export interface SimulacionNotaHipotetica {
  asignaturaId: string;
  periodoId: string;
  nombre: string;
  nota: number; // 1.0 - 7.0
  ponderacion: number; // 1 - 100
}

export interface ComparacionSituacionAcademica {
  actual: Decreto67Evaluation;
  simulada: Decreto67Evaluation;
  diferenciaPromedioGeneral: number;
  cambiosPorAsignatura: Array<{
    asignaturaId: string;
    nombre: string;
    color: string;
    promedioActual: number | null;
    promedioSimulado: number | null;
  }>;
}

/**
 * Simula múltiples calificaciones hipotéticas en distintas asignaturas simultáneamente
 * sin modificar el arreglo real de calificaciones.
 */
export function simularEscenarioMultiple(params: {
  anioEscolar: AnioEscolar;
  periodos: Periodo[];
  asignaturas: Asignatura[];
  asignaturaPeriodos?: AsignaturaPeriodo[];
  calificacionesReales: Calificacion[];
  notasHipoteticas: SimulacionNotaHipotetica[];
  metodoRedondeo?: MetodoRedondeo;
}): ComparacionSituacionAcademica {
  const {
    anioEscolar,
    periodos,
    asignaturas,
    asignaturaPeriodos = [],
    calificacionesReales,
    notasHipoteticas,
    metodoRedondeo = 'estandar',
  } = params;

  const actual = evaluarDecreto67({
    anioEscolar,
    periodos,
    asignaturas,
    asignaturaPeriodos,
    calificaciones: calificacionesReales,
    metodoRedondeo,
  });

  const calificacionesSimuladas: Calificacion[] = [
    ...calificacionesReales,
    ...notasHipoteticas.map((h, idx) => ({
      id: `sim-hyp-${idx}`,
      asignatura_id: h.asignaturaId,
      periodo_id: h.periodoId,
      nombre: h.nombre || `Simulación ${idx + 1}`,
      nota: Math.min(7.0, Math.max(1.0, h.nota)),
      fecha: new Date().toISOString().slice(0, 10),
      ponderacion: Math.max(1, h.ponderacion),
    })),
  ];

  const simulada = evaluarDecreto67({
    anioEscolar,
    periodos,
    asignaturas,
    asignaturaPeriodos,
    calificaciones: calificacionesSimuladas,
    metodoRedondeo,
  });

  const cambiosPorAsignatura = asignaturas
    .filter((a) => a.anio_escolar_id === anioEscolar.id)
    .map((a) => {
      const act = actual.detalleAsignaturas.find((d) => d.id === a.id)?.promedio ?? null;
      const sim = simulada.detalleAsignaturas.find((d) => d.id === a.id)?.promedio ?? null;
      return {
        asignaturaId: a.id,
        nombre: a.nombre,
        color: a.color,
        promedioActual: act,
        promedioSimulado: sim,
      };
    });

  const diff =
    simulada.promedioGeneralAnual !== null && actual.promedioGeneralAnual !== null
      ? applyRounding(simulada.promedioGeneralAnual - actual.promedioGeneralAnual, 'estandar')
      : 0;

  return {
    actual,
    simulada,
    diferenciaPromedioGeneral: diff,
    cambiosPorAsignatura,
  };
}

export interface RecomendacionMejora {
  asignaturaId: string;
  nombre: string;
  promedioActual: number;
  prioridad: 'alta' | 'media';
  razon: string;
}

/**
 * Identifica en qué asignaturas debería mejorar el estudiante para cumplir
 * los criterios generales de promoción del Decreto 67.
 */
export function recomendarAsignaturasAMejorar(
  evaluacion: Decreto67Evaluation
): RecomendacionMejora[] {
  const incidentes = evaluacion.detalleAsignaturas.filter(
    (d) => d.incide_promocion && d.promedio !== null
  );

  const reprobadas = incidentes
    .filter((d) => (d.promedio as number) < 4.0)
    .sort((a, b) => (b.promedio as number) - (a.promedio as number)); // Closest to 4.0 first

  const alLimite = incidentes
    .filter((d) => (d.promedio as number) >= 4.0 && (d.promedio as number) < 4.8)
    .sort((a, b) => (a.promedio as number) - (b.promedio as number));

  const recomendaciones: RecomendacionMejora[] = [];

  for (const r of reprobadas) {
    const prom = r.promedio as number;
    const falta = applyRounding(4.0 - prom, 'estandar');
    recomendaciones.push({
      asignaturaId: r.id,
      nombre: r.nombre,
      promedioActual: prom,
      prioridad: 'alta',
      razon: `Está reprobada (faltan ${falta.toFixed(1).replace('.', ',')} décimas para el 4,0). Subirla reduce tus ramos reprobados.`,
    });
  }

  if (evaluacion.visualState !== 'cumple' || reprobadas.length > 0) {
    for (const a of alLimite) {
      const prom = a.promedio as number;
      recomendaciones.push({
        asignaturaId: a.id,
        nombre: a.nombre,
        promedioActual: prom,
        prioridad: 'media',
        razon: 'Está cerca del límite (4,0–4,7). Mejorarla ayuda a subir tu promedio general anual.',
      });
    }
  }

  return recomendaciones;
}

/**
 * Calcula qué promedio uniforme deberían alcanzar las asignaturas seleccionadas (o todas)
 * para llegar a un promedio general objetivo (ej. 4,5 o 5,0).
 */
export function calcularMetaPromedioGeneral(params: {
  asignaturas: Asignatura[];
  periodos: Periodo[];
  calificaciones: Calificacion[];
  asignaturaPeriodos?: AsignaturaPeriodo[];
  objetivoGeneral: number; // e.g. 4.5 or 5.0
  metodoRedondeo?: MetodoRedondeo;
}): {
  promedioActual: number | null;
  objetivoGeneral: number;
  yaCumplido: boolean;
  alcanzable: boolean;
  puntosFaltantesPorRamo: number;
  sugerencias: Array<{ asignaturaId: string; nombre: string; actual: number; metaSugerida: number }>;
} {
  const {
    asignaturas,
    periodos,
    calificaciones,
    asignaturaPeriodos = [],
    objetivoGeneral,
    metodoRedondeo = 'estandar',
  } = params;

  const incidentes = asignaturas.filter((a) => a.incide_promocion);
  const actuales = incidentes
    .map((a) => ({
      asignaturaId: a.id,
      nombre: a.nombre,
      actual: calcularPromedioAnualAsignatura(
        a.id,
        periodos,
        calificaciones,
        metodoRedondeo,
        asignaturaPeriodos
      ).promedio,
    }))
    .filter((item): item is { asignaturaId: string; nombre: string; actual: number } => item.actual !== null);

  if (actuales.length === 0) {
    return {
      promedioActual: null,
      objetivoGeneral,
      yaCumplido: false,
      alcanzable: true,
      puntosFaltantesPorRamo: 0,
      sugerencias: [],
    };
  }

  const sumActual = actuales.reduce((acc, a) => acc + a.actual, 0);
  const promActual = applyRounding(sumActual / actuales.length, metodoRedondeo);

  if (promActual >= objetivoGeneral) {
    return {
      promedioActual: promActual,
      objetivoGeneral,
      yaCumplido: true,
      alcanzable: true,
      puntosFaltantesPorRamo: 0,
      sugerencias: [],
    };
  }

  const deficitTotal = objetivoGeneral * actuales.length - sumActual;
  const deltaPorRamo = deficitTotal / actuales.length;

  // Distribute required boost primarily on lowest-scoring subjects (capped at 7.0)
  const sorted = [...actuales].sort((a, b) => a.actual - b.actual);
  let remainingDeficit = deficitTotal;
  const sugerencias: Array<{
    asignaturaId: string;
    nombre: string;
    actual: number;
    metaSugerida: number;
  }> = [];

  for (const item of sorted) {
    if (remainingDeficit <= 0.01) break;
    const maxHeadroom = 7.0 - item.actual;
    if (maxHeadroom <= 0) continue;
    const boost = Math.min(maxHeadroom, remainingDeficit);
    remainingDeficit -= boost;
    sugerencias.push({
      asignaturaId: item.asignaturaId,
      nombre: item.nombre,
      actual: item.actual,
      metaSugerida: applyRounding(Math.min(7.0, item.actual + boost), metodoRedondeo),
    });
  }

  return {
    promedioActual: promActual,
    objetivoGeneral,
    yaCumplido: false,
    alcanzable: remainingDeficit <= 0.05,
    puntosFaltantesPorRamo: applyRounding(deltaPorRamo, metodoRedondeo),
    sugerencias,
  };
}

export function getSubjectPeriodSnapshot(
  asignaturaId: string,
  periodoId: string,
  calificaciones: Calificacion[],
  metodoRedondeo: MetodoRedondeo = 'estandar'
): { promedio: number | null; notas: Array<{ nota: number; ponderacion: number }> } {
  const notas = calificaciones
    .filter((c) => c.asignatura_id === asignaturaId && c.periodo_id === periodoId)
    .map((c) => ({ nota: c.nota, ponderacion: c.ponderacion }));

  return {
    promedio: calcularPromedioPeriodo(calificaciones, asignaturaId, periodoId, metodoRedondeo),
    notas,
  };
}
