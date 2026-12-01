import React, { useState } from 'react';
import type {
  AcademicRegimen,
  AnioEscolar,
  Asignatura,
  AsignaturaPeriodo,
  Calificacion,
  Colegio,
  MetodoRedondeo,
  Perfil,
  Periodo,
} from '../types';
import {
  calcularPromedioGeneralAnual,
  formatNotaCompact,
  getInitials,
} from '../utils/calculations';

interface ProfileViewProps {
  perfil: Perfil;
  colegios: Colegio[];
  colegioActivo: Colegio;
  aniosEscolares: AnioEscolar[];
  anioActivo: AnioEscolar;
  periodos: Periodo[];
  asignaturas: Asignatura[];
  asignaturaPeriodos: AsignaturaPeriodo[];
  calificaciones: Calificacion[];
  onSaveProfileAndYear: (updates: {
    nombre: string;
    correo: string;
    colegioId: string;
    metodoRedondeo: MetodoRedondeo;
    curso: string;
    regimen: AcademicRegimen;
    asistencia: number;
  }) => void;
  onAddColegio: (nombre: string, metodoRedondeo: MetodoRedondeo) => void;
  onAddAnioEscolar: (data: { anio: number; curso: string; regimen: AcademicRegimen }) => void;
  onSelectAnioEscolar: (anioId: string) => void;
  onSignOut: () => void;
  onResetDemo: () => void;
}

const GRADE_LEVELS = [
  '7° Básico',
  '8° Básico',
  '1° Medio',
  '2° Medio',
  '2° Medio B',
  '3° Medio B',
  '4° Medio',
];

