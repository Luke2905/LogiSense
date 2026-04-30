import { useMemo } from 'react';
import { scaleLinear } from '@visx/scale';
import { HeatmapData } from '../../types';

interface HeatmapChartProps {
  data: HeatmapData[];
  width?: number;
  height?: number;
}

const margin = { top: 20, right: 30, bottom: 50, left: 60 };

export default function HeatmapChart({ data, width = 600, height = 300 }: HeatmapChartProps) {
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const xScale = useMemo(() => {
    const maxHorimetro = Math.max(...data.map((d) => d.horimetro), 1000);

    return scaleLinear({
      domain: [0, maxHorimetro],
      range: [0, innerWidth],
    });
  }, [data, innerWidth]);

  const yScale = useMemo(
    () =>
      scaleLinear({
        domain: [0, 100],
        range: [innerHeight, 0],
      }),
    [innerHeight]
  );

  const colorScale = useMemo(
    () =>
      scaleLinear<string>({
        domain: [0, 50, 100],
        range: ['#ef4444', '#eab308', '#10b981'],
      } as any),
    []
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
            key={`grid-y-${tick}`}
            x1={margin.left}
            x2={width - margin.right}
            y1={margin.top + yScale(tick)}
            y2={margin.top + yScale(tick)}
            stroke="#334155"
            strokeDasharray="4"
            opacity={0.3}
          />
        ))}

        {xScale.ticks(5).map((tick: number) => (
          <line
            key={`grid-x-${tick}`}
            x1={margin.left + xScale(tick)}
            x2={margin.left + xScale(tick)}
            y1={margin.top}
            y2={height - margin.bottom}
            stroke="#334155"
            strokeDasharray="4"
            opacity={0.3}
          />
        ))}

        {/* Pontos do heatmap */}
        {data.map((d, i) => {
          const cx = margin.left + xScale(d.horimetro);
          const cy = margin.top + yScale(d.saude);
          const color = colorScale(d.saude);

          return (
            <g key={`point-${i}`}>
              <circle cx={cx} cy={cy} r={5} fill={color} opacity={0.7} />
              <circle cx={cx} cy={cy} r={5} fill="none" stroke={color} strokeWidth={1} opacity={0.3} />

              {/* Tooltip on hover */}
              <title>
                {d.equipamento}: Horímetro {d.horimetro}h | Saúde {d.saude.toFixed(1)}%
              </title>
            </g>
          );
        })}

        {/* Eixo X */}
        <g transform={`translate(0,${height - margin.bottom})`}>
          <line x1={margin.left} x2={width - margin.right} y1={0} y2={0} stroke="#475569" strokeWidth={1} />
          {xScale.ticks(5).map((tick: number) => (
            <g key={`tick-x-${tick}`} transform={`translate(${margin.left + xScale(tick)},0)`}>
              <line y1={0} y2={5} stroke="#475569" />
              <text y={20} textAnchor="middle" fontSize={12} fill="#94a3b8">
                {tick}h
              </text>
            </g>
          ))}
        </g>

        {/* Eixo Y */}
        <g>
          <line x1={margin.left} x2={margin.left} y1={margin.top} y2={height - margin.bottom} stroke="#475569" strokeWidth={1} />
          {yScale.ticks(5).map((tick: number) => (
            <g key={`tick-y-${tick}`} transform={`translate(${margin.left},${margin.top + yScale(tick)})`}>
              <line x1={-5} x2={0} stroke="#475569" />
              <text x={-10} textAnchor="end" dy="0.25em" fontSize={12} fill="#94a3b8">
                {tick}%
              </text>
            </g>
          ))}
        </g>

        {/* Labels dos eixos */}
        <text
          x={width / 2}
          y={height - 10}
          textAnchor="middle"
          fontSize={12}
          fill="#94a3b8"
        >
          Horímetro (horas)
        </text>

        <text
          transform="rotate(-90)"
          y={15}
          x={-(height / 2 - margin.top)}
          textAnchor="middle"
          fontSize={12}
          fill="#94a3b8"
        >
          Saúde do Equipamento (%)
        </text>
      </svg>

      {/* Legenda de cores */}
      <div className="flex justify-center gap-4 mt-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-red-500 rounded" />
          <span className="text-slate-400">Crítico</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-yellow-500 rounded" />
          <span className="text-slate-400">Alerta</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-emerald-500 rounded" />
          <span className="text-slate-400">Saudável</span>
        </div>
      </div>
    </div>
  );
}
