import type { AcademicDataset } from '../types';

const STORAGE_KEY = 'mi_promedio_dataset_v2';

export function createDemoDataset(): AcademicDataset {
  const perfilId = 'perfil-demo-1';
  const col1Id = 'col-1';
  const anio2026Id = 'anio-2026';
  const anio2025Id = 'anio-2025';

  return {
    authStatus: 'authenticated',
    perfil: {
      id: perfilId,
      nombre: 'Sofía Morales',
      correo: 'sofia.morales@estudiante.cl',
      colegio_activo_id: col1Id,
      anio_activo_id: anio2026Id,
    },
    colegios: [
      {
        id: col1Id,
        perfil_id: perfilId,
        nombre: 'Liceo Bicentenario de Providencia',
        metodo_redondeo: 'estandar',
      },
    ],
    aniosEscolares: [
      {
        id: anio2026Id,
        perfil_id: perfilId,
        colegio_id: col1Id,
        anio: 2026,
        curso: '3° Medio B',
        regimen: 'semestral',
        porcentaje_asistencia: 92,
        todas_asignaturas_confirmadas: true,
      },
      {
        id: anio2025Id,
        perfil_id: perfilId,
        colegio_id: col1Id,
        anio: 2025,
        curso: '2° Medio B',
        regimen: 'semestral',
        porcentaje_asistencia: 94,
        todas_asignaturas_confirmadas: true,
      },
    ],
    periodos: [
      // 2026
      {
        id: '2026-p1',
        anio_escolar_id: anio2026Id,
        numero: 1,
        nombre: '1° Semestre',
        nombre_corto: '1° Sem',
        ponderacion: 50,
        cerrado: true,
      },
      {
        id: '2026-p2',
        anio_escolar_id: anio2026Id,
        numero: 2,
        nombre: '2° Semestre',
        nombre_corto: '2° Sem',
        ponderacion: 50,
        cerrado: false,
      },
      // 2025 (Historical completed year)
      {
        id: '2025-p1',
        anio_escolar_id: anio2025Id,
        numero: 1,
        nombre: '1° Semestre',
        nombre_corto: '1° Sem',
        ponderacion: 50,
        cerrado: true,
      },
      {
        id: '2025-p2',
        anio_escolar_id: anio2025Id,
        numero: 2,
        nombre: '2° Semestre',
        nombre_corto: '2° Sem',
        ponderacion: 50,
        cerrado: true,
      },
    ],
    asignaturas: [
      // 2026 Subjects
      { id: 'mat-26', anio_escolar_id: anio2026Id, nombre: 'Matemática', color: '#3525CD', incide_promocion: true },
      { id: 'len-26', anio_escolar_id: anio2026Id, nombre: 'Lengua y Literatura', color: '#15803D', incide_promocion: true },
      { id: 'fis-26', anio_escolar_id: anio2026Id, nombre: 'Física', color: '#BA1A1A', incide_promocion: true },
      { id: 'qui-26', anio_escolar_id: anio2026Id, nombre: 'Química', color: '#B45309', incide_promocion: true },
      { id: 'ing-26', anio_escolar_id: anio2026Id, nombre: 'Inglés', color: '#0284C7', incide_promocion: true },
      { id: 'his-26', anio_escolar_id: anio2026Id, nombre: 'Historia y Geografía', color: '#7C3AED', incide_promocion: true },
      { id: 'ciu-26', anio_escolar_id: anio2026Id, nombre: 'Educación Ciudadana', color: '#0D9488', incide_promocion: true },
      // 2025 Historical Subjects
      { id: 'mat-25', anio_escolar_id: anio2025Id, nombre: 'Matemática', color: '#3525CD', incide_promocion: true },
      { id: 'len-25', anio_escolar_id: anio2025Id, nombre: 'Lengua y Literatura', color: '#15803D', incide_promocion: true },
      { id: 'bio-25', anio_escolar_id: anio2025Id, nombre: 'Biología', color: '#0D9488', incide_promocion: true },
      { id: 'his-25', anio_escolar_id: anio2025Id, nombre: 'Historia y Geografía', color: '#7C3AED', incide_promocion: true },
      { id: 'ing-25', anio_escolar_id: anio2025Id, nombre: 'Inglés', color: '#0284C7', incide_promocion: true },
    ],
    asignaturaPeriodos: [],
    calificaciones: [
      // Matemática 2026 - 2° Semestre (avg 5,6)
      { id: 'g-mat2-1', asignatura_id: 'mat-26', periodo_id: '2026-p2', nombre: 'Prueba Funciones Cuadráticas', nota: 6.1, fecha: '2026-08-18', ponderacion: 30, observacion: 'Buen desempeño en gráficos' },
      { id: 'g-mat2-2', asignatura_id: 'mat-26', periodo_id: '2026-p2', nombre: 'Control Geometría Analítica', nota: 3.8, fecha: '2026-09-09', ponderacion: 20, observacion: 'Repasar distancia entre rectas' },
      { id: 'g-mat2-3', asignatura_id: 'mat-26', periodo_id: '2026-p2', nombre: 'Trabajo Probabilidades', nota: 6.4, fecha: '2026-10-05', ponderacion: 20 },
      { id: 'g-mat2-4', asignatura_id: 'mat-26', periodo_id: '2026-p2', nombre: 'Prueba Números Complejos', nota: 5.8, fecha: '2026-11-12', ponderacion: 30 },
      // Matemática 2026 - 1° Semestre (avg 6,0 -> anual 5,8)
      { id: 'g-mat1-1', asignatura_id: 'mat-26', periodo_id: '2026-p1', nombre: 'Prueba Raíces y Potencias', nota: 6.2, fecha: '2026-04-14', ponderacion: 35 },
      { id: 'g-mat1-2', asignatura_id: 'mat-26', periodo_id: '2026-p1', nombre: 'Control Ecuación Cuadrática', nota: 5.7, fecha: '2026-05-20', ponderacion: 30 },
      { id: 'g-mat1-3', asignatura_id: 'mat-26', periodo_id: '2026-p1', nombre: 'Prueba Logaritmos', nota: 6.1, fecha: '2026-06-25', ponderacion: 35 },

      // Lengua y Literatura 2026 - 2° Semestre (avg 6,2)
      { id: 'g-len2-1', asignatura_id: 'len-26', periodo_id: '2026-p2', nombre: 'Ensayo Argumentativo', nota: 6.4, fecha: '2026-08-22', ponderacion: 25 },
      { id: 'g-len2-2', asignatura_id: 'len-26', periodo_id: '2026-p2', nombre: 'Control Lectura Crítica', nota: 6.0, fecha: '2026-09-15', ponderacion: 20 },
      { id: 'g-len2-3', asignatura_id: 'len-26', periodo_id: '2026-p2', nombre: 'Debate Contemporáneo', nota: 6.5, fecha: '2026-10-08', ponderacion: 20 },
      { id: 'g-len2-4', asignatura_id: 'len-26', periodo_id: '2026-p2', nombre: 'Análisis Literario', nota: 5.8, fecha: '2026-10-29', ponderacion: 15 },
      { id: 'g-len2-5', asignatura_id: 'len-26', periodo_id: '2026-p2', nombre: 'Prueba Unidad 4', nota: 6.2, fecha: '2026-11-18', ponderacion: 20 },
      // Lengua 1° Semestre (6,2)
      { id: 'g-len1-1', asignatura_id: 'len-26', periodo_id: '2026-p1', nombre: 'Control Lectura Domiciliaria', nota: 6.1, fecha: '2026-04-28', ponderacion: 50 },
      { id: 'g-len1-2', asignatura_id: 'len-26', periodo_id: '2026-p1', nombre: 'Disertación Oral', nota: 6.3, fecha: '2026-06-18', ponderacion: 50 },

      // Física 2026 - 2° Semestre (avg 3,7)
      { id: 'g-fis2-1', asignatura_id: 'fis-26', periodo_id: '2026-p2', nombre: 'Prueba Mecánica de Fluidos', nota: 3.5, fecha: '2026-08-25', ponderacion: 35 },
      { id: 'g-fis2-2', asignatura_id: 'fis-26', periodo_id: '2026-p2', nombre: 'Laboratorio Ondas', nota: 4.1, fecha: '2026-09-28', ponderacion: 30 },
      { id: 'g-fis2-3', asignatura_id: 'fis-26', periodo_id: '2026-p2', nombre: 'Prueba Termodinámica', nota: 3.6, fecha: '2026-11-04', ponderacion: 35 },
      // Física 1° Semestre (3,7)
      { id: 'g-fis1-1', asignatura_id: 'fis-26', periodo_id: '2026-p1', nombre: 'Prueba Cinemática', nota: 3.8, fecha: '2026-05-05', ponderacion: 50 },
      { id: 'g-fis1-2', asignatura_id: 'fis-26', periodo_id: '2026-p1', nombre: 'Prueba Dinámica', nota: 3.6, fecha: '2026-06-22', ponderacion: 50 },

      // Química 2026 - 2° Semestre (avg 4,3)
      { id: 'g-qui2-1', asignatura_id: 'qui-26', periodo_id: '2026-p2', nombre: 'Prueba Estequiometría', nota: 4.1, fecha: '2026-08-29', ponderacion: 35 },
      { id: 'g-qui2-2', asignatura_id: 'qui-26', periodo_id: '2026-p2', nombre: 'Guía Soluciones Químicas', nota: 4.6, fecha: '2026-10-02', ponderacion: 30 },
      { id: 'g-qui2-3', asignatura_id: 'qui-26', periodo_id: '2026-p2', nombre: 'Prueba Química Orgánica', nota: 4.2, fecha: '2026-11-10', ponderacion: 35 },
      // Química 1° Semestre (4,5 -> anual 4,4)
      { id: 'g-qui1-1', asignatura_id: 'qui-26', periodo_id: '2026-p1', nombre: 'Control Enlaces Químicos', nota: 4.5, fecha: '2026-05-19', ponderacion: 100 },

      // Inglés 2026 (avg 6,5)
      { id: 'g-ing2-1', asignatura_id: 'ing-26', periodo_id: '2026-p2', nombre: 'Reading Comprehension', nota: 6.4, fecha: '2026-08-20', ponderacion: 25 },
      { id: 'g-ing2-2', asignatura_id: 'ing-26', periodo_id: '2026-p2', nombre: 'Listening & Speaking', nota: 6.7, fecha: '2026-09-18', ponderacion: 25 },
      { id: 'g-ing2-3', asignatura_id: 'ing-26', periodo_id: '2026-p2', nombre: 'Essay Writing', nota: 6.3, fecha: '2026-10-16', ponderacion: 25 },
      { id: 'g-ing2-4', asignatura_id: 'ing-26', periodo_id: '2026-p2', nombre: 'Oral Presentation', nota: 6.6, fecha: '2026-11-14', ponderacion: 25 },
      { id: 'g-ing1-1', asignatura_id: 'ing-26', periodo_id: '2026-p1', nombre: 'Global Test Unit 1-2', nota: 6.5, fecha: '2026-06-12', ponderacion: 100 },

      // Historia 2026 (avg 5,9)
      { id: 'g-his2-1', asignatura_id: 'his-26', periodo_id: '2026-p2', nombre: 'Prueba Siglo XX en Chile', nota: 5.8, fecha: '2026-08-27', ponderacion: 30 },
      { id: 'g-his2-2', asignatura_id: 'his-26', periodo_id: '2026-p2', nombre: 'Informe Guerra Fría', nota: 6.1, fecha: '2026-09-24', ponderacion: 25 },
      { id: 'g-his2-3', asignatura_id: 'his-26', periodo_id: '2026-p2', nombre: 'Análisis de Fuentes', nota: 5.7, fecha: '2026-10-21', ponderacion: 20 },
      { id: 'g-his2-4', asignatura_id: 'his-26', periodo_id: '2026-p2', nombre: 'Prueba Global Unidad 4', nota: 6.0, fecha: '2026-11-15', ponderacion: 25 },
      { id: 'g-his1-1', asignatura_id: 'his-26', periodo_id: '2026-p1', nombre: 'Prueba Institucionalidad', nota: 5.9, fecha: '2026-06-08', ponderacion: 100 },

      // Educación Ciudadana 2026 (avg 6,3)
      { id: 'g-ciu2-1', asignatura_id: 'ciu-26', periodo_id: '2026-p2', nombre: 'Proyecto Participación', nota: 6.4, fecha: '2026-09-04', ponderacion: 40 },
      { id: 'g-ciu2-2', asignatura_id: 'ciu-26', periodo_id: '2026-p2', nombre: 'Control Derechos Humanos', nota: 6.1, fecha: '2026-10-14', ponderacion: 30 },
      { id: 'g-ciu2-3', asignatura_id: 'ciu-26', periodo_id: '2026-p2', nombre: 'Foro Democracia', nota: 6.4, fecha: '2026-11-09', ponderacion: 30 },
      { id: 'g-ciu1-1', asignatura_id: 'ciu-26', periodo_id: '2026-p1', nombre: 'Ensayo Estado de Derecho', nota: 6.3, fecha: '2026-06-02', ponderacion: 100 },

      // Historical 2025 Grades
      { id: 'g-25-mat-1', asignatura_id: 'mat-25', periodo_id: '2025-p1', nombre: 'Promedio 1° Semestre', nota: 5.8, fecha: '2025-06-30', ponderacion: 100 },
      { id: 'g-25-mat-2', asignatura_id: 'mat-25', periodo_id: '2025-p2', nombre: 'Promedio 2° Semestre', nota: 6.0, fecha: '2025-12-05', ponderacion: 100 },
      { id: 'g-25-len-1', asignatura_id: 'len-25', periodo_id: '2025-p1', nombre: 'Promedio 1° Semestre', nota: 6.1, fecha: '2025-06-30', ponderacion: 100 },
      { id: 'g-25-len-2', asignatura_id: 'len-25', periodo_id: '2025-p2', nombre: 'Promedio 2° Semestre', nota: 6.3, fecha: '2025-12-05', ponderacion: 100 },
      { id: 'g-25-bio-1', asignatura_id: 'bio-25', periodo_id: '2025-p1', nombre: 'Promedio 1° Semestre', nota: 5.5, fecha: '2025-06-30', ponderacion: 100 },
      { id: 'g-25-bio-2', asignatura_id: 'bio-25', periodo_id: '2025-p2', nombre: 'Promedio 2° Semestre', nota: 5.7, fecha: '2025-12-05', ponderacion: 100 },
      { id: 'g-25-his-1', asignatura_id: 'his-25', periodo_id: '2025-p1', nombre: 'Promedio 1° Semestre', nota: 6.0, fecha: '2025-06-30', ponderacion: 100 },
      { id: 'g-25-his-2', asignatura_id: 'his-25', periodo_id: '2025-p2', nombre: 'Promedio 2° Semestre', nota: 6.2, fecha: '2025-12-05', ponderacion: 100 },
      { id: 'g-25-ing-1', asignatura_id: 'ing-25', periodo_id: '2025-p1', nombre: 'Promedio 1° Semestre', nota: 6.4, fecha: '2025-06-30', ponderacion: 100 },
      { id: 'g-25-ing-2', asignatura_id: 'ing-25', periodo_id: '2025-p2', nombre: 'Promedio 2° Semestre', nota: 6.6, fecha: '2025-12-05', ponderacion: 100 },
    ],
  };
}

