import React, { useState } from 'react';
import { EXPERIMENTS, EXPERIMENT_MAP } from '../../data/experiments';
import { ExperimentId } from '../../types/lab';

export const ResourcesView: React.FC = () => {
  const [selectedId, setSelectedId] = useState<ExperimentId>('diesel-performance');
  const exp = EXPERIMENT_MAP[selectedId];
  const res = exp.learningResources;

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Thermal Engineering Learning Resources</h2>
          <p className="text-xs text-slate-500 mt-1">
            Formula compendium, engineering terminology, error analysis, troubleshooting, and safety manual per
            experiment.
          </p>
        </div>

        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value as ExperimentId)}
          className="px-3 py-2 text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg text-slate-900"
        >
          {EXPERIMENTS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.code}: {item.shortTitle}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">Key Governing Formulas</h3>
          <div className="space-y-3">
            {res.keyFormulas.map((f) => (
              <div key={f.title} className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <div className="text-xs font-semibold text-slate-900">{f.title}</div>
                <div className="font-mono text-xs font-bold text-teal-800 mt-1">{f.formula}</div>
                <div className="text-[11px] text-slate-600 mt-1">{f.note}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">Core Terminology</h3>
          <div className="divide-y divide-slate-100">
            {res.terminology.map((t) => (
              <div key={t.term} className="py-2.5 first:pt-0 last:pb-0">
                <div className="text-xs font-semibold text-slate-900">{t.term}</div>
                <div className="text-xs text-slate-600 mt-0.5">{t.definition}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">Common Experimental Errors &amp; Troubleshooting</h3>
          <ul className="list-disc list-inside text-xs text-slate-600 space-y-1.5">
            {res.commonErrors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
          <div className="pt-3 border-t border-slate-100 space-y-2">
            {res.troubleshooting.map((tr) => (
              <div key={tr.issue} className="text-xs bg-amber-50 border border-amber-200 rounded-md p-2.5">
                <div className="font-semibold text-amber-900">{tr.issue}</div>
                <div className="text-amber-800 mt-0.5">
                  Cause: {tr.cause} · Remedy: {tr.remedy}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 mb-2">Safety Guidance</h3>
            <ul className="list-disc list-inside text-xs text-slate-600 space-y-1.5">
              {res.safetyGuidance.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
          <div className="pt-3 border-t border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900 mb-2">Industrial Applications</h3>
            <ul className="list-disc list-inside text-xs text-slate-600 space-y-1.5">
              {res.applications.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
