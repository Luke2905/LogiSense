import { useMemo } from 'react';
import { Bar } from '@visx/shape';
import { scaleLinear, scaleBand } from '@visx/scale';
import { Top5Criticos } from '../../types';

interface Top5CriticosChartProps {
  data: Top5Criticos[];
  width?: number;
  height?: number;
}

const margin = { top: 20, right: 30, bottom: 50, left: 60 };

export default function Top5CriticosChart({
  data,
  width = 600,
  height = 300,
}: Top5CriticosChartProps) {
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  const xScale = useMemo(
    () =>
      scaleBand({
        domain: data.map((d) => d.numero_serie),
        range: [0, innerWidth],
        padding: 0.2,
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

  const getBarColor = (score: number): string => {
    if (score >= 70) return '#10b981'; // Verde
    if (score >= 50) return '#f59e0b'; // Amarelo
    return '#ef4444'; // Vermelho
  };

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
            x1={margin.left}
            x2={width - margin.right}
            y1={margin.top + yScale(tick)}
            y2={margin.top + yScale(tick)}
            stroke="#334155"
            strokeDasharray="4"
            opacity={0.3}
          />
        ))}

        {/* Barras */}
        {data.map((d, i) => {
          const xValue = xScale(d.numero_serie);
          if (xValue === undefined) return null;

          const barHeight = innerHeight - yScale(d.healthScore);
          const barColor = getBarColor(d.healthScore);

          return (
            <g key={`bar-${i}`}>
              {/* Barra principal */}
              <rect
                x={margin.left + xValue}
                y={margin.top + yScale(d.healthScore)}
                width={xScale.bandwidth()}
                height={barHeight}
                fill={barColor}
                rx={4}
                opacity={0.85}
                style={{ transition: 'all 200ms' }}
              />

              {/* Score no topo da barra */}
              <text
                x={margin.left + xValue + xScale.bandwidth() / 2}
                y={margin.top + yScale(d.healthScore) - 8}
                textAnchor="middle"
                fontSize={12}
                fontWeight="bold"
                fill={barColor}
              >
                {d.healthScore.toFixed(1)}%
              </text>

              {/* Label com dias sem checklist */}
              <title>
                {d.numero_serie}: Score {d.healthScore.toFixed(1)}% | Sem checklist há{' '}
                {d.diasSemChecklist} dias | Status: {d.status}
              </title>
            </g>
          );
        })}

        {/* Eixo X */}
        <g transform={`translate(0,${margin.top + innerHeight})`}>
          <line x1={margin.left} x2={width - margin.right} y1={0} y2={0} stroke="#475569" strokeWidth={1} />
          {data.map((d, i) => {
            const xValue = xScale(d.numero_serie);
            if (xValue === undefined) return null;

            return (
              <g
                key={`tick-x-${i}`}
                transform={`translate(${margin.left + xValue + xScale.bandwidth() / 2},0)`}
              >
                <line y1={0} y2={5} stroke="#475569" />
                <text
                  y={20}
                  textAnchor="middle"
                  fontSize={11}
                  fill="#94a3b8"
                  fontWeight="500"
                >
                  {d.numero_serie}
                </text>
              </g>
            );
          })}
        </g>

        {/* Eixo Y */}
        <g>
          <line
            x1={margin.left}
            x2={margin.left}
            y1={margin.top}
            y2={margin.top + innerHeight}
            stroke="#475569"
            strokeWidth={1}
          />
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
          Equipamento
        </text>

        <text
          transform="rotate(-90)"
          y={15}
          x={-(margin.top + innerHeight / 2)}
          textAnchor="middle"
          fontSize={12}
          fill="#94a3b8"
        >
          Health Score (%)
        </text>
      </svg>

      {/* Informações adicionais */}
      <div className="mt-4 grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
        {data.map((d, i) => (
          <div
            key={`info-${i}`}
            className="px-2 py-1 bg-slate-800/50 rounded border border-slate-700/50"
          >
            <p className="font-bold text-slate-300">{d.numero_serie}</p>
            <p className="text-slate-400">Score: {d.healthScore.toFixed(1)}%</p>
            <p className="text-slate-500">{d.status}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