export interface AcademicRepository {
  loadDataset(): AcademicDataset;
  saveDataset(dataset: AcademicDataset): void;
  resetDemo(): AcademicDataset;
}

/**
 * Demo repository backed by localStorage.
 * Note: Never stores real passwords or auth secrets; easily swappable for Supabase later.
 */
export const demoLocalRepository: AcademicRepository = {
  loadDataset(): AcademicDataset {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<AcademicDataset>;
        if (
          parsed.perfil &&
          Array.isArray(parsed.colegios) &&
          Array.isArray(parsed.aniosEscolares) &&
          Array.isArray(parsed.periodos) &&
          Array.isArray(parsed.asignaturas) &&
          Array.isArray(parsed.calificaciones)
        ) {
          return {
            authStatus: parsed.authStatus ?? 'authenticated',
            perfil: parsed.perfil,
            colegios: parsed.colegios,
            aniosEscolares: parsed.aniosEscolares,
            periodos: parsed.periodos,
            asignaturas: parsed.asignaturas,
            asignaturaPeriodos: parsed.asignaturaPeriodos ?? [],
            calificaciones: parsed.calificaciones,
          };
        }
      }
    } catch {
      // Ignore invalid localStorage state
    }
    return createDemoDataset();
  },

  saveDataset(dataset: AcademicDataset): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataset));
    } catch {
      // Ignore storage quota errors
    }
  },

  resetDemo(): AcademicDataset {
    const fresh = createDemoDataset();
    this.saveDataset(fresh);
    return fresh;
  },
};
