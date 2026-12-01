export type AcademicRegimen = 'semestral' | 'trimestral';

export type MetodoRedondeo = 'estandar' | 'truncar';

export type PeriodScope = string; // period id or 'annual'

export interface Perfil {
  id: string;
  nombre: string;
  correo: string;
  colegio_activo_id: string;
  anio_activo_id: string;
}

export interface Colegio {
  id: string;
  perfil_id: string;
  nombre: string;
  metodo_redondeo: MetodoRedondeo;
}

export interface AnioEscolar {
  id: string;
  perfil_id: string;
  colegio_id: string;
  anio: number;
  curso: string;
  regimen: AcademicRegimen;
  porcentaje_asistencia: number;
  todas_asignaturas_confirmadas: boolean;
}

export interface Periodo {
  id: string;
  anio_escolar_id: string;
  numero: 1 | 2 | 3;
  nombre: string;
  nombre_corto: string;
  ponderacion: number; // e.g., 50 / 50 or 33.3 / 33.3 / 33.4
  cerrado: boolean;
}

export interface Asignatura {
  id: string;
  anio_escolar_id: string;
  nombre: string;
  color: string; // hex color
  incide_promocion: boolean;
}

export interface AsignaturaPeriodo {
  id: string;
  asignatura_id: string;
  periodo_id: string;
  ponderacion_custom?: number;
}

export interface Calificacion {
  id: string;
  asignatura_id: string;
  periodo_id: string;
  nombre: string;
  nota: number; // 1.0 to 7.0
  fecha: string; // YYYY-MM-DD
  ponderacion: number; // 1 to 100
  observacion?: string;
}

export type AuthStatus = 'authenticated' | 'unauthenticated' | 'onboarding';

export interface AcademicDataset {
  authStatus: AuthStatus;
  perfil: Perfil;
  colegios: Colegio[];
  aniosEscolares: AnioEscolar[];
  periodos: Periodo[];
  asignaturas: Asignatura[];
  asignaturaPeriodos: AsignaturaPeriodo[];
  calificaciones: Calificacion[];
}

export type AppRoute =
  | { page: 'dashboard' }
  | { page: 'subjects' }
  | { page: 'subject-detail'; subjectId: string }
  | {
      page: 'add-grade';
      subjectId?: string;
      periodId?: string;
      gradeId?: string;
      returnTo?: 'dashboard' | 'subject-detail';
    }
  | { page: 'simulator'; subjectId?: string }
  | { page: 'academic-status' }
  | { page: 'profile' };
