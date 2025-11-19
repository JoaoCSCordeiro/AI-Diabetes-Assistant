import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import type { BloodSugarLog } from '../../types/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface PatternChartProps {
  logs: BloodSugarLog[];
  title: string;
}

const PatternChart: React.FC<PatternChartProps> = ({ logs, title }) => {
  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: title,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        title: {
          display: true,
          text: 'mg/dL',
        },
      },
    },
  };

  const data = {
    labels: logs.map(log => new Date(log.timestamp).toLocaleDateString()),
    datasets: [
      {
        label: 'Blood Sugar',
        data: logs.map(log => log.value),
        borderColor: 'rgb(54, 162, 235)',
        backgroundColor: 'rgba(54, 162, 235, 0.5)',
      },
    ],
  };

  return <Line options={options} data={data} />;
};

export default PatternChart;
