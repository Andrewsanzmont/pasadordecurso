import { describe, expect, it } from 'vitest';
import {
  applyRounding,
  calcularPromedioAnualAsignatura,
  calcularPromedioAritmetico,
  calcularPromedioGeneralAnual,
  calcularPromedioPeriodo,
  calcularPromedioPonderado,
  doesSubjectImpactPromotionByName,
  formatNota,
  generarPeriodosParaRegimen,
  parseNotaInput,
} from '../calculations';
import type { Asignatura, Calificacion, Periodo } from '../../types';

describe('Cálculos de promedios y escala chilena', () => {
  it('valida notas chilenas entre 1,0 y 7,0 con coma o punto decimal', () => {
    expect(parseNotaInput('6,2')).toBe(6.2);
    expect(parseNotaInput('4.0')).toBe(4.0);
    expect(parseNotaInput('1,0')).toBe(1.0);
    expect(parseNotaInput('7,0')).toBe(7.0);
    expect(parseNotaInput('0,9')).toBeNull();
    expect(parseNotaInput('7,1')).toBeNull();
    expect(parseNotaInput('abc')).toBeNull();
    expect(parseNotaInput('')).toBeNull();
  });

  it('aplica redondeo estándar o truncamiento según reglamento del colegio', () => {
    expect(applyRounding(5.55, 'estandar')).toBe(5.6);
    expect(applyRounding(5.54, 'estandar')).toBe(5.5);
    expect(applyRounding(5.59, 'truncar')).toBe(5.5);
    expect(applyRounding(3.99, 'truncar')).toBe(3.9);
  });

  it('calcula promedio aritmético y ponderado correctamente', () => {
    expect(calcularPromedioAritmetico([5.0, 6.0, 7.0])).toBe(6.0);
    expect(calcularPromedioAritmetico([])).toBeNull();

    // Ejemplo Matemática 2° Semestre: 6.1*30% + 3.8*20% + 6.4*20% + 5.8*30% = 5.61 -> 5.6
    const ponderado = calcularPromedioPonderado([
      { valor: 6.1, ponderacion: 30 },
      { valor: 3.8, ponderacion: 20 },
      { valor: 6.4, ponderacion: 20 },
      { valor: 5.8, ponderacion: 30 },
    ]);
    expect(ponderado).toBe(5.6);
  });

  it('muestra "Sin calificaciones" cuando una asignatura no tiene notas y nunca 0,0', () => {
    const prom = calcularPromedioPeriodo([], 'mat', 'p1');
    expect(prom).toBeNull();
    expect(formatNota(prom)).toBe('Sin calificaciones');
  });

  it('genera automáticamente 2 semestres o 3 trimestres según régimen', () => {
    const semestral = generarPeriodosParaRegimen('anio-1', 'semestral', 'pre');
    expect(semestral).toHaveLength(2);
    expect(semestral[0].ponderacion + semestral[1].ponderacion).toBe(100);

    const trimestral = generarPeriodosParaRegimen('anio-1', 'trimestral', 'pre');
    expect(trimestral).toHaveLength(3);
    expect(trimestral.reduce((acc, p) => acc + p.ponderacion, 0)).toBeCloseTo(100, 1);
  });

  it('calcula promedio anual por asignatura con ponderaciones de períodos personalizadas e identifica proyecciones', () => {
    const periodos: Periodo[] = [
      { id: 'p1', anio_escolar_id: 'a1', numero: 1, nombre: '1° Sem', nombre_corto: '1°S', ponderacion: 40, cerrado: true },
      { id: 'p2', anio_escolar_id: 'a1', numero: 2, nombre: '2° Sem', nombre_corto: '2°S', ponderacion: 60, cerrado: false },
    ];
    const notas: Calificacion[] = [
      { id: 'n1', asignatura_id: 'mat', periodo_id: 'p1', nombre: 'P1', nota: 5.0, fecha: '2026-05-01', ponderacion: 100 },
      { id: 'n2', asignatura_id: 'mat', periodo_id: 'p2', nombre: 'P2', nota: 6.0, fecha: '2026-10-01', ponderacion: 100 },
    ];

    const res = calcularPromedioAnualAsignatura('mat', periodos, notas, 'estandar');
    // 5.0*0.4 + 6.0*0.6 = 5.6
    expect(res.promedio).toBe(5.6);
    expect(res.esParcial).toBe(true);
    expect(res.esProyeccion).toBe(true);
  });

  it('excluye asignaturas no incidentes (Religión, Orientación, Consejo de Curso) del promedio general de promoción', () => {
    expect(doesSubjectImpactPromotionByName('Religión')).toBe(false);
    expect(doesSubjectImpactPromotionByName('Orientación')).toBe(false);
    expect(doesSubjectImpactPromotionByName('Consejo de Curso')).toBe(false);
    expect(doesSubjectImpactPromotionByName('Matemática')).toBe(true);

    const periodos: Periodo[] = [
      { id: 'p1', anio_escolar_id: 'a1', numero: 1, nombre: '1° Sem', nombre_corto: '1°S', ponderacion: 100, cerrado: true },
    ];
    const asignaturas: Asignatura[] = [
      { id: 'mat', anio_escolar_id: 'a1', nombre: 'Matemática', color: '#3525CD', incide_promocion: true },
      { id: 'rel', anio_escolar_id: 'a1', nombre: 'Religión', color: '#15803D', incide_promocion: false },
    ];
    const notas: Calificacion[] = [
      { id: 'n1', asignatura_id: 'mat', periodo_id: 'p1', nombre: 'P1', nota: 5.0, fecha: '2026-05-01', ponderacion: 100 },
      { id: 'n2', asignatura_id: 'rel', periodo_id: 'p1', nombre: 'P1', nota: 7.0, fecha: '2026-05-01', ponderacion: 100 },
    ];

    const general = calcularPromedioGeneralAnual(asignaturas, periodos, notas, 'estandar', [], true);
    expect(general.promedio).toBe(5.0);
  });
});
