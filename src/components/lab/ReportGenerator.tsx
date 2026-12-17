import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { EXPERIMENTS, EXPERIMENT_MAP } from '../../data/experiments';
import { getCalculationBreakdown } from '../../engine/physicsModels';
import { ExperimentId, StudentProfile } from '../../types/lab';
import { ObservationsStore, ProgressStore } from '../../utils/storage';
import { GraphPanel } from './GraphPanel';
import { ObservationTable } from './ObservationTable';

interface ReportGeneratorProps {
  initialExpId: ExperimentId;
  profile: StudentProfile;
  onUpdateProfile: (profile: StudentProfile) => void;
  observations: ObservationsStore;
  progress: ProgressStore;
  onUpdateConclusion: (expId: ExperimentId, text: string) => void;
}

export const ReportGenerator: React.FC<ReportGeneratorProps> = ({
  initialExpId,
  profile,
  onUpdateProfile,
  observations,
  progress,
  onUpdateConclusion,
}) => {
  const [selectedExpId, setSelectedExpId] = useState<ExperimentId>(initialExpId);
  const [reportDate, setReportDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [includeViva, setIncludeViva] = useState<boolean>(true);

  const experiment = EXPERIMENT_MAP[selectedExpId];
  const rows = observations[selectedExpId] ?? [];
  const expProgress = progress[selectedExpId];
  const calcSteps = getCalculationBreakdown(selectedExpId, rows[rows.length - 1]);

  return (
    <div className="space-y-6">
      {/* Non-printing Configuration Toolbar */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Student Laboratory Report Generator</h2>
            <p className="text-xs text-slate-500">
              Automatically compiles your student metadata, observations, calculations, graphs, and conclusion into a
              print-ready academic report for browser PDF export.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            Print / Save as PDF
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          <label className="space-y-1">
            <span className="font-medium text-slate-700 block">Select Experiment</span>
            <select
              value={selectedExpId}
              onChange={(e) => setSelectedExpId(e.target.value as ExperimentId)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-md"
            >
              {EXPERIMENTS.map((exp) => (
                <option key={exp.id} value={exp.id}>
                  {exp.code}: {exp.title}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="font-medium text-slate-700 block">Student Name</span>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => onUpdateProfile({ ...profile, name: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md"
            />
          </label>

          <label className="space-y-1">
            <span className="font-medium text-slate-700 block">Roll Number / Reg. No.</span>
            <input
              type="text"
              value={profile.rollNumber}
              onChange={(e) => onUpdateProfile({ ...profile, rollNumber: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md font-mono"
            />
          </label>

          <label className="space-y-1">
            <span className="font-medium text-slate-700 block">Department</span>
            <input
              type="text"
              value={profile.department}
              onChange={(e) => onUpdateProfile({ ...profile, department: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md"
            />
          </label>

          <label className="space-y-1">
            <span className="font-medium text-slate-700 block">Institution Name</span>
            <input
              type="text"
              value={profile.institution}
              onChange={(e) => onUpdateProfile({ ...profile, institution: e.target.value })}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-md"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="font-medium text-slate-700 block">Date</span>
              <input
                type="date"
                value={reportDate}
                onChange={(e) => setReportDate(e.target.value)}
                className="w-full px-2.5 py-2 bg-white border border-slate-300 rounded-md font-mono"
              />
            </label>
            <label className="flex items-center gap-2 pt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={includeViva}
                onChange={(e) => setIncludeViva(e.target.checked)}
                className="rounded border-slate-300"
              />
              <span className="text-slate-700 font-medium">Include Viva Q&amp;A</span>
            </label>
          </div>
        </div>
      </div>

      {/* Print-Ready Academic Report Sheet */}
      <div className="print-container bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-7 max-w-5xl mx-auto">
        {/* Institutional Header */}
        <div className="border-b-2 border-slate-900 pb-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{profile.institution}</div>
            <div className="text-sm font-semibold text-slate-800">{profile.department}</div>
            <div className="text-xs text-slate-600 mt-0.5">{profile.course} · {profile.semester}</div>
          </div>
          <div className="text-right text-xs font-mono space-y-0.5">
            <div><span className="text-slate-500">Student:</span> <strong>{profile.name}</strong></div>
            <div><span className="text-slate-500">Roll No:</span> <strong>{profile.rollNumber}</strong></div>
            <div><span className="text-slate-500">Date:</span> {reportDate}</div>
          </div>
        </div>

        {/* Title & Aim */}
        <div className="space-y-2">
          <div className="text-xs font-mono font-semibold text-teal-700">EXPERIMENT {experiment.code}</div>
          <h1 className="text-2xl font-bold text-slate-900">{experiment.title}</h1>
          <p className="text-sm text-slate-700">
            <strong>Aim: </strong>
            {experiment.aim}
          </p>
        </div>

        {/* Objectives */}
        <div className="space-y-1.5 print-avoid-break">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1">
            1. Objectives
          </h3>
          <ul className="list-disc list-inside text-xs text-slate-700 space-y-1">
            {experiment.objectives.map((o) => (
              <li key={o}>{o}</li>
            ))}
          </ul>
        </div>

        {/* Apparatus & Theory */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print-avoid-break">
          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1">
              2. Apparatus Used
            </h3>
            <ul className="list-disc list-inside text-xs text-slate-700 space-y-1">
              {experiment.apparatus.map((a) => (
                <li key={a.name}>
                  <strong>{a.name}</strong> ({a.specification})
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-1.5">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1">
              3. Governing Theory &amp; Equations
            </h3>
            <p className="text-xs text-slate-700 leading-relaxed">{experiment.theory.principle}</p>
            <div className="space-y-1 pt-1">
              {experiment.theory.equations.slice(0, 3).map((eq) => (
                <div key={eq.id} className="text-[11px] font-mono bg-slate-50 border border-slate-200 px-2 py-1 rounded">
                  {eq.formula}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Procedure */}
        <div className="space-y-1.5 print-avoid-break">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1">
            4. Procedure Summary
          </h3>
          <ol className="list-decimal list-inside text-xs text-slate-700 space-y-1">
            {experiment.procedure.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
        </div>

        {/* Observation Table */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1">
            5. Observation &amp; Tabulated Results ({rows.length} Trials)
          </h3>
          <ObservationTable
            experiment={experiment}
            rows={rows}
            readOnly
            onUpdateCell={() => {}}
            onDeleteRow={() => {}}
            onAddManualRow={() => {}}
            onLoadSamples={() => {}}
            onResetRows={() => {}}
          />
        </div>

        {/* Sample Calculations */}
        {calcSteps.length > 0 && (
          <div className="space-y-2 print-avoid-break">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1">
              6. Sample Calculations (Trial #{rows[rows.length - 1].trialNo})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {calcSteps.map((s) => (
                <div key={s.label} className="p-2.5 border border-slate-200 rounded-md text-xs">
                  <div className="font-semibold text-slate-900">{s.label}</div>
                  <div className="font-mono text-[11px] text-slate-600 mt-0.5">{s.formula} = {s.substitution}</div>
                  <div className="font-mono font-bold text-slate-900 mt-0.5">= {s.result} {s.unit}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Graphs */}
        {rows.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1">
              7. Characteristic Curves
            </h3>
            <GraphPanel experiment={experiment} rows={rows} compact />
          </div>
        )}

        {/* Editable Conclusion */}
        <div className="space-y-2 print-avoid-break">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1">
            8. Results &amp; Conclusion
          </h3>
          <textarea
            rows={4}
            value={expProgress.conclusionText}
            onChange={(e) => onUpdateConclusion(selectedExpId, e.target.value)}
            className="no-print w-full p-3 text-xs text-slate-800 bg-slate-50 border border-slate-300 rounded-md"
          />
          <p className="hidden print-only text-xs text-slate-800 leading-relaxed whitespace-pre-wrap">
            {expProgress.conclusionText}
          </p>
        </div>

        {/* Viva Questions */}
        {includeViva && (
          <div className="space-y-2 print-page-break">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide border-b border-slate-200 pb-1">
              9. Selected Viva Voce Questions &amp; Answers
            </h3>
            <div className="space-y-2.5 text-xs">
              {experiment.vivaQuestions.slice(0, 6).map((q, i) => (
                <div key={q.id} className="print-avoid-break">
                  <div className="font-semibold text-slate-900">
                    Q{i + 1}. {q.question}
                  </div>
                  <div className="text-slate-700 mt-0.5">Ans: {q.answer}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
