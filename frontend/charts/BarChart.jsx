'use client';

import { Bar } from 'react-chartjs-2';
import { registerCharts, baseOptions, CATEGORY_COLORS } from '../registry';

registerCharts();

/**
 * charts/BarChart.jsx - grouped / single-series bar chart.
 * data: { labels: string[], datasets: [{ label, data }] }
 */
export default function BarChart({ data, options = {}, horizontal = false }) {
  const merged = {
    ...baseOptions(),
    indexAxis: horizontal ? 'y' : 'x',
    ...options,
  };
  const chartData = {
    labels: data.labels,
    datasets: (data.datasets || []).map((ds, i) => ({
      backgroundColor: ds.color || CATEGORY_COLORS[i % CATEGORY_COLORS.length],
      borderRadius: 4,
      maxBarThickness: 36,
      ...ds,
    })),
  };
  return <Bar data={chartData} options={merged} />;
}
