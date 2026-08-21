'use client';

import { Line } from 'react-chartjs-2';
import { registerCharts, baseOptions, PALETTE } from '../registry';

registerCharts();

/** charts/LineChart.jsx - time trend. */
export default function LineChart({ data, options = {} }) {
  const chartData = {
    labels: data.labels,
    datasets: (data.datasets || []).map((ds, i) => ({
      tension: 0.35,
      borderColor: ds.color || PALETTE.primary,
      backgroundColor: `${ds.color || PALETTE.primary}22`,
      fill: true,
      pointRadius: 3,
      borderWidth: 2,
      ...ds,
    })),
  };
  return <Line data={chartData} options={{ ...baseOptions(), ...options }} />;
}
