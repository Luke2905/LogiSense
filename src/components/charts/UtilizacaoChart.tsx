import { useMemo } from 'react';
import { Bar } from '@visx/shape';
import { scaleLinear, scaleBand } from '@visx/scale';
import { UtilizacaoDisponibilidade } from '../../types';

interface UtilizacaoChartProps {
  data: UtilizacaoDisponibilidade[];
  width?: number;
  height?: number;
}

const margin = { top: 20, right: 30, bottom: 50, left: 60 };

export default function UtilizacaoChart({ data, width = 600, height = 300 }: UtilizacaoChartProps) {
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const xScale = useMemo(
    () =>
      scaleBand({
        domain: data.map((d) => d.nome),
        range: [0, innerWidth],
        padding: 0.4,
      }),
    [data, innerWidth]
  );

  const yScale = useMemo(
    () =>
      scaleLinear({
        domain: [0, 100],
        range: [innerHeight, 0],
      }),
    [innerHeight]
  );

  if (data.length === 0) {
    return (
      <div className="w-full h-full bg-slate-800/30 rounded-xl flex items-center justify-center text-slate-400">
        Sem dados disponíveis
      </div>
    );
  }

  const bandWidth = xScale.bandwidth();
  const barWidth = bandWidth / 2.5;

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
          {/* Barras */}
          {data.map((d, i) => {
            const xValue = xScale(d.nome);
            if (xValue === undefined) return null;

            return (
              <g key={`bar-group-${i}`}>
                {/* Utilização */}
                <rect
                  x={xValue + 5}
                  y={yScale(d.utilizacao)}
                  width={barWidth}
                  height={innerHeight - yScale(d.utilizacao)}
                  fill="#f59e0b"
                  rx={4}
                  opacity={0.8}
                  style={{ transition: 'all 200ms' }}
                />

                {/* Disponibilidade */}
                <rect
                  x={xValue + barWidth + 10}
                  y={yScale(d.disponibilidade)}
                  width={barWidth}
                  height={innerHeight - yScale(d.disponibilidade)}
                  fill="#10b981"
                  rx={4}
                  opacity={0.8}
                  style={{ transition: 'all 200ms' }}
                />
              </g>
            );
          })}

          {/* Eixo X */}
          <g transform={`translate(0,${innerHeight})`}>
            <line x1={0} x2={innerWidth} y1={0} y2={0} stroke="#475569" />
            {data.map((d, i) => {
              const xValue = xScale(d.nome);
              if (xValue === undefined) return null;

              return (
                <g key={`tick-${i}`} transform={`translate(${xValue + bandWidth / 2},0)`}>
                  <line y1={0} y2={5} stroke="#475569" />
                  <text
                    y={20}
                    textAnchor="middle"
                    fontSize={12}
                    fill="#94a3b8"
                    style={{
                      pointerEvents: 'none',
                      whiteSpace: 'nowrap',
                      textOverflow: 'ellipsis',
                      overflow: 'hidden',
                      maxWidth: '80px',
                    }}
                  >
                    {d.nome.slice(0, 10)}
                  </text>
                </g>
              );
            })}
          </g>

          {/* Eixo Y */}
          <g>
            <line x1={0} x2={0} y1={0} y2={innerHeight} stroke="#475569" />
            {yScale.ticks(5).map((tick: number) => (
              <g key={`tick-y-${tick}`} transform={`translate(0,${yScale(tick)})`}>
                <line x1={-5} x2={0} stroke="#475569" />
                <text x={-10} textAnchor="end" dy="0.25em" fontSize={12} fill="#94a3b8">
                  {tick}%
                </text>
              </g>
            ))}
          </g>

          {/* Label Y */}
          <text
            transform="rotate(-90)"
            y={-margin.left + 15}
            x={-innerHeight / 2}
            textAnchor="middle"
            fontSize={12}
            fill="#94a3b8"
          >
            Taxa (%)
          </text>
        </g>
      </svg>

      {/* Legenda */}
      <div className="flex justify-center gap-6 mt-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-amber-500 rounded" />
          <span className="text-slate-400">Utilização</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-emerald-500 rounded" />
          <span className="text-slate-400">Disponibilidade</span>
        </div>
      </div>
    </div>
  );
}
