'use client';

import { Pie } from 'react-chartjs-2';
import { registerCharts, baseOptions, PALETTE } from '../registry';

registerCharts();

/** charts/PieChart.jsx */
export default function PieChart({ data, options = {} }) {
  const chartData = {
    labels: data.labels,
    datasets: [
      {
        data: data.values,
        backgroundColor: data.colors || [PALETTE.blue, PALETTE.pink, PALETTE.amber, PALETTE.teal, PALETTE.purple],
        borderWidth: 1,
      },
    ],
  };
  return <Pie data={chartData} options={{ ...baseOptions(), ...options }} />;
}
