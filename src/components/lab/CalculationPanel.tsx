import React, { useState } from 'react';
import { getCalculationBreakdown } from '../../engine/physicsModels';
import { ExperimentSpec, ObservationRow } from '../../types/lab';

interface CalculationPanelProps {
  experiment: ExperimentSpec;
  rows: ObservationRow[];
}

export const CalculationPanel: React.FC<CalculationPanelProps> = ({ experiment, rows }) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(Math.max(0, rows.length - 1));
  const safeIndex = rows.length > 0 ? Math.min(selectedIndex, rows.length - 1) : 0;
  const activeRow = rows[safeIndex];
  const steps = getCalculationBreakdown(experiment.id, activeRow);

  if (rows.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
        <p className="text-sm font-medium text-slate-700">No trial selected for step-by-step calculation.</p>
        <p className="text-xs text-slate-500 mt-1">
          Record a reading from the simulation or add/load trials in the Observation Table to inspect equation substitutions.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-5 py-3.5">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">Step-by-Step Sample Calculations</h4>
          <p className="text-xs text-slate-500">
            Showing equation substitutions and SI units for Trial #{activeRow.trialNo}
            {activeRow.isSample ? ' (Sample Lab Trial)' : ''}
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-700">
          <span className="font-medium">Inspect Trial:</span>
          <select
            value={safeIndex}
            onChange={(e) => setSelectedIndex(Number(e.target.value))}
            className="px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded-md text-xs font-mono"
          >
            {rows.map((r, idx) => (
              <option key={r.id} value={idx}>
                Trial #{r.trialNo} ({r.timestamp})
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {steps.map((step) => (
          <div key={step.label} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold text-slate-900">{step.label}</span>
              <span className="text-sm font-mono font-bold text-teal-700 tabular-nums whitespace-nowrap">
                {step.result} <span className="text-[11px] font-normal text-slate-500">{step.unit}</span>
              </span>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-md px-3 py-2 text-xs font-mono text-slate-800 overflow-x-auto">
              <div>{step.formula}</div>
              <div className="text-slate-500 mt-1">= {step.substitution}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
        <div className="text-xs font-semibold text-slate-800 mb-1.5">Governing Assumptions &amp; Model Scope</div>
        <ul className="list-disc list-inside text-xs text-slate-600 space-y-1">
          {experiment.theory.assumptions.map((a) => (
            <li key={a}>{a}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};
