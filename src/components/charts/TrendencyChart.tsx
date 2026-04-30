import { useMemo } from 'react';
import { LinePath } from '@visx/shape';
import { AxisBottom, AxisLeft } from '@visx/axis';
import { scaleLinear, scaleTime } from '@visx/scale';
import { extent, max } from 'd3-array';
import { parseISO } from 'date-fns';
import { TrendencyData } from '../../types';

interface TrendencyChartProps {
  data: TrendencyData[];
  width?: number;
  height?: number;
}

const margin = { top: 20, right: 30, bottom: 30, left: 60 };

export default function TrendencyChart({ data, width = 600, height = 300 }: TrendencyChartProps) {
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const xScale = useMemo(() => {
    const dates = data.map((d) => parseISO(d.data));
    const [minDate, maxDate] = extent(dates) as [Date, Date];

    return scaleTime({
      domain: [minDate || new Date(), maxDate || new Date()],
      range: [0, innerWidth],
      nice: true,
    });
  }, [data, innerWidth]);

  const yScale = useMemo(() => {
    const maxScore = max(data, (d: TrendencyData) => d.healthScore) || 100;

    return scaleLinear({
      domain: [0, maxScore * 1.1],
      range: [innerHeight, 0],
      nice: true,
    });
  }, [data, innerHeight]);

  const points = useMemo(
    () =>
      data.map((d) => ({
        x: xScale(parseISO(d.data)),
        y: yScale(d.healthScore),
        score: d.healthScore,
      })),
    [data, xScale, yScale]
  );

  if (data.length === 0) {
    return (
      <div className="w-full h-full bg-slate-800/30 rounded-xl flex items-center justify-center text-slate-400">
        Sem dados disponíveis
      </div>
    );
  }

  return (
    <div className="w-full h-full">
      <svg width={width} height={height} className="overflow-visible">
        {/* Grid lines */}
        {yScale.ticks(5).map((tick: number) => (
          <line
            key={`grid-${tick}`}
            x1={0}
            x2={innerWidth}
            y1={yScale(tick)}
            y2={yScale(tick)}
            stroke="#334155"
            strokeDasharray="4"
            opacity={0.3}
          />
        ))}

        {/* Main group */}
        <g transform={`translate(${margin.left},${margin.top})`}>
          {/* Linha do gráfico */}
          <LinePath
            data={points}
            x={(d: any) => d.x}
            y={(d: any) => d.y}
            stroke="#06b6d4"
            strokeWidth={2}
            fill="none"
          />

          {/* Pontos */}
          {points.map((point, i) => (
            <circle
              key={`point-${i}`}
              cx={point.x}
              cy={point.y}
              r={3}
              fill="#06b6d4"
              stroke="#fff"
              strokeWidth={1}
            />
          ))}

          {/* Eixo X */}
          <AxisBottom
            top={innerHeight}
            scale={xScale}
            tickLabelProps={() => ({
              fill: '#94a3b8',
              fontSize: 12,
              dy: '0.25em',
            })}
            stroke="#475569"
            tickStroke="#475569"
            numTicks={5}
          />

          {/* Eixo Y */}
          <AxisLeft
            scale={yScale}
            tickLabelProps={() => ({
              fill: '#94a3b8',
              fontSize: 12,
              dx: '-0.25em',
              textAnchor: 'end',
            })}
            stroke="#475569"
            tickStroke="#475569"
            label="Health Score (%)"
            labelProps={{ fill: '#94a3b8', fontSize: 12 }}
          />
        </g>
      </svg>
    </div>
  );
}
