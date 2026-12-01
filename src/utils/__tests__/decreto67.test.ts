import { describe, expect, it } from 'vitest';
import { evaluarDecreto67 } from '../decreto67';
import type { AnioEscolar, Asignatura, Calificacion, Periodo } from '../../types';

function makeScenario(overrides?: {
  asistencia?: number;
  confirmadas?: boolean;
  cerrado?: boolean;
  notasPorRamo?: number[];
  incluirReligionReprobada?: boolean;
}) {
  const anioEscolar: AnioEscolar = {
    id: 'a1',
    perfil_id: 'u1',
    colegio_id: 'c1',
    anio: 2026,
    curso: '3° Medio B',
    regimen: 'semestral',
    porcentaje_asistencia: overrides?.asistencia ?? 92,
    todas_asignaturas_confirmadas: overrides?.confirmadas ?? true,
  };

  const periodos: Periodo[] = [
    {
      id: 'p1',
      anio_escolar_id: 'a1',
      numero: 1,
      nombre: '1° Semestre',
      nombre_corto: '1° Sem',
      ponderacion: 100,
      cerrado: overrides?.cerrado ?? true,
    },
  ];

  const notas = overrides?.notasPorRamo ?? [5.5, 5.5, 5.5, 5.5];
  const asignaturas: Asignatura[] = notas.map((_, idx) => ({
    id: `asig-${idx}`,
    anio_escolar_id: 'a1',
    nombre: `Ramo ${idx + 1}`,
    color: '#3525CD',
    incide_promocion: true,
  }));

  const calificaciones: Calificacion[] = notas.map((nota, idx) => ({
    id: `cal-${idx}`,
    asignatura_id: `asig-${idx}`,
    periodo_id: 'p1',
    nombre: 'Evaluación final',
    nota,
    fecha: '2026-11-15',
    ponderacion: 100,
  }));

  if (overrides?.incluirReligionReprobada) {
    asignaturas.push({
      id: 'rel',
      anio_escolar_id: 'a1',
      nombre: 'Religión',
      color: '#15803D',
      incide_promocion: false,
    });
    calificaciones.push({
      id: 'cal-rel',
      asignatura_id: 'rel',
      periodo_id: 'p1',
      nombre: 'Evaluación',
      nota: 3.0,
      fecha: '2026-11-15',
      ponderacion: 100,
    });
  }

  return { anioEscolar, periodos, asignaturas, calificaciones };
}

describe('Criterios de promoción Decreto 67', () => {
  it('aprueba con todas las asignaturas >= 4,0 y asistencia >= 85%', () => {
    const res = evaluarDecreto67(makeScenario({ notasPorRamo: [4.2, 5.0, 6.0, 4.0], asistencia: 85 }));
    expect(res.visualState).toBe('cumple');
    expect(res.reprobadasIncidentes).toHaveLength(0);
  });

  it('permite 1 reprobada si promedio general anual >= 4,5', () => {
    // (3.5 + 4.8 + 4.8 + 5.0) / 4 = 4.525 -> 4.5
    const cumple = evaluarDecreto67(makeScenario({ notasPorRamo: [3.5, 4.8, 4.8, 5.0] }));
    expect(cumple.visualState).toBe('cumple');
    expect(cumple.reprobadasIncidentes).toHaveLength(1);

    // (3.5 + 4.5 + 4.5 + 4.5) / 4 = 4.25 -> 4.3 (< 4.5)
    const riesgo = evaluarDecreto67(makeScenario({ notasPorRamo: [3.5, 4.5, 4.5, 4.5] }));
    expect(riesgo.visualState).toBe('riesgo');
  });

  it('permite 2 reprobadas solo si promedio general anual >= 5,0', () => {
    // (3.8 + 3.8 + 6.2 + 6.2) / 4 = 5.0
    const cumple = evaluarDecreto67(makeScenario({ notasPorRamo: [3.8, 3.8, 6.2, 6.2] }));
    expect(cumple.visualState).toBe('cumple');
    expect(cumple.reprobadasIncidentes).toHaveLength(2);

    // (3.8 + 3.8 + 5.5 + 5.5) / 4 = 4.65 -> 4.7 (< 5.0)
    const riesgo = evaluarDecreto67(makeScenario({ notasPorRamo: [3.8, 3.8, 5.5, 5.5] }));
    expect(riesgo.visualState).toBe('riesgo');
  });

  it('marca riesgo académico (y nunca repitencia definitiva) con 3 o más reprobadas', () => {
    const res = evaluarDecreto67(makeScenario({ notasPorRamo: [3.5, 3.6, 3.8, 7.0] }));
    expect(res.visualState).toBe('riesgo');
    expect(res.explicacion).toContain('artículos 10 y 11');
  });

  it('marca riesgo académico si la asistencia es menor al 85%', () => {
    const res = evaluarDecreto67(makeScenario({ asistencia: 82 }));
    expect(res.visualState).toBe('riesgo');
    expect(res.asistenciaCumple).toBe(false);
  });

  it('ignora Religión, Orientación y Consejo de Curso en el conteo de reprobadas', () => {
    const res = evaluarDecreto67(
      makeScenario({ notasPorRamo: [5.5, 5.5, 5.5, 5.5], incluirReligionReprobada: true })
    );
    expect(res.visualState).toBe('cumple');
    expect(res.reprobadasIncidentes).toHaveLength(0);
    expect(res.noIncidentesCount).toBe(1);
  });

  it('muestra estado gris "insuficiente" si falta confirmar el plan de estudios', () => {
    const res = evaluarDecreto67(makeScenario({ confirmadas: false }));
    expect(res.visualState).toBe('insuficiente');
  });

  it('marca el resultado como Proyección si existen períodos pendientes abiertos', () => {
    const res = evaluarDecreto67(makeScenario({ cerrado: false }));
    expect(res.esProyeccion).toBe(true);
    expect(res.tituloEstado).toContain('Proyección');
  });
});
