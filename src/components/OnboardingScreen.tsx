import React, { useState } from 'react';
import type { AcademicRegimen } from '../types';

interface OnboardingScreenProps {
  defaultSchoolName: string;
  defaultCourse: string;
  defaultYear: number;
  defaultRegimen: AcademicRegimen;
  onComplete: (updates: {
    schoolName: string;
    curso: string;
    anio: number;
    regimen: AcademicRegimen;
  }) => void;
}

const GRADE_LEVELS = [
  '7° Básico',
  '8° Básico',
  '1° Medio',
  '2° Medio',
  '3° Medio B',
  '4° Medio',
];

export function OnboardingScreen({
  defaultSchoolName,
  defaultCourse,
  defaultYear,
  defaultRegimen,
  onComplete,
}: OnboardingScreenProps) {
  const [schoolName, setSchoolName] = useState(defaultSchoolName);
  const [curso, setCurso] = useState(defaultCourse);
  const [anio, setAnio] = useState(defaultYear);
  const [regimen, setRegimen] = useState<AcademicRegimen>(defaultRegimen);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!schoolName.trim()) {
      setErrorMsg('Ingresa el nombre de tu colegio.');
      return;
    }
    onComplete({
      schoolName: schoolName.trim(),
      curso,
      anio,
      regimen,
    });
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-8 bg-background text-on-surface font-body">
      <main className="w-full max-w-lg flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 text-primary">
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                school
              </span>
              <span className="font-title text-title-md">Mi Promedio</span>
            </div>
            <span className="font-label text-label-md text-on-surface-variant px-2.5 py-1 rounded-full bg-surface-container">
              Paso inicial
            </span>
          </div>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Configuración académica inicial
          </h1>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            Cuéntanos sobre tu curso y régimen para organizar tus períodos y calcular tus promedios correctamente.
          </p>
        </header>

        <section className="bg-surface border border-outline-variant rounded-md p-6">
          {errorMsg && (
            <div className="mb-4 p-3 rounded bg-error-container text-on-error-container font-body text-body-sm">
              {errorMsg}
            </div>
          )}
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Nombre del colegio</span>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="Ej. Liceo José Victorino Lastarria"
                className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Curso</span>
                <select
                  value={curso}
                  onChange={(e) => setCurso(e.target.value)}
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  {GRADE_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Año escolar</span>
                <select
                  value={anio}
                  onChange={(e) => setAnio(Number(e.target.value))}
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value={2026}>2026</option>
                  <option value={2025}>2025</option>
                </select>
              </label>
            </div>

            <fieldset className="flex flex-col gap-2 pt-1">
              <legend className="font-label text-label-md text-on-surface mb-1">Régimen académico</legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="cursor-pointer">
                  <input
                    type="radio"
                    name="regimen"
                    value="semestral"
                    checked={regimen === 'semestral'}
                    onChange={() => setRegimen('semestral')}
                    className="peer sr-only"
                  />
                  <div className="p-3.5 rounded-md border border-outline-variant bg-surface peer-checked:border-primary peer-checked:bg-primary-container transition-colors duration-state-change ease-state-change flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="font-label text-label-lg text-on-surface">Semestral</span>
                      <span className="font-body text-body-sm text-on-surface-variant">2 períodos al año</span>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        regimen === 'semestral' ? 'text-primary' : 'text-outline'
                      }`}
                      aria-hidden="true"
                    >
                      {regimen === 'semestral' ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                  </div>
                </label>

                <label className="cursor-pointer">
                  <input
                    type="radio"
                    name="regimen"
                    value="trimestral"
                    checked={regimen === 'trimestral'}
                    onChange={() => setRegimen('trimestral')}
                    className="peer sr-only"
                  />
                  <div className="p-3.5 rounded-md border border-outline-variant bg-surface peer-checked:border-primary peer-checked:bg-primary-container transition-colors duration-state-change ease-state-change flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="font-label text-label-lg text-on-surface">Trimestral</span>
                      <span className="font-body text-body-sm text-on-surface-variant">3 períodos al año</span>
                    </div>
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        regimen === 'trimestral' ? 'text-primary' : 'text-outline'
                      }`}
                      aria-hidden="true"
                    >
                      {regimen === 'trimestral' ? 'check_circle' : 'radio_button_unchecked'}
                    </span>
                  </div>
                </label>
              </div>
            </fieldset>

            <div className="pt-3">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
              >
                <span className="font-label text-label-lg">Continuar</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
