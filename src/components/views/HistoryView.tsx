import React from 'react';
import { ArrowRight, CheckCircle2, Clock, FileText } from 'lucide-react';
import { EXPERIMENTS } from '../../data/experiments';
import { ExperimentId } from '../../types/lab';
import { ObservationsStore, ProgressStore } from '../../utils/storage';

interface HistoryViewProps {
  observations: ObservationsStore;
  progress: ProgressStore;
  onOpenExperiment: (id: ExperimentId) => void;
  onOpenReport: (id: ExperimentId) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  observations,
  progress,
  onOpenExperiment,
  onOpenReport,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-xl font-bold text-slate-900">Student Experiment History</h2>
        <p className="text-xs text-slate-500 mt-1">
          Persistent session tracking across all 7 Thermal Engineering &amp; I.C. Engines experiments (stored in local
          browser storage).
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-4 py-3 text-left font-semibold">Experiment</th>
                <th className="px-4 py-3 text-left font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Trials Recorded</th>
                <th className="px-4 py-3 text-right font-semibold">Steps Visited</th>
                <th className="px-4 py-3 text-left font-semibold">Last Activity</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {EXPERIMENTS.map((exp) => {
                const p = progress[exp.id];
                const rows = observations[exp.id] ?? [];
                return (
                  <tr key={exp.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="font-mono text-[11px] font-semibold text-teal-700">{exp.code}</div>
                      <div className="font-semibold text-slate-900">{exp.title}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {p.completed ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                        </span>
                      ) : p.opened ? (
                        <span className="inline-flex items-center gap-1 text-sky-700 font-medium">
                          <Clock className="w-3.5 h-3.5" /> In Progress
                        </span>
                      ) : (
                        <span className="text-slate-400">Not Started</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {rows.length}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                      {p.stepsVisited.length} / 12
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-500 whitespace-nowrap">
                      {p.lastVisited ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenExperiment(exp.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800"
                        >
                          Open <ArrowRight className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenReport(exp.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-slate-200 text-slate-700 rounded-md hover:bg-slate-50"
                        >
                          <FileText className="w-3 h-3" /> Report
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
