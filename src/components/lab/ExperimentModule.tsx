import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { ExperimentProgress, ExperimentSpec, ObservationRow, WorkflowStepId } from '../../types/lab';
import { ThreeApparatusViewer } from '../simulations/ThreeApparatusViewer';
import { ValveTimingSim } from '../simulations/ValveTimingSim';
import { FlashFirePointSim } from '../simulations/FlashFirePointSim';
import { DieselPerformanceSim } from '../simulations/DieselPerformanceSim';
import { HeatBalanceSim } from '../simulations/HeatBalanceSim';
import { MorseTestSim } from '../simulations/MorseTestSim';
import { RetardationTestSim } from '../simulations/RetardationTestSim';
import { RefrigerationCopSim } from '../simulations/RefrigerationCopSim';
import { ObservationTable } from './ObservationTable';
import { CalculationPanel } from './CalculationPanel';
import { GraphPanel } from './GraphPanel';
import { VivaSection } from './VivaSection';

export const WORKFLOW_STEPS: { id: WorkflowStepId; number: number; label: string }[] = [
  { id: 'introduction', number: 1, label: 'Introduction' },
  { id: 'objectives', number: 2, label: 'Objectives' },
  { id: 'theory', number: 3, label: 'Theory' },
  { id: 'apparatus', number: 4, label: 'Apparatus' },
  { id: 'procedure', number: 5, label: 'Procedure' },
  { id: 'simulation', number: 6, label: 'Simulation' },
  { id: 'observation', number: 7, label: 'Observation' },
  { id: 'calculations', number: 8, label: 'Calculations' },
  { id: 'graphs', number: 9, label: 'Graphs' },
  { id: 'results', number: 10, label: 'Results' },
  { id: 'conclusion', number: 11, label: 'Conclusion' },
  { id: 'viva', number: 12, label: 'Viva Voce' },
];

interface ExperimentModuleProps {
  experiment: ExperimentSpec;
  rows: ObservationRow[];
  progress: ExperimentProgress;
  onRecordTrial: (rawValues: Record<string, number | string>) => void;
  onUpdateCell: (rowId: string, key: string, value: number | string) => void;
  onDeleteRow: (rowId: string) => void;
  onAddManualRow: () => void;
  onLoadSamples: () => void;
  onResetRows: () => void;
  onVisitStep: (step: WorkflowStepId) => void;
  onUpdateConclusion: (text: string) => void;
  onToggleVivaReveal: (qId: string) => void;
  onRevealAllViva: (reveal: boolean) => void;
  onToggleCompleted: () => void;
  onOpenReport: () => void;
}

