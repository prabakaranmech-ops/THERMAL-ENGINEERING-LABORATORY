import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ExperimentSpec, ObservationRow } from '../../types/lab';

interface GraphPanelProps {
  experiment: ExperimentSpec;
  rows: ObservationRow[];
  compact?: boolean;
}

export const GraphPanel: React.FC<GraphPanelProps> = ({ experiment, rows, compact = false }) => {
  if (rows.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
        <p className="text-sm font-medium text-slate-700">No experimental data available to plot.</p>
        <p className="text-xs text-slate-500 mt-1">
          Graphs are generated directly from your Observation Table trials. Record 2 or more trials (or load sample
          trials) to render characteristic curves.
        </p>
      </div>
    );
  }

  const hasSample = rows.some((r) => r.isSample);
  const chartData = rows.map((row) => ({
    trialNo: `T${row.trialNo}`,
    ...row.values,
  }));

  return (
    <div className="space-y-5">
      {hasSample && (
        <div className="px-4 py-2 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900">
          Note: Dataset includes sample laboratory trials labeled in the Observation Table. Add your own simulation trials
          to overlay or replace sample curves.
        </div>
      )}

      <div className={`grid grid-cols-1 ${compact ? 'lg:grid-cols-2' : 'xl:grid-cols-2'} gap-6`}>
        {experiment.graphs.map((graph) => (
          <div key={graph.id} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col gap-3 print-avoid-break">
            <div>
              <h4 className="text-sm font-semibold text-slate-900">{graph.title}</h4>
              <p className="text-xs text-slate-500">{graph.subtitle}</p>
            </div>

            <div className="w-full h-[290px]">
              <ResponsiveContainer width="100%" height="100%">
                {graph.type === 'bar' ? (
                  <BarChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 22 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey={graph.xKey}
                      tick={{ fontSize: 11, fill: '#475569' }}
                      label={{
                        value: graph.xUnit ? `${graph.xLabel} (${graph.xUnit})` : graph.xLabel,
                        position: 'insideBottom',
                        offset: -12,
                        fontSize: 11,
                        fill: '#334155',
                      }}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#475569' }}
                      label={{
                        value: graph.yUnit ? `${graph.yLabel} (${graph.yUnit})` : graph.yLabel,
                        angle: -90,
                        position: 'insideLeft',
                        fontSize: 11,
                        fill: '#334155',
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#cbd5e1',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    {graph.series.map((s) => (
                      <Bar key={s.dataKey} dataKey={s.dataKey} name={s.name} fill={s.color} radius={[3, 3, 0, 0]} />
                    ))}
                  </BarChart>
                ) : (
                  <LineChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 22 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis
                      dataKey={graph.xKey}
                      tick={{ fontSize: 11, fill: '#475569' }}
                      label={{
                        value: graph.xUnit ? `${graph.xLabel} (${graph.xUnit})` : graph.xLabel,
                        position: 'insideBottom',
                        offset: -12,
                        fontSize: 11,
                        fill: '#334155',
                      }}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#475569' }}
                      label={{
                        value: graph.yUnit ? `${graph.yLabel} (${graph.yUnit})` : graph.yLabel,
                        angle: -90,
                        position: 'insideLeft',
                        fontSize: 11,
                        fill: '#334155',
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#ffffff',
                        borderColor: '#cbd5e1',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    {graph.series.map((s) => (
                      <Line
                        key={s.dataKey}
                        type="monotone"
                        dataKey={s.dataKey}
                        name={s.name}
                        stroke={s.color}
                        strokeWidth={2.4}
                        strokeDasharray={s.dashed ? '5 4' : undefined}
                        dot={{ r: 4, fill: s.color }}
                        activeDot={{ r: 6 }}
                      />
                    ))}
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