export function ProfileView({
  perfil,
  colegios,
  colegioActivo,
  aniosEscolares,
  anioActivo,
  periodos,
  asignaturas,
  asignaturaPeriodos,
  calificaciones,
  onSaveProfileAndYear,
  onAddColegio,
  onAddAnioEscolar,
  onSelectAnioEscolar,
  onSignOut,
  onResetDemo,
}: ProfileViewProps) {
  const [nombre, setNombre] = useState(perfil.nombre);
  const [correo, setCorreo] = useState(perfil.correo);
  const [colegioId, setColegioId] = useState(colegioActivo.id);
  const [metodoRedondeo, setMetodoRedondeo] = useState<MetodoRedondeo>(colegioActivo.metodo_redondeo);
  const [curso, setCurso] = useState(anioActivo.curso);
  const [regimen, setRegimen] = useState<AcademicRegimen>(anioActivo.regimen);
  const [asistencia, setAsistencia] = useState(String(anioActivo.porcentaje_asistencia));
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Add School modal
  const [showAddSchool, setShowAddSchool] = useState(false);
  const [newSchoolName, setNewSchoolName] = useState('');
  const [newSchoolRounding, setNewSchoolRounding] = useState<MetodoRedondeo>('estandar');
  const [schoolError, setSchoolError] = useState<string | null>(null);

  // Add Academic Year modal
  const [showAddYear, setShowAddYear] = useState(false);
  const [newYearNum, setNewYearNum] = useState('2027');
  const [newYearCourse, setNewYearCourse] = useState('4° Medio');
  const [newYearRegimen, setNewYearRegimen] = useState<AcademicRegimen>('semestral');

  const initials = getInitials(nombre || perfil.nombre);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setSavedNotice(false);

    if (!nombre.trim()) {
      setErrorMsg('El nombre del estudiante no puede quedar vacío.');
      return;
    }
    if (!correo.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim())) {
      setErrorMsg('Ingresa un correo electrónico válido.');
      return;
    }
    const parsedAtt = Number(asistencia);
    if (Number.isNaN(parsedAtt) || parsedAtt < 0 || parsedAtt > 100) {
      setErrorMsg('La asistencia debe estar entre 0% y 100%.');
      return;
    }

    onSaveProfileAndYear({
      nombre: nombre.trim(),
      correo: correo.trim(),
      colegioId,
      metodoRedondeo,
      curso,
      regimen,
      asistencia: Math.round(parsedAtt),
    });
    setSavedNotice(true);
  }

  function handleCreateSchool(e: React.FormEvent) {
    e.preventDefault();
    setSchoolError(null);
    if (!newSchoolName.trim()) {
      setSchoolError('Ingresa el nombre del colegio.');
      return;
    }
    onAddColegio(newSchoolName.trim(), newSchoolRounding);
    setNewSchoolName('');
    setShowAddSchool(false);
  }

  function handleCreateYear(e: React.FormEvent) {
    e.preventDefault();
    const yr = Number(newYearNum);
    if (Number.isNaN(yr) || yr < 2000 || yr > 2100) return;
    onAddAnioEscolar({ anio: yr, curso: newYearCourse, regimen: newYearRegimen });
    setShowAddYear(false);
  }

  return (
    <div className="max-w-3xl mx-auto flex flex-col gap-6">
      <h1 className="font-headline text-headline-lg text-on-surface">Perfil y configuración</h1>

      {/* Student Identity Card */}
      <section className="bg-surface border border-outline-variant rounded-md p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-headline text-headline-md shrink-0">
          {initials}
        </div>
        <div className="flex flex-col">
          <h2 className="font-headline text-headline-md text-on-surface">{perfil.nombre}</h2>
          <span className="font-body text-body-md text-on-surface-variant">{perfil.correo}</span>
        </div>
      </section>

      {/* Academic Settings Form */}
      <section className="bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-title text-title-md text-on-surface">Datos personales y académicos</h2>
          <button
            type="button"
            onClick={() => setShowAddSchool(true)}
            className="font-label text-label-md text-primary hover:underline"
          >
            + Registrar otro colegio
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 rounded bg-error-container text-on-error-container font-body text-body-sm">
            {errorMsg}
          </div>
        )}

        {savedNotice && (
          <div className="p-3 rounded bg-success-container text-on-success-container font-body text-body-sm flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              check_circle
            </span>
            <span>Cambios guardados correctamente.</span>
          </div>
        )}

        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Nombre del estudiante</span>
              <input
                type="text"
                value={nombre}
                onChange={(e) => {
                  setNombre(e.target.value);
                  setSavedNotice(false);
                }}
                className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Correo electrónico</span>
              <input
                type="email"
                value={correo}
                onChange={(e) => {
                  setCorreo(e.target.value);
                  setSavedNotice(false);
                }}
                className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className="font-label text-label-md text-on-surface">Colegio activo</span>
              <select
                value={colegioId}
                onChange={(e) => {
                  const chosen = colegios.find((c) => c.id === e.target.value);
                  setColegioId(e.target.value);
                  if (chosen) setMetodoRedondeo(chosen.metodo_redondeo);
                  setSavedNotice(false);
                }}
                className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                {colegios.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Curso ({anioActivo.anio})</span>
              <select
                value={curso}
                onChange={(e) => {
                  setCurso(e.target.value);
                  setSavedNotice(false);
                }}
                className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                {GRADE_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Régimen académico</span>
              <select
                value={regimen}
                onChange={(e) => {
                  setRegimen(e.target.value as AcademicRegimen);
                  setSavedNotice(false);
                }}
                className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="semestral">Semestral (2 períodos)</option>
                <option value="trimestral">Trimestral (3 períodos)</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Método de redondeo del colegio</span>
              <select
                value={metodoRedondeo}
                onChange={(e) => {
                  setMetodoRedondeo(e.target.value as MetodoRedondeo);
                  setSavedNotice(false);
                }}
                className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="estandar">Redondeo estándar (5,55 → 5,6)</option>
                <option value="truncar">Truncamiento a 1 decimal (5,59 → 5,5)</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Asistencia actual (%)</span>
              <input
                type="number"
                min={0}
                max={100}
                value={asistencia}
                onChange={(e) => {
                  setAsistencia(e.target.value);
                  setSavedNotice(false);
                }}
                className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-secondary transition-colors duration-state-change ease-state-change"
            >
              <span className="font-label text-label-lg">Guardar cambios</span>
            </button>
          </div>
        </form>
      </section>

      {/* Academic History */}
      <section className="bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-col">
            <h2 className="font-title text-title-md text-on-surface">Historial de años escolares</h2>
            <span className="font-body text-body-sm text-on-surface-variant">
              Consulta tus períodos anteriores o registra un nuevo año escolar.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowAddYear(true)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-surface text-primary border border-outline-variant hover:bg-primary-container font-label text-label-md"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            <span>Nuevo año</span>
          </button>
        </div>

        <div className="divide-y divide-outline-variant border border-outline-variant rounded">
          {aniosEscolares
            .slice()
            .sort((a, b) => b.anio - a.anio)
            .map((a) => {
              const col = colegios.find((c) => c.id === a.colegio_id) ?? colegioActivo;
              const perAnio = periodos.filter((p) => p.anio_escolar_id === a.id);
              const asigAnio = asignaturas.filter((asig) => asig.anio_escolar_id === a.id);
              const promGen = calcularPromedioGeneralAnual(
                asigAnio,
                perAnio,
                calificaciones,
                col.metodo_redondeo,
                asignaturaPeriodos,
                true
              );
              const isSelected = a.id === anioActivo.id;

              return (
                <div key={a.id} className="p-3.5 flex items-center justify-between gap-3">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <span className="font-title text-title-md text-on-surface tabular-nums">
                        {a.anio} · {a.curso}
                      </span>
                      {isSelected && (
                        <span className="px-2 py-0.5 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm">
                          Activo
                        </span>
                      )}
                    </div>
                    <span className="font-body text-body-sm text-on-surface-variant">
                      {col.nombre} · {a.regimen === 'semestral' ? 'Semestral' : 'Trimestral'} · Asistencia {a.porcentaje_asistencia}%
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-headline text-headline-md text-primary tabular-nums">
                      {formatNotaCompact(promGen.promedio)}
                    </span>
                    {!isSelected && (
                      <button
                        type="button"
                        onClick={() => onSelectAnioEscolar(a.id)}
                        className="font-label text-label-md text-primary hover:underline"
                      >
                        Ver año
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </section>

      {/* Sign Out & Demo Reset */}
      <section className="bg-surface border border-outline-variant rounded-md p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col">
          <span className="font-title text-title-md text-on-surface">Sesión y demostración</span>
          <span className="font-body text-body-sm text-on-surface-variant">
            Cierra tu sesión o restaura los datos de ejemplo iniciales.
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded bg-surface text-on-surface-variant border border-outline-variant hover:bg-surface-container font-label text-label-md transition-colors duration-state-change ease-state-change"
          >
            Restaurar demo
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-error-container text-on-error-container hover:bg-error hover:text-on-error transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              logout
            </span>
            <span className="font-label text-label-lg">Cerrar sesión</span>
          </button>
        </div>
      </section>

      {/* Add School Modal */}
      {showAddSchool && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-school-title"
        >
          <div className="w-full max-w-md bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-4">
            <h2 id="add-school-title" className="font-headline text-headline-md text-on-surface">
              Registrar colegio
            </h2>
            {schoolError && (
              <div className="p-3 rounded bg-error-container text-on-error-container font-body text-body-sm">
                {schoolError}
              </div>
            )}
            <form onSubmit={handleCreateSchool} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Nombre del colegio</span>
                <input
                  type="text"
                  autoFocus
                  value={newSchoolName}
                  onChange={(e) => setNewSchoolName(e.target.value)}
                  placeholder="Ej. Instituto Nacional"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Método de redondeo</span>
                <select
                  value={newSchoolRounding}
                  onChange={(e) => setNewSchoolRounding(e.target.value as MetodoRedondeo)}
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="estandar">Redondeo estándar</option>
                  <option value="truncar">Truncamiento a 1 decimal</option>
                </select>
              </label>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSchool(false)}
                  className="px-4 py-2 rounded bg-surface text-primary border border-outline-variant hover:bg-primary-container font-label text-label-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg"
                >
                  Guardar colegio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Academic Year Modal */}
      {showAddYear && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/40 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-year-title"
        >
          <div className="w-full max-w-md bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-4">
            <h2 id="add-year-title" className="font-headline text-headline-md text-on-surface">
              Nuevo año escolar
            </h2>
            <form onSubmit={handleCreateYear} className="flex flex-col gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Año</span>
                <input
                  type="number"
                  min={2010}
                  max={2050}
                  value={newYearNum}
                  onChange={(e) => setNewYearNum(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Curso</span>
                <select
                  value={newYearCourse}
                  onChange={(e) => setNewYearCourse(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                >
                  {GRADE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Régimen</span>
                <select
                  value={newYearRegimen}
                  onChange={(e) => setNewYearRegimen(e.target.value as AcademicRegimen)}
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="semestral">Semestral (2 semestres)</option>
                  <option value="trimestral">Trimestral (3 trimestres)</option>
                </select>
              </label>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddYear(false)}
                  className="px-4 py-2 rounded bg-surface text-primary border border-outline-variant hover:bg-primary-container font-label text-label-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-lg"
                >
                  Crear año escolar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
