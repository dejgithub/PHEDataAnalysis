'use client';

import { Doughnut } from 'react-chartjs-2';
import { registerCharts, baseOptions, PALETTE } from '../registry';

registerCharts();

/** charts/DoughnutChart.jsx */
export default function DoughnutChart({ data, options = {} }) {
  const chartData = {
    labels: data.labels,
    datasets: [
      {
        data: data.values,
        backgroundColor: data.colors || [PALETTE.primary, PALETTE.blue, PALETTE.amber, PALETTE.red, PALETTE.purple],
        borderWidth: 1,
        cutout: '62%',
      },
    ],
  };
  return <Doughnut data={chartData} options={{ ...baseOptions(), ...options }} />;
}
