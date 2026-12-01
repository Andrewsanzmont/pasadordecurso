import { describe, expect, it } from 'vitest';
import {
  calcularMetaPromedioGeneral,
  calcularNotaNecesariaPeriodo,
  recomendarAsignaturasAMejorar,
  simularEscenarioMultiple,
} from '../simulator';
import { evaluarDecreto67 } from '../decreto67';
import type { AnioEscolar, Asignatura, Calificacion, Periodo } from '../../types';

describe('Simulador inteligente de calificaciones', () => {
  it('calcula exactamente la nota necesaria según ponderaciones existentes y pendientes', () => {
    // Tengo 3,5 con 50% del período; falta 50% y quiero promedio 4,0 -> necesito 4,5
    const res = calcularNotaNecesariaPeriodo({
      calificacionesExistentes: [{ nota: 3.5, ponderacion: 50 }],
      promedioObjetivo: 4.0,
      evaluacionesPendientes: [{ nombre: 'Examen final', ponderacion: 50 }],
    });
    expect(res.alcanzable).toBe(true);
    expect(res.notaMostrar).toBe(4.5);
  });

  it('informa cuando la meta es matemáticamente inalcanzable (> 7,0)', () => {
    // Tengo 2,0 en el 80% del ramo; falta 20% y quiero 4,0 -> (4.0*100 - 2.0*80)/20 = 12.0 (> 7.0)
    const res = calcularNotaNecesariaPeriodo({
      calificacionesExistentes: [{ nota: 2.0, ponderacion: 80 }],
      promedioObjetivo: 4.0,
      evaluacionesPendientes: [{ nombre: 'Última prueba', ponderacion: 20 }],
    });
    expect(res.alcanzable).toBe(false);
    expect(res.notaNecesaria).toBeGreaterThan(7.0);
    expect(res.mensaje).toContain('7,0');
  });

  it('simula múltiples notas en varias asignaturas sin alterar las notas reales', () => {
    const anioEscolar: AnioEscolar = {
      id: 'a1',
      perfil_id: 'u1',
      colegio_id: 'c1',
      anio: 2026,
      curso: '3° Medio',
      regimen: 'semestral',
      porcentaje_asistencia: 92,
      todas_asignaturas_confirmadas: true,
    };
    const periodos: Periodo[] = [
      { id: 'p1', anio_escolar_id: 'a1', numero: 1, nombre: '1° Sem', nombre_corto: '1°S', ponderacion: 100, cerrado: false },
    ];
    const asignaturas: Asignatura[] = [
      { id: 'fis', anio_escolar_id: 'a1', nombre: 'Física', color: '#BA1A1A', incide_promocion: true },
      { id: 'mat', anio_escolar_id: 'a1', nombre: 'Matemática', color: '#3525CD', incide_promocion: true },
    ];
    const reales: Calificacion[] = [
      { id: 'c1', asignatura_id: 'fis', periodo_id: 'p1', nombre: 'P1', nota: 3.5, fecha: '2026-09-01', ponderacion: 50 },
      { id: 'c2', asignatura_id: 'mat', periodo_id: 'p1', nombre: 'P1', nota: 5.0, fecha: '2026-09-01', ponderacion: 50 },
    ];

    const comp = simularEscenarioMultiple({
      anioEscolar,
      periodos,
      asignaturas,
      calificacionesReales: reales,
      notasHipoteticas: [
        { asignaturaId: 'fis', periodoId: 'p1', nombre: 'P2', nota: 5.5, ponderacion: 50 },
        { asignaturaId: 'mat', periodoId: 'p1', nombre: 'P2', nota: 6.0, ponderacion: 50 },
      ],
    });

    // Real grades unchanged
    expect(reales).toHaveLength(2);
    expect(comp.actual.reprobadasIncidentes).toHaveLength(1);
    expect(comp.simulada.reprobadasIncidentes).toHaveLength(0);
    expect(comp.simulada.promedioGeneralAnual).toBe(5.0);
  });

  it('recomienda asignaturas prioritarias y calcula metas para promedio general 4,5 / 5,0', () => {
    const anioEscolar: AnioEscolar = {
      id: 'a1',
      perfil_id: 'u1',
      colegio_id: 'c1',
      anio: 2026,
      curso: '3° Medio',
      regimen: 'semestral',
      porcentaje_asistencia: 92,
      todas_asignaturas_confirmadas: true,
    };
    const periodos: Periodo[] = [
      { id: 'p1', anio_escolar_id: 'a1', numero: 1, nombre: '1° Sem', nombre_corto: '1°S', ponderacion: 100, cerrado: true },
    ];
    const asignaturas: Asignatura[] = [
      { id: 'fis', anio_escolar_id: 'a1', nombre: 'Física', color: '#BA1A1A', incide_promocion: true },
      { id: 'qui', anio_escolar_id: 'a1', nombre: 'Química', color: '#B45309', incide_promocion: true },
    ];
    const notas: Calificacion[] = [
      { id: 'c1', asignatura_id: 'fis', periodo_id: 'p1', nombre: 'P1', nota: 3.6, fecha: '2026-09-01', ponderacion: 100 },
      { id: 'c2', asignatura_id: 'qui', periodo_id: 'p1', nombre: 'P1', nota: 4.4, fecha: '2026-09-01', ponderacion: 100 },
    ];

    const eval67 = evaluarDecreto67({ anioEscolar, periodos, asignaturas, calificaciones: notas });
    const recs = recomendarAsignaturasAMejorar(eval67);
    expect(recs[0].nombre).toBe('Física');
    expect(recs[0].prioridad).toBe('alta');

    const meta = calcularMetaPromedioGeneral({
      asignaturas,
      periodos,
      calificaciones: notas,
      objetivoGeneral: 5.0,
    });
    expect(meta.yaCumplido).toBe(false);
    expect(meta.alcanzable).toBe(true);
    expect(meta.sugerencias.length).toBeGreaterThan(0);
  });
});
