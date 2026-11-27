import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Tooltip, Legend, Title, Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Title, Filler);

ChartJS.defaults.font.family = "Heros, 'Helvetica Neue', Arial, sans-serif";
ChartJS.defaults.color = '#5a554c';

const INK = '#171614';
const ACCENT = '#c8442c';

const baseOptions = (title) => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    title: { display: true, text: title, align: 'start', color: INK, font: { size: 14, weight: 'normal' } },
    legend: { position: 'bottom', align: 'start' },
  },
  scales: {
    x: { grid: { display: false } },
    y: { beginAtZero: true, grid: { color: '#e4ddcf' } },
  },
});

export function LineChart({ title, labels, series }) {
  const data = {
    labels,
    datasets: series.map((s, i) => ({
      label: s.label,
      data: s.data,
      borderColor: i === 0 ? INK : ACCENT,
      backgroundColor: i === 0 ? 'rgba(23,22,20,0.06)' : ACCENT,
      borderDash: i === 0 ? [] : [5, 4],
      fill: i === 0,
      tension: 0.35,
      pointRadius: 3,
      yAxisID: s.axis || 'y',
    })),
  };
  const options = baseOptions(title);
  if (series.some((s) => s.axis === 'y1')) {
    options.scales.y1 = { position: 'right', min: 0, max: 1, grid: { drawOnChartArea: false } };
  }
  return <div className="chart"><Line data={data} options={options} /></div>;
}

export function BarChart({ title, labels, values, label = 'Count', horizontal = false }) {
  const data = {
    labels,
    datasets: [{ label, data: values, backgroundColor: labels.map((_, i) => (i % 2 ? ACCENT : INK)), maxBarThickness: 46 }],
  };
  const options = baseOptions(title);
  options.indexAxis = horizontal ? 'y' : 'x';
  return <div className="chart"><Bar data={data} options={options} /></div>;
}
