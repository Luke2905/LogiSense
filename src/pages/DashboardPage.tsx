import { useEffect, useState } from 'react';
import {
  Truck, AlertTriangle, Wrench, Gauge, Activity,
  ShieldCheck, Clock, TrendingUp
} from 'lucide-react';
import api from '../services/api';
import { DashboardResumo, TrendencyData, UtilizacaoDisponibilidade, HeatmapData, Top5Criticos } from '../types';
import SkeletonCard from '../components/ui/SkeletonCard';
import HealthScoreBar from '../components/ui/HealthScoreBar';
import StatusBadge from '../components/ui/StatusBadge';
import TrendencyChart from '../components/charts/TrendencyChart';
import UtilizacaoChart from '../components/charts/UtilizacaoChart';
import HeatmapChart from '../components/charts/HeatmapChart';
import Top5CriticosChart from '../components/charts/Top5CriticosChart';
import { getTrendencyHealthScore, getUtilizacaoDisponibilidade, getHeatmapData, getTop5Criticos } from '../services/metricsService';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardResumo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estados para os gráficos
  const [trendency, setTrendency] = useState<TrendencyData[]>([]);
  const [utilizacao, setUtilizacao] = useState<UtilizacaoDisponibilidade[]>([]);
  const [heatmap, setHeatmap] = useState<HeatmapData[]>([]);
  const [top5, setTop5] = useState<Top5Criticos[]>([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      setLoading(true);
      const [dashRes, trend, util, heat, top] = await Promise.all([
        api.get('/dashboard'),
        getTrendencyHealthScore(null as any),
        getUtilizacaoDisponibilidade(),
        getHeatmapData(),
        getTop5Criticos(),
      ]);

      setData(dashRes.data);
      setTrendency(trend);
      setUtilizacao(util);
      setHeatmap(heat);
      setTop5(top);
    } catch (err: any) {
      setError(err.response?.data?.erro || 'Falha ao carregar o painel.');
    } finally {
      setLoading(false);
    }
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <AlertTriangle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Erro ao carregar</h2>
        <p className="text-slate-400 mb-4">{error}</p>
        <button onClick={loadDashboard} className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition">
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-white flex items-center gap-3">
          <LayoutDashboardIcon />
          Dashboard
        </h1>
        <p className="text-slate-400 mt-1">Visão geral da frota e indicadores em tempo real</p>
      </div>

      {/* KPI Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : data && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <KpiCard
              label="Frota Total"
              value={data.frota.total}
              sub="Equipamentos cadastrados"
              icon={Truck}
              color="indigo"
            />
            <KpiCard
              label="Disponíveis"
              value={data.frota.disponiveis}
              sub="Prontos para operação"
              icon={ShieldCheck}
              color="emerald"
            />
            <KpiCard
              label="Bloqueadas"
              value={data.frota.bloqueadas}
              sub="Score crítico"
              icon={AlertTriangle}
              color="red"
            />
            <KpiCard
              label="OS Abertas"
              value={data.ordensServico.abertas}
              sub="Manutenções pendentes"
              icon={Wrench}
              color="amber"
            />
          </div>

          {/* Health Score Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="glass rounded-2xl p-6 lg:col-span-1">
              <div className="flex items-center gap-2 mb-6">
                <Gauge className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-white">Health Score (30 dias)</h3>
              </div>
              <div className="flex flex-col items-center">
                <div className="relative w-32 h-32 mb-4">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="50" fill="none" stroke="rgb(51,65,85)" strokeWidth="10" />
                    <circle
                      cx="60" cy="60" r="50" fill="none"
                      stroke={
                        (data.healthScore.medio ?? 0) >= 80 ? '#10b981'
                          : (data.healthScore.medio ?? 0) >= 50 ? '#f59e0b' : '#ef4444'
                      }
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${((data.healthScore.medio ?? 0) / 100) * 314} 314`}
                      className="transition-all duration-1000"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-black text-white">
                      {data.healthScore.medio !== null ? Math.round(data.healthScore.medio) : '—'}
                    </span>
                    <span className="text-xs text-slate-500 font-bold">MÉDIO</span>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4 w-full text-center">
                  <div>
                    <p className="text-xs text-slate-500 font-bold">MÍN</p>
                    <p className="text-lg font-black text-red-400">{data.healthScore.minimo ?? '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-bold">MÁX</p>
                    <p className="text-lg font-black text-emerald-400">{data.healthScore.maximo ?? '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-bold">CHECKLIST</p>
                    <p className="text-lg font-black text-white">{data.healthScore.totalChecklists30dias}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Equipamentos Críticos */}
            <div className="glass rounded-2xl p-6 lg:col-span-2">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                <h3 className="font-bold text-white">Equipamentos Críticos</h3>
              </div>
              {data.equipamentosCriticos.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <ShieldCheck className="w-12 h-12 text-emerald-500/50 mb-3" />
                  <p className="text-slate-400 font-medium">Nenhum equipamento em estado crítico</p>
                  <p className="text-slate-500 text-sm mt-1">Todos operacionais ✓</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.equipamentosCriticos.map((eq) => (
                    <div
                      key={eq.id}
                      className="flex items-center justify-between bg-red-500/5 border border-red-500/15 rounded-xl px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <Truck className="w-5 h-5 text-red-400" />
                        <div>
                          <p className="font-bold text-white">{eq.numero_serie}</p>
                          <p className="text-xs text-slate-500">ID #{eq.id}</p>
                        </div>
                      </div>
                      <StatusBadge status={eq.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Últimos Checklists */}
          <div className="glass rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-white">Últimos Checklists</h3>
            </div>
            {data.ultimosChecklists.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-slate-400">Nenhum checklist registrado ainda.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-slate-800/50 text-slate-400 text-xs font-bold uppercase tracking-wider">
                      <th className="px-6 py-3">Equipamento</th>
                      <th className="px-6 py-3">Data</th>
                      <th className="px-6 py-3">Turno</th>
                      <th className="px-6 py-3">Health Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {data.ultimosChecklists.map((chk) => (
                      <tr key={chk.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-6 py-3 font-bold text-white">{chk.numero_serie}</td>
                        <td className="px-6 py-3 text-slate-400 text-sm">
                          {new Date(chk.data).toLocaleDateString('pt-BR')}
                        </td>
                        <td className="px-6 py-3 text-slate-400 text-sm">{chk.turno}</td>
                        <td className="px-6 py-3 w-48">
                          <HealthScoreBar score={chk.health_score} size="sm" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Gráficos Analíticos */}
          <div>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-cyan-400" />
              Análises Avançadas
            </h3>

            {/* Grid de Gráficos */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Tendência de Health Score */}
              <div className="glass rounded-2xl p-6">
                <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-cyan-400" />
                  Tendência de Health Score
                </h4>
                {trendency.length > 0 ? (
                  <TrendencyChart data={trendency} width={500} height={250} />
                ) : (
                  <div className="text-slate-400 text-center py-8">Sem dados</div>
                )}
              </div>

              {/* Utilização vs Disponibilidade */}
              <div className="glass rounded-2xl p-6">
                <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                  <Gauge className="w-5 h-5 text-amber-400" />
                  Utilização vs Disponibilidade
                </h4>
                {utilizacao.length > 0 ? (
                  <UtilizacaoChart data={utilizacao} width={500} height={250} />
                ) : (
                  <div className="text-slate-400 text-center py-8">Sem dados</div>
                )}
              </div>

              {/* Heatmap */}
              <div className="glass rounded-2xl p-6 lg:col-span-2">
                <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-400" />
                  Horímetro vs Saúde do Equipamento (Heatmap)
                </h4>
                {heatmap.length > 0 ? (
                  <HeatmapChart data={heatmap} width={1000} height={280} />
                ) : (
                  <div className="text-slate-400 text-center py-8">Sem dados</div>
                )}
              </div>

              {/* Top 5 Críticos */}
              <div className="glass rounded-2xl p-6 lg:col-span-2">
                <h4 className="font-bold text-white mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                  Top 5 Equipamentos Críticos
                </h4>
                {top5.length > 0 ? (
                  <Top5CriticosChart data={top5} width={1000} height={280} />
                ) : (
                  <div className="text-slate-400 text-center py-8">Nenhum equipamento crítico</div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// KPI Card sub-component
function KpiCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: number; sub: string; icon: any; color: string;
}) {
  const colorMap: Record<string, { text: string; bg: string; icon: string }> = {
    indigo:  { text: 'text-white',        bg: 'from-indigo-600/20',  icon: 'text-indigo-400' },
    emerald: { text: 'text-emerald-400',  bg: 'from-emerald-600/20', icon: 'text-emerald-400' },
    red:     { text: 'text-red-400',      bg: 'from-red-600/20',     icon: 'text-red-400' },
    amber:   { text: 'text-amber-400',    bg: 'from-amber-600/20',   icon: 'text-amber-400' },
  };
  const c = colorMap[color] || colorMap.indigo;

  return (
    <div className={`glass glass-hover rounded-2xl p-6 relative overflow-hidden group`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${c.bg} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
      <div className="relative">
        <div className={`w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center mb-4 ${c.icon}`}>
          <Icon className="w-5 h-5" />
        </div>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-1">{label}</p>
        <h2 className={`text-4xl font-black ${c.text}`}>{value}</h2>
        <p className="text-slate-500 text-xs mt-2">{sub}</p>
      </div>
    </div>
  );
}

function LayoutDashboardIcon() {
  return (
    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
      <TrendingUp className="w-5 h-5 text-white" />
    </div>
  );
}
