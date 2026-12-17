import { ExperimentSpec, ObservationRow } from '../types/lab';

export function exportObservationsToCSV(experiment: ExperimentSpec, rows: ObservationRow[]): void {
  if (rows.length === 0) return;

  const headers = [
    'Trial No',
    'Timestamp',
    'Source',
    ...experiment.observationColumns.map((col) =>
      col.unit ? `${col.label} (${col.unit})` : col.label
    ),
  ];

  const escapeCsv = (val: unknown): string => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvRows = [
    headers.map(escapeCsv).join(','),
    ...rows.map((row) => {
      const cells = [
        row.trialNo,
        row.timestamp,
        row.isSample ? 'Sample Lab Trial' : 'Simulated / Recorded',
        ...experiment.observationColumns.map((col) => {
          const val = row.values[col.key];
          if (typeof val === 'number' && typeof col.decimals === 'number') {
            return val.toFixed(col.decimals);
          }
          return val ?? '';
        }),
      ];
      return cells.map(escapeCsv).join(',');
    }),
  ];

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${experiment.code}_${experiment.id}_observations.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
