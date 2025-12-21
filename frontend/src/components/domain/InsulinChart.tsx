import React, { useMemo } from 'react';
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
import type { InsulinLog, InsulinType } from '../../types/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);


const INSULIN_TYPE_COLORS: Record<InsulinType, string> = {
  rapid_acting: 'hsl(217, 91%, 60%)', 
  short_acting: 'hsl(142, 76%, 36%)', 
  intermediate_acting: 'hsl(38, 92%, 50%)', 
  long_acting: 'hsl(0, 72%, 51%)', 
  ultra_long_acting: 'hsl(271, 81%, 56%)', 
  premixed: 'hsl(199, 89%, 48%)',
  other: 'hsl(0, 0%, 45%)',
};


const getInsulinTypeLabel = (insulinType: InsulinType, insulinTypeOther?: string | null): string => {
  if (insulinType === 'other' && insulinTypeOther) {
    return insulinTypeOther;
  }
  const insulinTypeLabels: Record<InsulinType, string> = {
    rapid_acting: 'Rápida',
    short_acting: 'Curta',
    intermediate_acting: 'Intermediária',
    long_acting: 'Longa',
    ultra_long_acting: 'Ultra Longa',
    premixed: 'Pré-misturada',
    other: 'Outro',
  };
  return insulinTypeLabels[insulinType] || insulinType;
};

interface InsulinChartProps {
  logs: InsulinLog[];
  title: string;
}

const InsulinChart: React.FC<InsulinChartProps> = ({ logs, title }) => {
  const sortedLogs = useMemo(
    () => [...logs].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()),
    [logs],
  );

  const options: ChartOptions<'line'> = useMemo(
    () => ({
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
          titleColor: 'hsl(var(--muted-foreground) / 0.8)',
          bodyColor: 'hsl(var(--popover-foreground))',
          borderColor: 'hsl(var(--border))',
          borderWidth: 1,
          padding: 10,
          displayColors: true,
          callbacks: {
            label: (context) => {
              const log = sortedLogs[context.dataIndex];
              if (!log) return '';
              const typeLabel = getInsulinTypeLabel(log.insulin_type, log.insulin_type_other);
              return `Dosagem: ${log.dosage} unidades | Tipo: ${typeLabel}`;
            },
          },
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
            maxRotation: 45,
            minRotation: 45,
          },
        },
        y: {
          beginAtZero: true,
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
            text: 'Dosagem (unidades)',
            color: '#000000',
          },
        },
      },
      interaction: {
        mode: 'index',
        intersect: false,
      },
    }),
    [sortedLogs],
  );


  const labels = sortedLogs.map((log) =>
    new Date(log.timestamp).toLocaleDateString('pt-PT', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
  );


  const data = useMemo(() => {
    const pointColors = sortedLogs.map((log) => INSULIN_TYPE_COLORS[log.insulin_type]);
    const pointBorders = sortedLogs.map(() => 'hsl(var(--background))');

    return {
      labels,
      datasets: [
        {
          label: 'Dosagem de Insulina',
          data: sortedLogs.map((log) => log.dosage),
          borderColor: 'hsl(var(--muted-foreground) / 0.4)',
          backgroundColor: '#000000',
          pointBackgroundColor: pointColors,
          pointBorderColor: pointBorders,
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7,
          tension: 0.3,
          fill: false,
        },
      ],
    };
  }, [sortedLogs, labels]);


  const insulinTypeLabels: Record<InsulinType, string> = {
    rapid_acting: 'Rápida',
    short_acting: 'Curta',
    intermediate_acting: 'Intermediária',
    long_acting: 'Longa',
    ultra_long_acting: 'Ultra Longa',
    premixed: 'Pré-misturada',
    other: 'Outro',
  };

  const uniqueTypes = useMemo(() => {
    const types = new Set<InsulinType>();
    sortedLogs.forEach((log) => types.add(log.insulin_type));
    return Array.from(types);
  }, [sortedLogs]);

  if (sortedLogs.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg font-medium">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full flex items-center justify-center text-muted-foreground">
            <p>Sem dados suficientes para exibir o gráfico</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-6">
          <div className="flex-1">
            <div className="h-[300px] w-full">
              <Line options={options} data={data} />
            </div>
          </div>
          <div className="flex flex-col gap-2 pt-2 min-w-[150px]">
            <h4 className="text-sm font-semibold mb-1">Legenda</h4>
            {uniqueTypes.map((type) => (
              <div key={type} className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded-full border-2 border-background"
                  style={{ backgroundColor: INSULIN_TYPE_COLORS[type] }}
                />
                <span className="text-xs text-muted-foreground">
                  {insulinTypeLabels[type]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default InsulinChart;

