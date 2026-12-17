import React from 'react';
import { Download, FileSpreadsheet, ArrowRight } from 'lucide-react';
import { EXPERIMENTS } from '../../data/experiments';
import { ExperimentId } from '../../types/lab';
import { exportObservationsToCSV } from '../../utils/csvExport';
import { ObservationsStore } from '../../utils/storage';

interface ObservationsOverviewProps {
  observations: ObservationsStore;
  onOpenExperiment: (id: ExperimentId) => void;
  onLoadSamples: (id: ExperimentId) => void;
}

export const ObservationsOverview: React.FC<ObservationsOverviewProps> = ({
  observations,
  onOpenExperiment,
  onLoadSamples,
}) => {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-xl font-bold text-slate-900">Observation Records Repository</h2>
        <p className="text-xs text-slate-500 mt-1">
          Central ledger of recorded trials across every laboratory experiment with direct CSV download.
        </p>
      </div>

      <div className="space-y-4">
        {EXPERIMENTS.map((exp) => {
          const rows = observations[exp.id] ?? [];
          return (
            <div key={exp.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono text-teal-700 font-semibold">
                  {exp.code} · {rows.length} {rows.length === 1 ? 'Trial' : 'Trials'} Recorded
                </div>
                <h3 className="text-sm font-semibold text-slate-900 mt-0.5">{exp.title}</h3>
                <div className="text-xs text-slate-500 mt-1">
                  Columns: {exp.observationColumns.map((c) => c.label).join(', ')}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {rows.length === 0 && (
                  <button
                    type="button"
                    onClick={() => onLoadSamples(exp.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" /> Load Sample Trials
                  </button>
                )}
                <button
                  type="button"
                  disabled={rows.length === 0}
                  onClick={() => exportObservationsToCSV(exp, rows)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-300 text-slate-800 rounded-md hover:bg-slate-50 disabled:opacity-40"
                >
                  <Download className="w-3.5 h-3.5" /> Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => onOpenExperiment(exp.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800"
                >
                  Open Module <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
