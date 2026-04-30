import { MetricasEquipamento } from '../types';
import { Activity, Clock, Gauge, TrendingUp, Zap, AlertTriangle } from 'lucide-react';

interface MetricasCardProps {
  metricas: MetricasEquipamento;
}

export default function MetricasCard({ metricas }: MetricasCardProps) {
  const getColorClass = (valor: number, threshold: number = 70): string => {
    if (valor >= threshold) return 'text-emerald-400';
    if (valor >= threshold - 20) return 'text-amber-400';
    return 'text-red-400';
  };

  const getColorBg = (valor: number, threshold: number = 70): string => {
    if (valor >= threshold) return 'bg-emerald-500/15 border-emerald-500/30';
    if (valor >= threshold - 20) return 'bg-amber-500/15 border-amber-500/30';
    return 'bg-red-500/15 border-red-500/30';
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {/* MTBF */}
      <div className={`glass rounded-xl p-4 border ${getColorBg(metricas.mtbf / 10)}`}>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs/tight text-slate-400 font-bold uppercase tracking-wider">MTBF</p>
          <Clock className="w-4 h-4 text-slate-400" />
        </div>
        <p className={`text-2xl font-black ${getColorClass(metricas.mtbf / 10)}`}>
          {metricas.mtbf.toFixed(1)}h
        </p>
        <p className="text-xs text-slate-500 mt-1">Entre falhas</p>
      </div>

      {/* MTTR */}
      <div className={`glass rounded-xl p-4 border ${getColorBg(100 - metricas.mttr / 10)}`}>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs/tight text-slate-400 font-bold uppercase tracking-wider">MTTR</p>
          <AlertTriangle className="w-4 h-4 text-slate-400" />
        </div>
        <p className={`text-2xl font-black ${getColorClass(100 - metricas.mttr / 10)}`}>
          {metricas.mttr.toFixed(1)}h
        </p>
        <p className="text-xs text-slate-500 mt-1">Tempo reparo</p>
      </div>

      {/* OEE */}
      <div className={`glass rounded-xl p-4 border ${getColorBg(metricas.oee)}`}>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs/tight text-slate-400 font-bold uppercase tracking-wider">OEE</p>
          <Gauge className="w-4 h-4 text-slate-400" />
        </div>
        <p className={`text-2xl font-black ${getColorClass(metricas.oee)}`}>
          {metricas.oee.toFixed(1)}%
        </p>
        <p className="text-xs text-slate-500 mt-1">Efetividade</p>
      </div>

      {/* Disponibilidade */}
      <div className={`glass rounded-xl p-4 border ${getColorBg(metricas.disponibilidade)}`}>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs/tight text-slate-400 font-bold uppercase tracking-wider">Disponibilidade</p>
          <Zap className="w-4 h-4 text-slate-400" />
        </div>
        <p className={`text-2xl font-black ${getColorClass(metricas.disponibilidade)}`}>
          {metricas.disponibilidade.toFixed(1)}%
        </p>
        <p className="text-xs text-slate-500 mt-1">Operacional</p>
      </div>

      {/* Health Score Médio */}
      <div className={`glass rounded-xl p-4 border ${getColorBg(metricas.healthScoreMedio)}`}>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs/tight text-slate-400 font-bold uppercase tracking-wider">Health Score</p>
          <Activity className="w-4 h-4 text-slate-400" />
        </div>
        <p className={`text-2xl font-black ${getColorClass(metricas.healthScoreMedio)}`}>
          {metricas.healthScoreMedio.toFixed(1)}%
        </p>
        <p className="text-xs text-slate-500 mt-1">Saúde média</p>
      </div>

      {/* Taxa de Utilização */}
      <div className="glass rounded-xl p-4 border border-cyan-500/30 bg-cyan-500/15">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs/tight text-slate-400 font-bold uppercase tracking-wider">Utilização</p>
          <TrendingUp className="w-4 h-4 text-cyan-400" />
        </div>
        <p className="text-2xl font-black text-cyan-400">
          {metricas.utilizacao.toFixed(1)}%
        </p>
        <p className="text-xs text-slate-500 mt-1">Últimos 30 dias</p>
      </div>

      {/* Custo Operacional */}
      <div className="glass rounded-xl p-4 border border-indigo-500/30 bg-indigo-500/15">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs/tight text-slate-400 font-bold uppercase tracking-wider">Custo/Hora</p>
          <Gauge className="w-4 h-4 text-indigo-400" />
        </div>
        <p className="text-2xl font-black text-indigo-400">
          R$ {metricas.custoOperacional.toFixed(0)}
        </p>
        <p className="text-xs text-slate-500 mt-1">Operacional</p>
      </div>

      {/* Próxima Manutenção */}
      <div className="glass rounded-xl p-4 border border-purple-500/30 bg-purple-500/15">
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs/tight text-slate-400 font-bold uppercase tracking-wider">Próx. Manut.</p>
          <Clock className="w-4 h-4 text-purple-400" />
        </div>
        <p className="text-lg font-black text-purple-400">
          {metricas.proximaManutenção
            ? new Date(metricas.proximaManutenção).toLocaleDateString('pt-BR')
            : '—'}
        </p>
        <p className="text-xs text-slate-500 mt-1">Planejado</p>
      </div>
    </div>
  );
}
