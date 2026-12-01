import { useState } from 'react';
import type {
  AnioEscolar,
  Asignatura,
  AsignaturaPeriodo,
  Calificacion,
  Colegio,
  Periodo,
} from '../types';
import {
  calcularPromedioPeriodo,
  formatNotaCompact,
  parseNotaInput,
} from '../utils/calculations';
import { evaluarDecreto67 } from '../utils/decreto67';
import {
  calcularMetaPromedioGeneral,
  calcularNotaNecesariaPeriodo,
  getSubjectPeriodSnapshot,
  recomendarAsignaturasAMejorar,
  simularEscenarioMultiple,
  type SimulacionNotaHipotetica,
} from '../utils/simulator';

interface SimulatorViewProps {
  colegio: Colegio;
  anioEscolar: AnioEscolar;
  periodosAnio: Periodo[];
  asignaturasAnio: Asignatura[];
  asignaturaPeriodos: AsignaturaPeriodo[];
  calificaciones: Calificacion[];
  defaultSubjectId?: string;
}

type SimulatorMode = 'target-subject' | 'what-if-multiple' | 'target-general';

export function SimulatorView({
  colegio,
  anioEscolar,
  periodosAnio,
  asignaturasAnio,
  asignaturaPeriodos,
  calificaciones,
  defaultSubjectId,
}: SimulatorViewProps) {
  const orderedPeriods = [...periodosAnio].sort((a, b) => a.numero - b.numero);
  const defaultPeriod = orderedPeriods[orderedPeriods.length - 1];

  const failingSubject = asignaturasAnio.find((a) => {
    if (!defaultPeriod) return false;
    const avg = calcularPromedioPeriodo(
      calificaciones,
      a.id,
      defaultPeriod.id,
      colegio.metodo_redondeo
    );
    return avg !== null && avg < 4.0;
  });

  const [mode, setMode] = useState<SimulatorMode>('target-subject');

  // Mode 1: Target average in a subject (with custom pending weights)
  const [selectedSubjectId, setSelectedSubjectId] = useState(
    defaultSubjectId ?? failingSubject?.id ?? asignaturasAnio[0]?.id ?? ''
  );
  const [selectedPeriodId, setSelectedPeriodId] = useState(defaultPeriod?.id ?? '');
  const [targetInput, setTargetInput] = useState('4.2');
  const [pendingCountInput, setPendingCountInput] = useState('2');
  const [pendingWeights, setPendingWeights] = useState<number[]>([25, 25, 25, 25, 25, 25]);

  // Mode 2: Multi-subject what-if hypothetical grades
  const [hypSubjectId, setHypSubjectId] = useState(
    defaultSubjectId ?? failingSubject?.id ?? asignaturasAnio[0]?.id ?? ''
  );
  const [hypPeriodId, setHypPeriodId] = useState(defaultPeriod?.id ?? '');
  const [hypName, setHypName] = useState('Prueba recuperativa');
  const [hypGradeInput, setHypGradeInput] = useState('5,8');
  const [hypWeightInput, setHypWeightInput] = useState('30');
  const [hypError, setHypError] = useState<string | null>(null);
  const [hypList, setHypList] = useState<SimulacionNotaHipotetica[]>(() => {
    if (!failingSubject || !defaultPeriod) return [];
    return [
      {
        asignaturaId: failingSubject.id,
        periodoId: defaultPeriod.id,
        nombre: 'Evaluación final simulada',
        nota: 5.5,
        ponderacion: 35,
      },
    ];
  });

  // Mode 3: General average target (4.5 / 5.0 / custom)
  const [generalTarget, setGeneralTarget] = useState<string>('5.0');

  const selectedSubject =
    asignaturasAnio.find((s) => s.id === selectedSubjectId) ?? asignaturasAnio[0];
  const activePeriod =
    orderedPeriods.find((p) => p.id === selectedPeriodId) ?? orderedPeriods[0];

  const snapshot =
    selectedSubject && activePeriod
      ? getSubjectPeriodSnapshot(
          selectedSubject.id,
          activePeriod.id,
          calificaciones,
          colegio.metodo_redondeo
        )
      : { promedio: null, notas: [] };

  const targetNum = Math.min(7.0, Math.max(1.0, parseFloat(targetInput.replace(',', '.')) || 4.0));
  const pendingCount = Math.min(6, Math.max(1, parseInt(pendingCountInput, 10) || 1));

  const evaluacionesPendientes = Array.from({ length: pendingCount }, (_, idx) => ({
    nombre: `Eval. ${idx + 1}`,
    ponderacion: pendingWeights[idx] ?? 25,
  }));

  const neededResult = calcularNotaNecesariaPeriodo({
    calificacionesExistentes: snapshot.notas,
    promedioObjetivo: targetNum,
    evaluacionesPendientes,
    metodoRedondeo: colegio.metodo_redondeo,
  });

  // Comparison for Mode 1 (if subject achieves targetNum)
  const mode1Comparison =
    selectedSubject && activePeriod
      ? simularEscenarioMultiple({
          anioEscolar,
          periodos: orderedPeriods,
          asignaturas: asignaturasAnio,
          asignaturaPeriodos,
          calificacionesReales: calificaciones,
          notasHipoteticas: neededResult.alcanzable
            ? neededResult.notasPorEvaluacion.map((ev) => ({
                asignaturaId: selectedSubject.id,
                periodoId: activePeriod.id,
                nombre: ev.nombre,
                nota: ev.nota,
                ponderacion: ev.ponderacion,
              }))
            : [],
          metodoRedondeo: colegio.metodo_redondeo,
        })
      : null;

  // Comparison for Mode 2 (multi-subject hypothetical list)
  const mode2Comparison = simularEscenarioMultiple({
    anioEscolar,
    periodos: orderedPeriods,
    asignaturas: asignaturasAnio,
    asignaturaPeriodos,
    calificacionesReales: calificaciones,
    notasHipoteticas: hypList,
    metodoRedondeo: colegio.metodo_redondeo,
  });

  // Current Decreto 67 & improvement recommendations
  const currentDecreto = evaluarDecreto67({
    anioEscolar,
    periodos: orderedPeriods,
    asignaturas: asignaturasAnio,
    asignaturaPeriodos,
    calificaciones,
    metodoRedondeo: colegio.metodo_redondeo,
  });

  const recomendaciones = recomendarAsignaturasAMejorar(currentDecreto);

  const generalTargetNum = Math.min(
    7.0,
    Math.max(1.0, parseFloat(generalTarget.replace(',', '.')) || 4.5)
  );
  const metaGeneralResult = calcularMetaPromedioGeneral({
    asignaturas: asignaturasAnio,
    periodos: orderedPeriods,
    calificaciones,
    asignaturaPeriodos,
    objetivoGeneral: generalTargetNum,
    metodoRedondeo: colegio.metodo_redondeo,
  });

  function handleAddHypothetical() {
    setHypError(null);
    const parsedNota = parseNotaInput(hypGradeInput);
    if (parsedNota === null) {
      setHypError('Ingresa una nota simulada válida entre 1,0 y 7,0.');
      return;
    }
    const parsedWeight = Number(hypWeightInput.replace(',', '.'));
    if (Number.isNaN(parsedWeight) || parsedWeight < 1 || parsedWeight > 100) {
      setHypError('La ponderación debe estar entre 1% y 100%.');
      return;
    }
    if (!hypSubjectId || !hypPeriodId) {
      setHypError('Selecciona asignatura y período.');
      return;
    }

    setHypList((prev) => [
      ...prev,
      {
        asignaturaId: hypSubjectId,
        periodoId: hypPeriodId,
        nombre: hypName.trim() || `Evaluación simulada ${prev.length + 1}`,
        nota: parsedNota,
        ponderacion: Math.round(parsedWeight),
      },
    ]);
  }

  return (
    <div className="max-w-5xl mx-auto flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-headline-lg text-on-surface">
          Simulador de calificaciones
        </h1>
        <p className="font-body text-body-md text-on-surface-variant">
          Calcula qué notas necesitas para aprobar o mejorar tu promedio. Esta simulación no modifica tus notas reales.
        </p>
      </div>

      {/* Mode Switcher */}
      <div
        role="tablist"
        aria-label="Modo de simulación"
        className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-1 rounded-md bg-surface-container border border-outline-variant"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'target-subject'}
          onClick={() => setMode('target-subject')}
          className={
            mode === 'target-subject'
              ? 'py-2 px-3 rounded bg-surface text-primary font-label text-label-md transition-colors duration-state-change ease-state-change'
              : 'py-2 px-3 rounded text-on-surface-variant hover:text-on-surface font-label text-label-md transition-colors duration-state-change ease-state-change'
          }
        >
          Nota necesaria por ramo
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'what-if-multiple'}
          onClick={() => setMode('what-if-multiple')}
          className={
            mode === 'what-if-multiple'
              ? 'py-2 px-3 rounded bg-surface text-primary font-label text-label-md transition-colors duration-state-change ease-state-change'
              : 'py-2 px-3 rounded text-on-surface-variant hover:text-on-surface font-label text-label-md transition-colors duration-state-change ease-state-change'
          }
        >
          Simular próximas notas
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'target-general'}
          onClick={() => setMode('target-general')}
          className={
            mode === 'target-general'
              ? 'py-2 px-3 rounded bg-surface text-primary font-label text-label-md transition-colors duration-state-change ease-state-change'
              : 'py-2 px-3 rounded text-on-surface-variant hover:text-on-surface font-label text-label-md transition-colors duration-state-change ease-state-change'
          }
        >
          Meta promedio general
        </button>
      </div>

      {asignaturasAnio.length === 0 ? (
        <section className="bg-surface border border-outline-variant rounded-md p-6">
          <p className="font-body text-body-md text-on-surface-variant">
            Agrega al menos una asignatura en la sección Asignaturas para usar el simulador.
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Controls */}
          <section className="lg:col-span-7 bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-5">
            {mode === 'target-subject' && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface">Asignatura</span>
                    <select
                      value={selectedSubject?.id ?? ''}
                      onChange={(e) => setSelectedSubjectId(e.target.value)}
                      className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                    >
                      {asignaturasAnio.map((s) => {
                        const avg = activePeriod
                          ? calcularPromedioPeriodo(
                              calificaciones,
                              s.id,
                              activePeriod.id,
                              colegio.metodo_redondeo
                            )
                          : null;
                        return (
                          <option key={s.id} value={s.id}>
                            {s.nombre} ({avg !== null ? `actual: ${formatNotaCompact(avg)}` : 'sin notas'})
                          </option>
                        );
                      })}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface">Período</span>
                    <select
                      value={activePeriod?.id ?? ''}
                      onChange={(e) => setSelectedPeriodId(e.target.value)}
                      className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                    >
                      {orderedPeriods.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.nombre}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-on-surface">
                        Promedio objetivo (1,0 a 7,0)
                      </span>
                      <button
                        type="button"
                        onClick={() => setTargetInput('4.0')}
                        className="font-label text-label-sm text-primary hover:underline"
                      >
                        Aprobar (4,0)
                      </button>
                    </div>
                    <input
                      type="number"
                      step="0.1"
                      min={1.0}
                      max={7.0}
                      value={targetInput}
                      onChange={(e) => setTargetInput(e.target.value)}
                      className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-on-surface">
                      Evaluaciones pendientes
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={6}
                      value={pendingCountInput}
                      onChange={(e) => setPendingCountInput(e.target.value)}
                      className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                    />
                  </label>
                </div>

                {/* Ponderaciones de las evaluaciones pendientes */}
                <div className="flex flex-col gap-2">
                  <span className="font-label text-label-md text-on-surface">
                    Ponderación (%) de cada evaluación pendiente
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {Array.from({ length: pendingCount }, (_, idx) => (
                      <label
                        key={idx}
                        className="flex items-center justify-between gap-2 p-2.5 rounded bg-surface-container-low border border-outline-variant"
                      >
                        <span className="font-label text-label-sm text-on-surface-variant">
                          Eval. {idx + 1}
                        </span>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min={1}
                            max={100}
                            value={pendingWeights[idx] ?? 25}
                            onChange={(e) => {
                              const val = Math.max(1, Math.min(100, Number(e.target.value) || 1));
                              setPendingWeights((prev) => {
                                const next = [...prev];
                                next[idx] = val;
                                return next;
                              });
                            }}
                            className="w-16 rounded border border-outline-variant bg-surface px-2 py-1 font-body text-body-sm text-on-surface tabular-nums focus:border-primary focus:outline-none"
                          />
                          <span className="font-body text-body-sm text-on-surface-variant">%</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </>
            )}

            {mode === 'what-if-multiple' && (
              <>
                <div className="flex flex-col gap-1">
                  <h2 className="font-title text-title-md text-on-surface">
                    Simular notas en varias asignaturas
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Agrega evaluaciones hipotéticas para ver qué pasa con tus promedios y tu promoción.
                  </p>
                </div>

                {hypError && (
                  <div className="p-3 rounded bg-error-container text-on-error-container font-body text-body-sm">
                    {hypError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-on-surface">Asignatura</span>
                    <select
                      value={hypSubjectId}
                      onChange={(e) => setHypSubjectId(e.target.value)}
                      className="w-full rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                    >
                      {asignaturasAnio.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.nombre}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-on-surface">Período</span>
                    <select
                      value={hypPeriodId}
                      onChange={(e) => setHypPeriodId(e.target.value)}
                      className="w-full rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                    >
                      {orderedPeriods.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.nombre}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1 sm:col-span-2">
                    <span className="font-label text-label-md text-on-surface">Evaluación hipotética</span>
                    <input
                      type="text"
                      value={hypName}
                      onChange={(e) => setHypName(e.target.value)}
                      placeholder="Ej. Prueba Unidad 4"
                      className="w-full rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface focus:border-primary focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-on-surface">Nota esperada (1,0–7,0)</span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={hypGradeInput}
                      onChange={(e) => setHypGradeInput(e.target.value)}
                      className="w-full rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-md text-on-surface">Ponderación (%)</span>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={hypWeightInput}
                      onChange={(e) => setHypWeightInput(e.target.value)}
                      className="w-full rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
                    />
                  </label>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleAddHypothetical}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-secondary font-label text-label-md transition-colors duration-state-change ease-state-change"
                  >
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      add
                    </span>
                    <span>Agregar a simulación</span>
                  </button>
                </div>

                {hypList.length > 0 && (
                  <div className="flex flex-col gap-2 pt-2 border-t border-outline-variant">
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-md text-on-surface">
                        Notas incluidas en el escenario ({hypList.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setHypList([])}
                        className="font-label text-label-sm text-error hover:underline"
                      >
                        Limpiar todo
                      </button>
                    </div>
                    <div className="divide-y divide-outline-variant border border-outline-variant rounded">
                      {hypList.map((h, idx) => {
                        const subj = asignaturasAnio.find((a) => a.id === h.asignaturaId);
                        return (
                          <div key={idx} className="p-2.5 flex items-center justify-between gap-3">
                            <div className="flex flex-col min-w-0">
                              <span className="font-label text-label-md text-on-surface truncate">
                                {subj?.nombre}: {h.nombre}
                              </span>
                              <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                                Ponderación {h.ponderacion}%
                              </span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-title text-title-md text-primary tabular-nums">
                                {formatNotaCompact(h.nota)}
                              </span>
                              <button
                                type="button"
                                aria-label="Quitar nota simulada"
                                onClick={() =>
                                  setHypList((prev) => prev.filter((_, i) => i !== idx))
                                }
                                className="w-7 h-7 rounded inline-flex items-center justify-center text-error hover:bg-error-container"
                              >
                                <span className="material-symbols-outlined text-[16px]">close</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}

            {mode === 'target-general' && (
              <>
                <div className="flex flex-col gap-1">
                  <h2 className="font-title text-title-md text-on-surface">
                    Meta de promedio general anual
                  </h2>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    Descubre qué calificaciones necesitas mejorar para alcanzar un promedio general de 4,5, 5,0 o tu propia meta.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGeneralTarget('4.5')}
                    className={`px-3.5 py-2 rounded font-label text-label-md border transition-colors ${
                      generalTarget === '4.5'
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface text-on-surface border-outline-variant hover:bg-surface-container'
                    }`}
                  >
                    Meta 4,5 (1 reprobada)
                  </button>
                  <button
                    type="button"
                    onClick={() => setGeneralTarget('5.0')}
                    className={`px-3.5 py-2 rounded font-label text-label-md border transition-colors ${
                      generalTarget === '5.0'
                        ? 'bg-primary text-on-primary border-primary'
                        : 'bg-surface text-on-surface border-outline-variant hover:bg-surface-container'
                    }`}
                  >
                    Meta 5,0 (2 reprobadas)
                  </button>
                  <label className="flex items-center gap-2 ml-auto">
                    <span className="font-label text-label-md text-on-surface">Otra meta:</span>
                    <input
                      type="number"
                      step="0.1"
                      min={1.0}
                      max={7.0}
                      value={generalTarget}
                      onChange={(e) => setGeneralTarget(e.target.value)}
                      className="w-24 rounded border border-outline-variant bg-surface px-3 py-2 font-body text-body-md text-on-surface tabular-nums focus:border-primary focus:outline-none"
                    />
                  </label>
                </div>

                {metaGeneralResult.yaCumplido ? (
                  <div className="p-4 rounded bg-success-container text-on-success-container font-body text-body-md">
                    Tu promedio general actual ({formatNotaCompact(metaGeneralResult.promedioActual)}) ya alcanza o supera la meta de {formatNotaCompact(generalTargetNum)}.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <span className="font-label text-label-md text-on-surface">
                      Sugerencia de mejora prioritaria por asignatura:
                    </span>
                    <div className="divide-y divide-outline-variant border border-outline-variant rounded">
                      {metaGeneralResult.sugerencias.map((s) => (
                        <div key={s.asignaturaId} className="p-3 flex items-center justify-between gap-3">
                          <span className="font-label text-label-md text-on-surface">{s.nombre}</span>
                          <div className="flex items-center gap-2 font-body text-body-sm tabular-nums">
                            <span className="text-on-surface-variant">{formatNotaCompact(s.actual)}</span>
                            <span className="material-symbols-outlined text-[16px] text-outline">
                              arrow_forward
                            </span>
                            <span className="font-label text-label-md text-primary">
                              {formatNotaCompact(s.metaSugerida)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="p-3.5 rounded bg-primary-container text-on-primary-container flex items-start gap-2.5">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">
                info
              </span>
              <p className="font-body text-body-sm">
                Modo simulación activo: tus calificaciones reales y promedios oficiales permanecen intactos.
              </p>
            </div>
          </section>

          {/* Right Column: Results & Comparison */}
          <section className="lg:col-span-5 flex flex-col gap-4">
            {mode === 'target-subject' && (
              <article className="bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-4">
                <header className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-title-md text-on-surface">Notas necesarias</h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                      !neededResult.alcanzable
                        ? 'bg-error-container text-on-error-container'
                        : neededResult.exigente
                          ? 'bg-warning-container text-on-warning-container'
                          : 'bg-success-container text-on-success-container'
                    }`}
                  >
                    {!neededResult.alcanzable
                      ? 'No alcanzable (> 7,0)'
                      : neededResult.metaSuperada
                        ? 'Meta asegurada'
                        : neededResult.exigente
                          ? 'Exigente'
                          : 'Alcanzable'}
                  </span>
                </header>

                <div className="flex flex-col gap-1">
                  <span className="font-body text-body-sm text-on-surface-variant">
                    Promedio requerido en evaluaciones pendientes
                  </span>
                  <p
                    className={`font-display text-display-lg-mobile md:text-display-lg tabular-nums ${
                      neededResult.alcanzable ? 'text-primary' : 'text-error'
                    }`}
                  >
                    {formatNotaCompact(neededResult.notaMostrar)}
                  </p>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {neededResult.mensaje}
                  </p>
                </div>

                <div className="p-3.5 rounded bg-surface-container-low border border-outline-variant flex flex-col gap-2">
                  <span className="font-label text-label-md text-on-surface">
                    Ejemplo de notas por obtener:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {neededResult.notasPorEvaluacion.map((ev, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded bg-surface border border-outline-variant font-label text-label-md text-on-surface tabular-nums"
                      >
                        {ev.nombre} ({ev.ponderacion}%): {formatNotaCompact(ev.nota)}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            )}

            {/* Actual vs Simulated Comparison */}
            <article className="bg-surface border border-outline-variant rounded-md p-5 flex flex-col gap-3">
              <h2 className="font-title text-title-md text-on-surface">
                Situación actual vs. simulada
              </h2>

              {(() => {
                const comp = mode === 'target-subject' ? mode1Comparison : mode2Comparison;
                if (!comp) return null;
                return (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded bg-surface-container-low border border-outline-variant flex flex-col gap-1">
                      <span className="font-label text-label-sm text-on-surface-variant">Actual</span>
                      <span className="font-headline text-headline-md text-on-surface tabular-nums">
                        {formatNotaCompact(comp.actual.promedioGeneralAnual)}
                      </span>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {comp.actual.reprobadasIncidentes.length} reprobada(s)
                      </span>
                    </div>

                    <div className="p-3 rounded bg-primary-container border border-primary/20 flex flex-col gap-1">
                      <span className="font-label text-label-sm text-on-primary-container">Simulada</span>
                      <span className="font-headline text-headline-md text-primary tabular-nums">
                        {formatNotaCompact(comp.simulada.promedioGeneralAnual)}
                      </span>
                      <span className="font-body text-body-sm text-on-primary-container">
                        {comp.simulada.reprobadasIncidentes.length} reprobada(s)
                      </span>
                    </div>
                  </div>
                );
              })()}

              {mode === 'what-if-multiple' && mode2Comparison.cambiosPorAsignatura.length > 0 && (
                <div className="flex flex-col gap-1.5 pt-1">
                  {mode2Comparison.cambiosPorAsignatura
                    .filter((c) => c.promedioActual !== c.promedioSimulado)
                    .map((c) => (
                      <div key={c.asignaturaId} className="flex items-center justify-between text-body-sm">
                        <span className="text-on-surface font-medium">{c.nombre}</span>
                        <span className="tabular-nums text-primary font-semibold">
                          {formatNotaCompact(c.promedioActual)} → {formatNotaCompact(c.promedioSimulado)}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </article>

            {/* Recommended Subjects to Improve for Decreto 67 */}
            <article className="bg-surface border border-outline-variant rounded-md p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-on-surface">
                  ¿Qué asignaturas priorizar?
                </h2>
                <span className="font-label text-label-sm text-on-surface-variant">Decreto 67</span>
              </div>

              {recomendaciones.length === 0 ? (
                <p className="font-body text-body-sm text-on-surface-variant">
                  Todas tus asignaturas evaluadas superan el 4,8. Mantén tu ritmo actual para sostener tu promoción.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {recomendaciones.slice(0, 3).map((rec) => (
                    <div
                      key={rec.asignaturaId}
                      className="p-3 rounded bg-surface-container-low border border-outline-variant flex flex-col gap-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-md text-on-surface">{rec.nombre}</span>
                        <span
                          className={`font-label text-label-sm px-2 py-0.5 rounded-full ${
                            rec.prioridad === 'alta'
                              ? 'bg-error-container text-on-error-container'
                              : 'bg-warning-container text-on-warning-container'
                          }`}
                        >
                          Prom. {formatNotaCompact(rec.promedioActual)}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-on-surface-variant">{rec.razon}</p>
                    </div>
                  ))}
                </div>
              )}
            </article>
          </section>
        </div>
      )}
    </div>
  );
}
