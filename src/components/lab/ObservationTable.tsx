import React, { useState } from 'react';
import { Download, FileSpreadsheet, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { ExperimentSpec, ObservationRow } from '../../types/lab';
import { exportObservationsToCSV } from '../../utils/csvExport';

interface ObservationTableProps {
  experiment: ExperimentSpec;
  rows: ObservationRow[];
  onUpdateCell: (rowId: string, key: string, value: number | string) => void;
  onDeleteRow: (rowId: string) => void;
  onAddManualRow: () => void;
  onLoadSamples: () => void;
  onResetRows: () => void;
  readOnly?: boolean;
}

export const ObservationTable: React.FC<ObservationTableProps> = ({
  experiment,
  rows,
  onUpdateCell,
  onDeleteRow,
  onAddManualRow,
  onLoadSamples,
  onResetRows,
  readOnly = false,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {!readOnly && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50">
          <div>
            <h4 className="text-sm font-semibold text-slate-900">
              Laboratory Observation &amp; Calculation Table
            </h4>
            <p className="text-xs text-slate-500">
              Edit any measured cell directly to recalculate derived parameters in real time · {rows.length}{' '}
              {rows.length === 1 ? 'trial' : 'trials'} recorded
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onAddManualRow}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 text-slate-800 rounded-md hover:bg-slate-100 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" /> Add Row
            </button>

            <button
              type="button"
              onClick={onLoadSamples}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 text-slate-800 rounded-md hover:bg-slate-100 whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" /> Load Sample Trials
            </button>

            <button
              type="button"
              disabled={rows.length === 0}
              onClick={() => exportObservationsToCSV(experiment, rows)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-md hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV
            </button>

            {rows.length > 0 &&
              (confirmReset ? (
                <div className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-md px-2 py-1">
                  <span className="text-[11px] font-medium text-rose-800">Clear all?</span>
                  <button
                    type="button"
                    onClick={() => {
                      onResetRows();
                      setConfirmReset(false);
                    }}
                    className="text-[11px] font-semibold text-rose-700 hover:underline px-1"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="text-[11px] text-slate-600 hover:underline px-1"
                  >
                    No
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-rose-700 border border-rose-200 rounded-md hover:bg-rose-50 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              ))}
          </div>
        </div>
      )}

      {rows.length === 0 ? (
        <div className="p-10 text-center space-y-3">
          <p className="text-sm font-medium text-slate-700">No experimental trials recorded yet.</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Run the Interactive Simulation and click <strong>Record Trial Reading</strong>, add a row manually, or load
            calibrated sample laboratory trials to inspect calculations and curves.
          </p>
          {!readOnly && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onAddManualRow}
                className="px-3.5 py-1.5 text-xs font-medium border border-slate-300 rounded-md text-slate-700 hover:bg-slate-50"
              >
                Add Manual Trial
              </button>
              <button
                type="button"
                onClick={onLoadSamples}
                className="px-3.5 py-1.5 text-xs font-semibold bg-teal-600 text-white rounded-md hover:bg-teal-700"
              >
                Load Sample Lab Trials
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="px-3 py-2.5 text-left font-semibold whitespace-nowrap">Trial</th>
                {experiment.observationColumns.map((col) => (
                  <th
                    key={col.key}
                    className={`px-3 py-2.5 text-right font-semibold whitespace-nowrap ${
                      col.kind === 'calculated' ? 'bg-teal-50/60 text-teal-900' : ''
                    }`}
                  >
                    <div>{col.label}</div>
                    <div className="text-[10px] font-normal text-slate-500">
                      {col.unit ? `${col.unit} · ` : ''}
                      {col.kind === 'measured' ? 'Measured' : 'Calculated'}
                    </div>
                  </th>
                ))}
                {!readOnly && <th className="px-3 py-2.5 text-center font-semibold">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
              {rows.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-3 py-2 text-left whitespace-nowrap">
                    <span className="font-semibold text-slate-900">#{row.trialNo}</span>
                    {row.isSample && (
                      <span className="block font-sans text-[10px] text-amber-700">Sample data</span>
                    )}
                  </td>

                  {experiment.observationColumns.map((col) => {
                    const rawVal = row.values[col.key];
                    const isEditable = !readOnly && col.kind === 'measured' && col.editable;

                    if (isEditable) {
                      return (
                        <td key={col.key} className="px-2 py-1.5 text-right">
                          <input
                            type="number"
                            step="any"
                            min={col.min}
                            max={col.max}
                            value={rawVal ?? ''}
                            onChange={(e) => {
                              const parsed = parseFloat(e.target.value);
                              if (!Number.isNaN(parsed)) {
                                const clamped =
                                  col.min !== undefined && parsed < col.min
                                    ? col.min
                                    : col.max !== undefined && parsed > col.max
                                    ? col.max
                                    : parsed;
                                onUpdateCell(row.id, col.key, clamped);
                              }
                            }}
                            className="w-20 px-2 py-1 text-right text-xs font-mono bg-white border border-slate-300 rounded focus:outline-none focus:border-teal-600"
                          />
                        </td>
                      );
                    }

                    const formatted =
                      typeof rawVal === 'number' && typeof col.decimals === 'number'
                        ? rawVal.toFixed(col.decimals)
                        : String(rawVal ?? '—');

                    return (
                      <td
                        key={col.key}
                        className={`px-3 py-2 text-right whitespace-nowrap ${
                          col.kind === 'calculated'
                            ? 'bg-teal-50/30 font-semibold text-slate-900'
                            : 'text-slate-700 font-sans'
                        }`}
                      >
                        {formatted}
                      </td>
                    );
                  })}

                  {!readOnly && (
                    <td className="px-3 py-2 text-center">
                      <button
                        type="button"
                        onClick={() => onDeleteRow(row.id)}
                        title="Delete trial"
                        className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
