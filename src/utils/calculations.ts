import type {
  AcademicRegimen,
  Asignatura,
  AsignaturaPeriodo,
  Calificacion,
  MetodoRedondeo,
  Periodo,
} from '../types';

export const SUBJECT_COLORS = [
  '#3525CD',
  '#15803D',
  '#B45309',
  '#0284C7',
  '#7C3AED',
  '#DB2777',
  '#0D9488',
  '#475569',
];

const NON_PROMOTION_KEYWORDS = ['religion', 'religión', 'orientacion', 'orientación', 'consejo de curso'];

export function doesSubjectImpactPromotionByName(nombre: string): boolean {
  const lower = nombre.trim().toLowerCase();
  return !NON_PROMOTION_KEYWORDS.some((kw) => lower.includes(kw));
}

export function applyRounding(value: number, metodo: MetodoRedondeo = 'estandar'): number {
  const epsilon = 1e-9;
  if (metodo === 'truncar') {
    return Math.floor((value + epsilon) * 10) / 10;
  }
  return Math.round((value + epsilon) * 10) / 10;
}

export function formatNota(value: number | null): string {
  if (value === null || Number.isNaN(value)) return 'Sin calificaciones';
  return value.toFixed(1).replace('.', ',');
}

export function formatNotaCompact(value: number | null): string {
  if (value === null || Number.isNaN(value)) return '—';
  return value.toFixed(1).replace('.', ',');
}

