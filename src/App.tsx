import { useEffect, useState } from 'react';
import { AcademicStatusView } from './components/AcademicStatusView';
import { AddGradeView } from './components/AddGradeView';
import { AppShell } from './components/AppShell';
import { AuthScreen } from './components/AuthScreen';
import { DashboardView } from './components/DashboardView';
import { OnboardingScreen } from './components/OnboardingScreen';
import { ProfileView } from './components/ProfileView';
import { SimulatorView } from './components/SimulatorView';
import { SubjectDetailView } from './components/SubjectDetailView';
import { SubjectsView } from './components/SubjectsView';
import { demoLocalRepository } from './repositories/academicRepository';
import type {
  AcademicDataset,
  AcademicRegimen,
  AnioEscolar,
  AppRoute,
  Asignatura,
  Calificacion,
  Colegio,
  MetodoRedondeo,
  PeriodScope,
} from './types';
import { generarPeriodosParaRegimen } from './utils/calculations';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function App() {
  const [dataset, setDataset] = useState<AcademicDataset>(() => demoLocalRepository.loadDataset());
  const [route, setRoute] = useState<AppRoute>({ page: 'dashboard' });

  const anioActivo =
    dataset.aniosEscolares.find((a) => a.id === dataset.perfil.anio_activo_id) ??
    dataset.aniosEscolares[0];

  const colegioActivo =
    dataset.colegios.find((c) => c.id === anioActivo?.colegio_id) ??
    dataset.colegios.find((c) => c.id === dataset.perfil.colegio_activo_id) ??
    dataset.colegios[0];

  const periodosAnio = dataset.periodos
    .filter((p) => p.anio_escolar_id === anioActivo?.id)
    .sort((a, b) => a.numero - b.numero);

  const asignaturasAnio = dataset.asignaturas.filter(
    (a) => a.anio_escolar_id === anioActivo?.id
  );

  const [selectedScope, setSelectedScope] = useState<PeriodScope>(
    () => periodosAnio[periodosAnio.length - 1]?.id ?? 'annual'
  );

  useEffect(() => {
    demoLocalRepository.saveDataset(dataset);
  }, [dataset]);

  const effectiveScope: PeriodScope =
    selectedScope === 'annual' || periodosAnio.some((p) => p.id === selectedScope)
      ? selectedScope
      : periodosAnio[periodosAnio.length - 1]?.id ?? 'annual';

  function handleSelectActiveYear(anioId: string) {
    const targetYear = dataset.aniosEscolares.find((a) => a.id === anioId);
    if (!targetYear) return;
    const targetPeriods = dataset.periodos
      .filter((p) => p.anio_escolar_id === targetYear.id)
      .sort((a, b) => a.numero - b.numero);

    setDataset((prev) => ({
      ...prev,
      perfil: {
        ...prev.perfil,
        anio_activo_id: targetYear.id,
        colegio_activo_id: targetYear.colegio_id,
      },
    }));
    setSelectedScope(targetPeriods[targetPeriods.length - 1]?.id ?? 'annual');
  }

  function handleLogin(correo: string) {
    setDataset((prev) => ({
      ...prev,
      authStatus: 'authenticated',
      perfil: { ...prev.perfil, correo },
    }));
    setRoute({ page: 'dashboard' });
  }

  function handleRegister(nombre: string, correo: string) {
    setDataset((prev) => ({
      ...prev,
      authStatus: 'onboarding',
      perfil: { ...prev.perfil, nombre, correo },
    }));
  }

  function handleOnboardingComplete(updates: {
    schoolName: string;
    curso: string;
    anio: number;
    regimen: AcademicRegimen;
  }) {
    setDataset((prev) => {
      const existingSchool = prev.colegios.find(
        (c) => c.nombre.toLowerCase() === updates.schoolName.toLowerCase()
      );
      const schoolId = existingSchool?.id ?? createId('col');
      const nextColegios: Colegio[] = existingSchool
        ? prev.colegios
        : [
            ...prev.colegios,
            {
              id: schoolId,
              perfil_id: prev.perfil.id,
              nombre: updates.schoolName,
              metodo_redondeo: 'estandar',
            },
          ];

      const activeYearId = prev.perfil.anio_activo_id;
      const oldYear = prev.aniosEscolares.find((a) => a.id === activeYearId);
      const regimenChanged = oldYear && oldYear.regimen !== updates.regimen;

      let nextPeriodos = prev.periodos;
      if (oldYear && regimenChanged) {
        const newPeriods = generarPeriodosParaRegimen(
          oldYear.id,
          updates.regimen,
          createId('per')
        );
        nextPeriodos = [
          ...prev.periodos.filter((p) => p.anio_escolar_id !== oldYear.id),
          ...newPeriods,
        ];
      }

      const nextAnios = prev.aniosEscolares.map((a) =>
        a.id === activeYearId
          ? {
              ...a,
              colegio_id: schoolId,
              anio: updates.anio,
              curso: updates.curso,
              regimen: updates.regimen,
            }
          : a
      );

      return {
        ...prev,
        authStatus: 'authenticated',
        perfil: { ...prev.perfil, colegio_activo_id: schoolId },
        colegios: nextColegios,
        aniosEscolares: nextAnios,
        periodos: nextPeriodos,
      };
    });
    setRoute({ page: 'dashboard' });
  }

  function handleAddSubject(data: { nombre: string; color: string; incide_promocion: boolean }) {
    if (!anioActivo) return;
    const newSubject: Asignatura = {
      id: createId('asig'),
      anio_escolar_id: anioActivo.id,
      nombre: data.nombre,
      color: data.color,
      incide_promocion: data.incide_promocion,
    };
    setDataset((prev) => ({
      ...prev,
      asignaturas: [...prev.asignaturas, newSubject],
    }));
  }

  function handleEditSubject(
    subjectId: string,
    data: { nombre: string; color: string; incide_promocion: boolean }
  ) {
    setDataset((prev) => ({
      ...prev,
      asignaturas: prev.asignaturas.map((a) =>
        a.id === subjectId ? { ...a, ...data } : a
      ),
    }));
  }

  function handleDeleteSubject(subjectId: string) {
    setDataset((prev) => ({
      ...prev,
      asignaturas: prev.asignaturas.filter((a) => a.id !== subjectId),
      calificaciones: prev.calificaciones.filter((c) => c.asignatura_id !== subjectId),
      asignaturaPeriodos: prev.asignaturaPeriodos.filter((ap) => ap.asignatura_id !== subjectId),
    }));
    if (route.page === 'subject-detail' && route.subjectId === subjectId) {
      setRoute({ page: 'subjects' });
    }
  }

  function handleUpdatePeriodWeights(weights: Record<string, number>) {
    setDataset((prev) => ({
      ...prev,
      periodos: prev.periodos.map((p) =>
        weights[p.id] !== undefined ? { ...p, ponderacion: weights[p.id] } : p
      ),
    }));
  }

  function handleSaveGrade(gradeData: Omit<Calificacion, 'id'>, existingId?: string) {
    if (existingId) {
      setDataset((prev) => ({
        ...prev,
        calificaciones: prev.calificaciones.map((c) =>
          c.id === existingId ? { ...gradeData, id: existingId } : c
        ),
      }));
    } else {
      const newGrade: Calificacion = { ...gradeData, id: createId('nota') };
      setDataset((prev) => ({
        ...prev,
        calificaciones: [...prev.calificaciones, newGrade],
      }));
    }
    setRoute({ page: 'subject-detail', subjectId: gradeData.asignatura_id });
  }

  function handleDeleteGrade(gradeId: string) {
    setDataset((prev) => ({
      ...prev,
      calificaciones: prev.calificaciones.filter((c) => c.id !== gradeId),
    }));
  }

  function handleToggleConfirmPlan(confirmed: boolean) {
    if (!anioActivo) return;
    setDataset((prev) => ({
      ...prev,
      aniosEscolares: prev.aniosEscolares.map((a) =>
        a.id === anioActivo.id ? { ...a, todas_asignaturas_confirmadas: confirmed } : a
      ),
    }));
  }

  function handleSaveProfileAndYear(updates: {
    nombre: string;
    correo: string;
    colegioId: string;
    metodoRedondeo: MetodoRedondeo;
    curso: string;
    regimen: AcademicRegimen;
    asistencia: number;
  }) {
    setDataset((prev) => {
      const oldYear = prev.aniosEscolares.find((a) => a.id === prev.perfil.anio_activo_id);
      let nextPeriodos = prev.periodos;
      let nextCalificaciones = prev.calificaciones;

      if (oldYear && oldYear.regimen !== updates.regimen) {
        const oldPeriodIds = prev.periodos
          .filter((p) => p.anio_escolar_id === oldYear.id)
          .map((p) => p.id);
        const generated = generarPeriodosParaRegimen(
          oldYear.id,
          updates.regimen,
          createId('per')
        );
        // Remap existing grades by period index so user doesn't lose grades on regime switch
        nextCalificaciones = prev.calificaciones.map((c) => {
          const oldIdx = oldPeriodIds.indexOf(c.periodo_id);
          if (oldIdx === -1) return c;
          const mappedPeriod = generated[Math.min(oldIdx, generated.length - 1)];
          return { ...c, periodo_id: mappedPeriod.id };
        });
        nextPeriodos = [
          ...prev.periodos.filter((p) => p.anio_escolar_id !== oldYear.id),
          ...generated,
        ];
      }

      return {
        ...prev,
        perfil: {
          ...prev.perfil,
          nombre: updates.nombre,
          correo: updates.correo,
          colegio_activo_id: updates.colegioId,
        },
        colegios: prev.colegios.map((c) =>
          c.id === updates.colegioId ? { ...c, metodo_redondeo: updates.metodoRedondeo } : c
        ),
        aniosEscolares: prev.aniosEscolares.map((a) =>
          a.id === prev.perfil.anio_activo_id
            ? {
                ...a,
                colegio_id: updates.colegioId,
                curso: updates.curso,
                regimen: updates.regimen,
                porcentaje_asistencia: updates.asistencia,
              }
            : a
        ),
        periodos: nextPeriodos,
        calificaciones: nextCalificaciones,
      };
    });
  }

  function handleAddColegio(nombre: string, metodoRedondeo: MetodoRedondeo) {
    const newCol: Colegio = {
      id: createId('col'),
      perfil_id: dataset.perfil.id,
      nombre,
      metodo_redondeo: metodoRedondeo,
    };
    setDataset((prev) => ({
      ...prev,
      colegios: [...prev.colegios, newCol],
      perfil: { ...prev.perfil, colegio_activo_id: newCol.id },
      aniosEscolares: prev.aniosEscolares.map((a) =>
        a.id === prev.perfil.anio_activo_id ? { ...a, colegio_id: newCol.id } : a
      ),
    }));
  }

  function handleAddAnioEscolar(data: { anio: number; curso: string; regimen: AcademicRegimen }) {
    const newYearId = createId('anio');
    const newYear: AnioEscolar = {
      id: newYearId,
      perfil_id: dataset.perfil.id,
      colegio_id: colegioActivo.id,
      anio: data.anio,
      curso: data.curso,
      regimen: data.regimen,
      porcentaje_asistencia: 100,
      todas_asignaturas_confirmadas: false,
    };
    const newPeriods = generarPeriodosParaRegimen(newYearId, data.regimen, createId('per'));
    setDataset((prev) => ({
      ...prev,
      aniosEscolares: [...prev.aniosEscolares, newYear],
      periodos: [...prev.periodos, ...newPeriods],
      perfil: { ...prev.perfil, anio_activo_id: newYearId },
    }));
    setSelectedScope(newPeriods[newPeriods.length - 1]?.id ?? 'annual');
  }

  if (dataset.authStatus === 'unauthenticated') {
    return (
      <AuthScreen
        defaultEmail={dataset.perfil.correo}
        onLogin={handleLogin}
        onRegister={handleRegister}
      />
    );
  }

  if (dataset.authStatus === 'onboarding') {
    return (
      <OnboardingScreen
        defaultSchoolName={colegioActivo.nombre}
        defaultCourse={anioActivo.curso}
        defaultYear={anioActivo.anio}
        defaultRegimen={anioActivo.regimen}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  if (route.page === 'add-grade') {
    const existingGrade = route.gradeId
      ? dataset.calificaciones.find((c) => c.id === route.gradeId)
      : undefined;

    return (
      <AddGradeView
        asignaturas={asignaturasAnio}
        periodos={periodosAnio}
        existingGrade={existingGrade}
        defaultSubjectId={route.subjectId}
        defaultPeriodId={route.periodId}
        onCancel={() => {
          if (route.returnTo === 'subject-detail' && route.subjectId) {
            setRoute({ page: 'subject-detail', subjectId: route.subjectId });
          } else {
            setRoute({ page: 'dashboard' });
          }
        }}
        onSave={handleSaveGrade}
      />
    );
  }

  const activeSubjectDetail =
    route.page === 'subject-detail'
      ? asignaturasAnio.find((a) => a.id === route.subjectId) ?? asignaturasAnio[0]
      : undefined;

  const subjectDetailMobileHeader =
    route.page === 'subject-detail' && activeSubjectDetail ? (
      <header className="md:hidden sticky top-0 z-20 bg-surface border-b border-outline-variant px-4 py-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setRoute({ page: 'subjects' })}
          className="inline-flex items-center gap-1.5 text-on-surface font-label text-label-lg"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            arrow_back
          </span>
          <span>Asignaturas</span>
        </button>
        <button
          type="button"
          onClick={() =>
            setRoute({
              page: 'add-grade',
              subjectId: activeSubjectDetail.id,
              periodId: effectiveScope === 'annual' ? periodosAnio[0]?.id : effectiveScope,
              returnTo: 'subject-detail',
            })
          }
          className="inline-flex items-center gap-1 text-primary font-label text-label-md"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span>Agregar nota</span>
        </button>
      </header>
    ) : undefined;

  return (
    <AppShell
      perfil={dataset.perfil}
      anioEscolar={anioActivo}
      currentPage={route.page}
      onNavigate={setRoute}
      mobileCustomHeader={subjectDetailMobileHeader}
    >
      {route.page === 'dashboard' && (
        <DashboardView
          perfil={dataset.perfil}
          colegio={colegioActivo}
          anioEscolar={anioActivo}
          aniosDisponibles={dataset.aniosEscolares}
          periodosAnio={periodosAnio}
          asignaturasAnio={asignaturasAnio}
          asignaturaPeriodos={dataset.asignaturaPeriodos}
          calificaciones={dataset.calificaciones}
          selectedScope={effectiveScope}
          onChangeScope={setSelectedScope}
          onChangeActiveYear={handleSelectActiveYear}
          onNavigate={setRoute}
        />
      )}

      {route.page === 'subjects' && (
        <SubjectsView
          colegio={colegioActivo}
          anioEscolar={anioActivo}
          periodosAnio={periodosAnio}
          asignaturasAnio={asignaturasAnio}
          asignaturaPeriodos={dataset.asignaturaPeriodos}
          calificaciones={dataset.calificaciones}
          selectedScope={effectiveScope}
          onChangeScope={setSelectedScope}
          onNavigate={setRoute}
          onAddSubject={handleAddSubject}
          onEditSubject={handleEditSubject}
          onDeleteSubject={handleDeleteSubject}
          onUpdatePeriodWeights={handleUpdatePeriodWeights}
        />
      )}

      {route.page === 'subject-detail' && activeSubjectDetail && (
        <SubjectDetailView
          colegio={colegioActivo}
          anioEscolar={anioActivo}
          subject={activeSubjectDetail}
          periodosAnio={periodosAnio}
          asignaturaPeriodos={dataset.asignaturaPeriodos}
          calificaciones={dataset.calificaciones}
          defaultPeriodId={effectiveScope === 'annual' ? undefined : effectiveScope}
          onNavigate={setRoute}
          onDeleteGrade={handleDeleteGrade}
        />
      )}

      {route.page === 'simulator' && (
        <SimulatorView
          colegio={colegioActivo}
          anioEscolar={anioActivo}
          periodosAnio={periodosAnio}
          asignaturasAnio={asignaturasAnio}
          asignaturaPeriodos={dataset.asignaturaPeriodos}
          calificaciones={dataset.calificaciones}
          defaultSubjectId={route.subjectId}
        />
      )}

      {route.page === 'academic-status' && (
        <AcademicStatusView
          colegio={colegioActivo}
          anioEscolar={anioActivo}
          aniosDisponibles={dataset.aniosEscolares}
          periodos={periodosAnio}
          asignaturas={asignaturasAnio}
          asignaturaPeriodos={dataset.asignaturaPeriodos}
          calificaciones={dataset.calificaciones}
          onToggleConfirmPlan={handleToggleConfirmPlan}
          onSelectYear={handleSelectActiveYear}
        />
      )}

      {route.page === 'profile' && (
        <ProfileView
          perfil={dataset.perfil}
          colegios={dataset.colegios}
          colegioActivo={colegioActivo}
          aniosEscolares={dataset.aniosEscolares}
          anioActivo={anioActivo}
          periodos={dataset.periodos}
          asignaturas={dataset.asignaturas}
          asignaturaPeriodos={dataset.asignaturaPeriodos}
          calificaciones={dataset.calificaciones}
          onSaveProfileAndYear={handleSaveProfileAndYear}
          onAddColegio={handleAddColegio}
          onAddAnioEscolar={handleAddAnioEscolar}
          onSelectAnioEscolar={handleSelectActiveYear}
          onSignOut={() =>
            setDataset((prev) => ({ ...prev, authStatus: 'unauthenticated' }))
          }
          onResetDemo={() => {
            const fresh = demoLocalRepository.resetDemo();
            setDataset(fresh);
            setSelectedScope('2026-p2');
            setRoute({ page: 'dashboard' });
          }}
        />
      )}
    </AppShell>
  );
}

export default App;