export const ExperimentModule: React.FC<ExperimentModuleProps> = ({
  experiment,
  rows,
  progress,
  onRecordTrial,
  onUpdateCell,
  onDeleteRow,
  onAddManualRow,
  onLoadSamples,
  onResetRows,
  onVisitStep,
  onUpdateConclusion,
  onToggleVivaReveal,
  onRevealAllViva,
  onToggleCompleted,
  onOpenReport,
}) => {
  const [activeStep, setActiveStep] = useState<WorkflowStepId>('simulation');
  const [justRecordedMsg, setJustRecordedMsg] = useState<string | null>(null);
  const [imgError, setImgError] = useState(false);

  const selectStep = (step: WorkflowStepId) => {
    setActiveStep(step);
    onVisitStep(step);
  };

  const currentIdx = WORKFLOW_STEPS.findIndex((s) => s.id === activeStep);

  const handleRecordFromSim = (rawValues: Record<string, number | string>) => {
    onRecordTrial(rawValues);
    setJustRecordedMsg(`Trial #${rows.length + 1} recorded to Observation Table.`);
    window.setTimeout(() => setJustRecordedMsg(null), 3200);
  };

  const renderSimulation = () => {
    switch (experiment.id) {
      case 'valve-port-timing':
        return <ValveTimingSim onRecordTrial={handleRecordFromSim} />;
      case 'flash-fire-point':
        return <FlashFirePointSim onRecordTrial={handleRecordFromSim} />;
      case 'diesel-performance':
        return <DieselPerformanceSim onRecordTrial={handleRecordFromSim} />;
      case 'diesel-heat-balance':
        return <HeatBalanceSim onRecordTrial={handleRecordFromSim} />;
      case 'morse-test':
        return <MorseTestSim onRecordTrial={handleRecordFromSim} />;
      case 'retardation-test':
        return <RetardationTestSim onRecordTrial={handleRecordFromSim} />;
      case 'refrigeration-cop':
        return <RefrigerationCopSim onRecordTrial={handleRecordFromSim} />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Experiment Header Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1 max-w-3xl">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-mono font-semibold text-teal-700">{experiment.code}</span>
            <span aria-hidden="true">·</span>
            <span>{experiment.category}</span>
            <span aria-hidden="true">·</span>
            <span>{experiment.estimatedMinutes} min</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight text-balance">
            {experiment.title}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">{experiment.aim}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleCompleted}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap ${
              progress.completed
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {progress.completed ? 'Completed' : 'Mark Complete'}
          </button>

          <button
            type="button"
            onClick={onOpenReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <FileText className="w-4 h-4" />
            Generate Lab Report
          </button>
        </div>
      </div>

      {/* 12-Step Standardized Academic Workflow Navigation */}
      <div className="bg-white border border-slate-200 rounded-xl p-2 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          {WORKFLOW_STEPS.map((step) => {
            const isActive = step.id === activeStep;
            const isVisited = progress.stepsVisited.includes(step.id);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => selectStep(step.id)}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : isVisited
                    ? 'text-teal-800 bg-teal-50/70 hover:bg-teal-100/70'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="font-mono text-[11px] opacity-80">{String(step.number).padStart(2, '0')}</span>
                <span>{step.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {justRecordedMsg && (
        <div className="flex items-center justify-between gap-4 px-4 py-2.5 bg-teal-50 border border-teal-200 rounded-lg text-xs font-medium text-teal-900">
          <span>{justRecordedMsg}</span>
          <button
            type="button"
            onClick={() => selectStep('observation')}
            className="font-semibold underline hover:text-teal-700"
          >
            View Observation Table ({rows.length})
          </button>
        </div>
      )}

      {/* Active Step Content */}
      <div className="min-h-[420px]">
        {activeStep === 'introduction' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 max-w-4xl">
            <div>
              <h3 className="text-base font-semibold text-slate-900">01. Background &amp; Engineering Context</h3>
              <p className="text-sm text-slate-700 leading-relaxed mt-2">{experiment.introduction}</p>
            </div>
            <div className="pt-4 border-t border-slate-100">
              <h4 className="text-sm font-semibold text-slate-900">Practical &amp; Industrial Relevance</h4>
              <p className="text-sm text-slate-700 leading-relaxed mt-1.5">{experiment.practicalRelevance}</p>
            </div>
          </div>
        )}

        {activeStep === 'objectives' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 max-w-4xl">
            <h3 className="text-base font-semibold text-slate-900">02. Measurable Learning Objectives</h3>
            <ol className="space-y-3">
              {experiment.objectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                  <span className="font-mono text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 rounded px-2 py-0.5 shrink-0 mt-0.5">
                    LO-{idx + 1}
                  </span>
                  <span>{obj}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {activeStep === 'theory' && (
          <div className="space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <h3 className="text-base font-semibold text-slate-900">03. Scientific Theory &amp; Principles</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{experiment.theory.principle}</p>
              <p className="text-sm text-slate-600 leading-relaxed">{experiment.theory.physicalInterpretation}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {experiment.theory.equations.map((eq) => (
                <div key={eq.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
                  <div className="text-xs font-semibold text-slate-900">{eq.title}</div>
                  <div className="bg-slate-50 border border-slate-200 rounded-md px-3 py-2.5 text-sm font-mono font-semibold text-slate-900 overflow-x-auto">
                    {eq.formula}
                  </div>
                  <p className="text-xs text-slate-600">{eq.description}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white border border-slate-200 rounded-xl p-5">
                <h4 className="text-sm font-semibold text-slate-900 mb-3">Nomenclature &amp; SI Units</h4>
                <div className="divide-y divide-slate-100 text-xs">
                  {experiment.theory.variables.map((v) => (
                    <div key={v.symbol} className="py-2 flex items-center justify-between gap-4">
                      <div>
                        <span className="font-mono font-bold text-slate-900 mr-2">{v.symbol}</span>
                        <span className="text-slate-600">{v.name}</span>
                      </div>
                      <span className="font-mono text-slate-500 shrink-0">{v.unit}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <h4 className="text-sm font-semibold text-slate-900">Assumptions &amp; Simulation Limitations</h4>
                <ul className="list-disc list-inside text-xs text-slate-600 space-y-1.5">
                  {experiment.theory.assumptions.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
                <div className="pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
                  <strong className="text-slate-800">Model Scope &amp; Limitations: </strong>
                  {experiment.theory.limitations}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeStep === 'apparatus' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="text-base font-semibold text-slate-900">04. Laboratory Apparatus &amp; Instrumentation</h3>
                <div className="divide-y divide-slate-100">
                  {experiment.apparatus.map((item) => (
                    <div key={item.name} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">{item.name}</span>
                        <span className="text-xs font-mono text-teal-700">{item.category}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{item.role}</p>
                      <div className="text-[11px] font-mono text-slate-500 mt-1">Spec: {item.specification}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 flex flex-col justify-between">
                {experiment.imagePath && !imgError ? (
                  <img
                    src={experiment.imagePath}
                    alt={`${experiment.title} apparatus diagram`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-64 object-cover rounded-lg border border-slate-200"
                  />
                ) : (
                  <div className="w-full h-64 rounded-lg border border-slate-200 bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center justify-center p-6 text-center">
                    <div className="text-xs font-mono text-teal-700 font-semibold">{experiment.code}</div>
                    <div className="text-sm font-semibold text-slate-800 mt-1">{experiment.shortTitle} Test Rig</div>
                    <p className="text-xs text-slate-500 mt-1">
                      Launch Step 06 (Interactive Simulation) to inspect live animated components and instruments.
                    </p>
                  </div>
                )}
                <p className="text-xs text-slate-500 mt-3">
                  Proceed to Step 06 for full real-time interactive instrument control and parameter manipulation.
                </p>
              </div>
            </div>

            {experiment.has3DApparatus && (
              <ThreeApparatusViewer
                title={`3D Interactive Engine Cutaway Explorer (${experiment.shortTitle})`}
              />
            )}
          </div>
        )}

        {activeStep === 'procedure' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 max-w-4xl">
            <h3 className="text-base font-semibold text-slate-900">05. Standard Experimental Procedure</h3>
            <ol className="space-y-3">
              {experiment.procedure.map((stepText, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                  <span className="w-6 h-6 rounded-full bg-slate-900 text-white font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{stepText}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {activeStep === 'simulation' && renderSimulation()}

        {activeStep === 'observation' && (
          <ObservationTable
            experiment={experiment}
            rows={rows}
            onUpdateCell={onUpdateCell}
            onDeleteRow={onDeleteRow}
            onAddManualRow={onAddManualRow}
            onLoadSamples={onLoadSamples}
            onResetRows={onResetRows}
          />
        )}

        {activeStep === 'calculations' && <CalculationPanel experiment={experiment} rows={rows} />}

        {activeStep === 'graphs' && <GraphPanel experiment={experiment} rows={rows} />}

        {activeStep === 'results' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">10. Experimental Results Summary</h3>
                <p className="text-xs text-slate-500">
                  Compiled from {rows.length} recorded {rows.length === 1 ? 'trial' : 'trials'} in your Observation Table
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenReport}
                className="px-3.5 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800"
              >
                Open Print-Ready Lab Report
              </button>
            </div>

            {rows.length === 0 ? (
              <p className="text-sm text-slate-600">
                No trials have been recorded yet. Complete Step 06 (Simulation) or Step 07 (Observation Table) to
                populate numerical results.
              </p>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {experiment.observationColumns
                    .filter((c) => c.kind === 'calculated')
                    .slice(0, 8)
                    .map((col) => {
                      const latestVal = rows[rows.length - 1].values[col.key];
                      const formatted =
                        typeof latestVal === 'number' && typeof col.decimals === 'number'
                          ? latestVal.toFixed(col.decimals)
                          : String(latestVal ?? '—');
                      return (
                        <div key={col.key} className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                          <div className="text-[11px] text-slate-500">Latest {col.label}</div>
                          <div className="text-lg font-mono font-bold text-slate-900 tabular-nums mt-0.5">
                            {formatted}{' '}
                            <span className="text-xs font-normal text-slate-400">{col.unit}</span>
                          </div>
                        </div>
                      );
                    })}
                </div>
                <p className="text-xs text-slate-500">
                  Above summary displays values from your latest recorded trial (Trial #{rows[rows.length - 1].trialNo}).
                </p>
              </div>
            )}
          </div>
        )}

        {activeStep === 'conclusion' && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4 max-w-4xl">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">11. Student Conclusion &amp; Inference</h3>
                <p className="text-xs text-slate-500">
                  Edit your experimental inference below. Your text is saved automatically and included in your PDF Lab
                  Report.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onUpdateConclusion(experiment.defaultConclusion)}
                className="text-xs text-slate-600 border border-slate-200 px-2.5 py-1 rounded-md hover:bg-slate-50"
              >
                Restore Template
              </button>
            </div>
            <textarea
              rows={6}
              value={progress.conclusionText}
              onChange={(e) => onUpdateConclusion(e.target.value)}
              className="w-full p-3.5 text-sm text-slate-800 bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:border-teal-600 leading-relaxed"
              placeholder="Write your engineering observations, experimental trends, and sources of error..."
            />
          </div>
        )}

        {activeStep === 'viva' && (
          <VivaSection
            questions={experiment.vivaQuestions}
            revealedIds={progress.vivaRevealedIds}
            onToggleReveal={onToggleVivaReveal}
            onRevealAll={onRevealAllViva}
          />
        )}
      </div>

      {/* Bottom Prev / Next Step Bar */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          disabled={currentIdx <= 0}
          onClick={() => currentIdx > 0 && selectStep(WORKFLOW_STEPS[currentIdx - 1].id)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 disabled:opacity-40"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Previous Step
        </button>

        <span className="text-xs text-slate-500 font-mono">
          Step {currentIdx + 1} of {WORKFLOW_STEPS.length}
        </span>

        <button
          type="button"
          disabled={currentIdx >= WORKFLOW_STEPS.length - 1}
          onClick={() =>
            currentIdx < WORKFLOW_STEPS.length - 1 && selectStep(WORKFLOW_STEPS[currentIdx + 1].id)
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 disabled:opacity-40"
        >
          Next Step
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