export function formatFechaCL(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function parseNotaInput(raw: string): number | null {
  const cleaned = raw.trim().replace(',', '.');
  if (!cleaned) return null;
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
  const num = Number(cleaned);
  if (Number.isNaN(num) || num < 1.0 || num > 7.0) return null;
  return Math.round(num * 10) / 10;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ES';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function generarPeriodosParaRegimen(
  anioEscolarId: string,
  regimen: AcademicRegimen,
  idPrefix: string
): Periodo[] {
  if (regimen === 'trimestral') {
    return [
      {
        id: `${idPrefix}-p1`,
        anio_escolar_id: anioEscolarId,
        numero: 1,
        nombre: '1° Trimestre',
        nombre_corto: '1° Trim',
        ponderacion: 33.3,
        cerrado: false,
      },
      {
        id: `${idPrefix}-p2`,
        anio_escolar_id: anioEscolarId,
        numero: 2,
        nombre: '2° Trimestre',
        nombre_corto: '2° Trim',
        ponderacion: 33.3,
        cerrado: false,
      },
      {
        id: `${idPrefix}-p3`,
        anio_escolar_id: anioEscolarId,
        numero: 3,
        nombre: '3° Trimestre',
        nombre_corto: '3° Trim',
        ponderacion: 33.4,
        cerrado: false,
      },
    ];
  }

  return [
    {
      id: `${idPrefix}-p1`,
      anio_escolar_id: anioEscolarId,
      numero: 1,
      nombre: '1° Semestre',
      nombre_corto: '1° Sem',
      ponderacion: 50,
      cerrado: false,
    },
    {
      id: `${idPrefix}-p2`,
      anio_escolar_id: anioEscolarId,
      numero: 2,
      nombre: '2° Semestre',
      nombre_corto: '2° Sem',
      ponderacion: 50,
      cerrado: false,
    },
  ];
}

export function calcularPromedioAritmetico(
  notas: number[],
  metodoRedondeo: MetodoRedondeo = 'estandar'
): number | null {
  if (notas.length === 0) return null;
  const sum = notas.reduce((acc, n) => acc + n, 0);
  return applyRounding(sum / notas.length, metodoRedondeo);
}

export function calcularPromedioPonderado(
  items: Array<{ valor: number; ponderacion: number }>,
  metodoRedondeo: MetodoRedondeo = 'estandar'
): number | null {
  if (items.length === 0) return null;
  const totalWeight = items.reduce((acc, item) => acc + (item.ponderacion > 0 ? item.ponderacion : 0), 0);
  if (totalWeight <= 0) {
    return calcularPromedioAritmetico(
      items.map((i) => i.valor),
      metodoRedondeo
    );
  }
  const weightedSum = items.reduce((acc, item) => acc + item.valor * item.ponderacion, 0);
  return applyRounding(weightedSum / totalWeight, metodoRedondeo);
}

export function calcularPromedioPeriodo(
  calificaciones: Calificacion[],
  asignaturaId: string,
  periodoId: string,
  metodoRedondeo: MetodoRedondeo = 'estandar'
): number | null {
  const notasPeriodo = calificaciones.filter(
    (c) => c.asignatura_id === asignaturaId && c.periodo_id === periodoId
  );
  if (notasPeriodo.length === 0) return null;
  return calcularPromedioPonderado(
    notasPeriodo.map((c) => ({ valor: c.nota, ponderacion: c.ponderacion })),
    metodoRedondeo
  );
}

export function calcularPromedioSemestral(
  calificaciones: Calificacion[],
  asignaturaId: string,
  semestreId: string,
  metodoRedondeo: MetodoRedondeo = 'estandar'
): number | null {
  return calcularPromedioPeriodo(calificaciones, asignaturaId, semestreId, metodoRedondeo);
}

export function calcularPromedioTrimestral(
  calificaciones: Calificacion[],
  asignaturaId: string,
  trimestreId: string,
  metodoRedondeo: MetodoRedondeo = 'estandar'
): number | null {
  return calcularPromedioPeriodo(calificaciones, asignaturaId, trimestreId, metodoRedondeo);
}

export interface PromedioAnualResult {
  promedio: number | null;
  esParcial: boolean;
  esProyeccion: boolean;
  periodosConNotas: number;
  totalPeriodos: number;
}

export function calcularPromedioAnualAsignatura(
  asignaturaId: string,
  periodosAnio: Periodo[],
  calificaciones: Calificacion[],
  metodoRedondeo: MetodoRedondeo = 'estandar',
  asignaturaPeriodos: AsignaturaPeriodo[] = []
): PromedioAnualResult {
  const orderedPeriods = [...periodosAnio].sort((a, b) => a.numero - b.numero);
  const itemsConNota: Array<{ valor: number; ponderacion: number }> = [];

  for (const periodo of orderedPeriods) {
    const prom = calcularPromedioPeriodo(calificaciones, asignaturaId, periodo.id, metodoRedondeo);
    if (prom !== null) {
      const custom = asignaturaPeriodos.find(
        (ap) => ap.asignatura_id === asignaturaId && ap.periodo_id === periodo.id
      );
      const weight = custom?.ponderacion_custom ?? periodo.ponderacion;
      itemsConNota.push({ valor: prom, ponderacion: weight > 0 ? weight : 1 });
    }
  }

  const totalPeriodos = orderedPeriods.length;
  const periodosConNotas = itemsConNota.length;
  const hayPeriodosAbiertos = orderedPeriods.some((p) => !p.cerrado);
  const faltanPeriodos = periodosConNotas > 0 && periodosConNotas < totalPeriodos;

  const promedio = calcularPromedioPonderado(itemsConNota, metodoRedondeo);

  return {
    promedio,
    esParcial: periodosConNotas > 0 && (faltanPeriodos || hayPeriodosAbiertos),
    esProyeccion: faltanPeriodos || hayPeriodosAbiertos,
    periodosConNotas,
    totalPeriodos,
  };
}

export interface PromedioGeneralResult {
  promedio: number | null;
  esParcial: boolean;
  esProyeccion: boolean;
  asignaturasEvaluadas: number;
}

export function calcularPromedioGeneralPeriodo(
  asignaturas: Asignatura[],
  periodoId: string,
  calificaciones: Calificacion[],
  metodoRedondeo: MetodoRedondeo = 'estandar',
  soloIncidentesEnPromocion = true
): PromedioGeneralResult {
  const filtradas = soloIncidentesEnPromocion
    ? asignaturas.filter((a) => a.incide_promocion)
    : asignaturas;

  const promedios = filtradas
    .map((a) => calcularPromedioPeriodo(calificaciones, a.id, periodoId, metodoRedondeo))
    .filter((p): p is number => p !== null);

  return {
    promedio: calcularPromedioAritmetico(promedios, metodoRedondeo),
    esParcial: promedios.length > 0 && promedios.length < filtradas.length,
    esProyeccion: true,
    asignaturasEvaluadas: promedios.length,
  };
}

export function calcularPromedioGeneralAnual(
  asignaturas: Asignatura[],
  periodosAnio: Periodo[],
  calificaciones: Calificacion[],
  metodoRedondeo: MetodoRedondeo = 'estandar',
  asignaturaPeriodos: AsignaturaPeriodo[] = [],
  soloIncidentesEnPromocion = true
): PromedioGeneralResult {
  const filtradas = soloIncidentesEnPromocion
    ? asignaturas.filter((a) => a.incide_promocion)
    : asignaturas;

  const resultados = filtradas
    .map((a) =>
      calcularPromedioAnualAsignatura(
        a.id,
        periodosAnio,
        calificaciones,
        metodoRedondeo,
        asignaturaPeriodos
      )
    )
    .filter((r) => r.promedio !== null);

  const promedios = resultados.map((r) => r.promedio as number);
  const hayParcial = resultados.some((r) => r.esParcial);
  const hayProyeccion = resultados.some((r) => r.esProyeccion) || periodosAnio.some((p) => !p.cerrado);

  return {
    promedio: calcularPromedioAritmetico(promedios, metodoRedondeo),
    esParcial: hayParcial || (promedios.length > 0 && promedios.length < filtradas.length),
    esProyeccion: hayProyeccion,
    asignaturasEvaluadas: promedios.length,
  };
}

export type SubjectVisualStatus = 'approved' | 'warning' | 'failed' | 'empty';

export function getSubjectStatus(average: number | null): SubjectVisualStatus {
  if (average === null) return 'empty';
  if (average < 4.0) return 'failed';
  if (average < 4.5) return 'warning';
  return 'approved';
}

export function getAverageQualitativeBadge(average: number | null): {
  label: string;
  variant: 'success' | 'warning' | 'error' | 'neutral';
} {
  if (average === null) return { label: 'Sin notas', variant: 'neutral' };
  if (average >= 6.0) return { label: 'Excelente', variant: 'success' };
  if (average >= 5.0) return { label: 'Bueno', variant: 'success' };
  if (average >= 4.0) return { label: 'Suficiente', variant: 'warning' };
  return { label: 'Insuficiente', variant: 'error' };
}
