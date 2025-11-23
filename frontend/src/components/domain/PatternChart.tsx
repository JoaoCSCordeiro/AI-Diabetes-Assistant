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
  ChartOptions,
} from 'chart.js';
import type { BloodSugarLog } from '../../types/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface PatternChartProps {
  logs: BloodSugarLog[];
  title: string;
}

const PatternChart: React.FC<PatternChartProps> = ({ logs, title }) => {

  const options: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          font: {
            family: 'Inter, sans-serif',
            size: 12,
          },
          color: 'hsl(var(--foreground))',
        },
      },
      title: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'hsl(var(--popover))',
        titleColor: 'hsl(var(--popover-foreground))',
        bodyColor: 'hsl(var(--popover-foreground))',
        borderColor: 'hsl(var(--border))',
        borderWidth: 1,
        padding: 10,
        displayColors: true,
      },
    },
    scales: {
      x: {
        grid: {
          color: 'hsl(var(--border))',
          display: false,
        },
        ticks: {
          color: 'hsl(var(--muted-foreground))',
          font: {
            family: 'Inter, sans-serif',
          },
        },
      },
      y: {
        beginAtZero: false,
        grid: {
          color: 'hsl(var(--border))',
        },
        ticks: {
          color: 'hsl(var(--muted-foreground))',
          font: {
            family: 'Inter, sans-serif',
          },
        },
        title: {
          display: true,
          text: 'mg/dL',
          color: 'hsl(var(--muted-foreground))',
        },
      },
    },
    interaction: {
      mode: 'index',
      intersect: false,
    },
  };

  const data = {
    labels: logs.map((log) =>
      new Date(log.timestamp).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    ),
    datasets: [
      {
        label: 'Glicemia',
        data: logs.map((log) => log.value),
        borderColor: 'hsl(var(--primary))', // Use theme primary color
        backgroundColor: 'hsl(var(--primary) / 0.1)',
        pointBackgroundColor: 'hsl(var(--primary))',
        pointBorderColor: 'hsl(var(--background))',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.3, // Smooth curve
        fill: true,
      },
    ],
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <Line options={options} data={data} />
        </div>
      </CardContent>
    </Card>
  );
};

export default PatternChart;
