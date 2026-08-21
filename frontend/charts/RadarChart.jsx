'use client';

import { Radar } from 'react-chartjs-2';
import { registerCharts, baseOptions, PALETTE } from '../registry';

registerCharts();

/** charts/RadarChart.jsx - OCAT category profile (0..20 per axis). */
export default function RadarChart({ data, options = {} }) {
  const chartData = {
    labels: data.labels,
    datasets: (data.datasets || []).map((ds, i) => ({
      borderColor: ds.color || PALETTE.primary,
      backgroundColor: `${ds.color || PALETTE.primary}33`,
      pointBackgroundColor: ds.color || PALETTE.primary,
      borderWidth: 2,
      ...ds,
    })),
  };
  return (
    <Radar
      data={chartData}
      options={{
        ...baseOptions(),
        scales: {
          r: {
            beginAtZero: true,
            suggestedMax: 20,
            pointLabels: { font: { size: 10 } },
            ticks: { stepSize: 5, backdropColor: 'transparent', font: { size: 9 } },
          },
        },
        ...options,
      }}
    />
  );
}
