import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader, AlertTriangle, Wrench, Clock, Activity, Gauge } from 'lucide-react';
import { Visao360Equipamento, HistoricoOperacional } from '../types';
import { getVisao360Equipamento, getTrendencyHealthScore, getUtilizacaoDisponibilidade, getHeatmapData } from '../services/metricsService';
import MetricasCard from '../components/MetricasCard';
import TrendencyChart from '../components/charts/TrendencyChart';
import UtilizacaoChart from '../components/charts/UtilizacaoChart';
import HeatmapChart from '../components/charts/HeatmapChart';
import Top5CriticosChart from '../components/charts/Top5CriticosChart';
import { TrendencyData, UtilizacaoDisponibilidade, HeatmapData, Top5Criticos } from '../types';
import { getTop5Criticos } from '../services/metricsService';
import SkeletonCard from '../components/ui/SkeletonCard';

export default function Visao360Page() {
  const { equipamentoId } = useParams<{ equipamentoId: string }>();
  // Validação: ID deve ser número válido
  const equipamentoIdNum = Number(equipamentoId);
  const idValido = equipamentoId && !isNaN(equipamentoIdNum) && equipamentoIdNum > 0;

  const navigate = useNavigate();

  const [data, setData] = useState<Visao360Equipamento | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [trendency, setTrendency] = useState<TrendencyData[]>([]);
  const [utilizacao, setUtilizacao] = useState<UtilizacaoDisponibilidade[]>([]);
  const [heatmap, setHeatmap] = useState<HeatmapData[]>([]);
  const [top5, setTop5] = useState<Top5Criticos[]>([]);

  useEffect(() => {
    if (idValido) {
      loadData();
    } else {
      setError('ID do equipamento inválido.');
      setLoading(false);
    }
  }, [equipamentoId]);

  async function loadData() {
    if (!idValido) return;
    try {
      setLoading(true);
      setError(null);

      const [visao360, trend, util, heat, top] = await Promise.all([
        getVisao360Equipamento(equipamentoIdNum),
        getTrendencyHealthScore(equipamentoIdNum),
        getUtilizacaoDisponibilidade(),
        getHeatmapData(),
        getTop5Criticos(),
      ]);

      setData(visao360);
      setTrendency(trend);
      setUtilizacao(util);
      setHeatmap(heat);
      setTop5(top);
      setLoading(false);
    } catch (err: any) {
      if (err?.response?.status === 404) {
        setError('Equipamento não encontrado ou dados indisponíveis.');
      } else {
        setError('Erro ao carregar Visão 360: ' + (err?.message || ''));
      }
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-5 h-5" />
          Voltar
        </button>

        <div>
          <h1 className="text-3xl font-black text-white mb-2">Carregando...</h1>
          <p className="text-slate-400">Analisando equipamento</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[...Array(8)].map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-6 animate-fade-in">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-5 h-5" />
          Voltar
        </button>

        <div className="bg-red-500/15 border border-red-500/20 rounded-xl p-6 flex items-start gap-4">
          <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
          <div>
            <h3 className="font-bold text-red-400 mb-1">Erro ao carregar dados</h3>
            <p className="text-red-300/80 text-sm">{error || 'Equipamento não encontrado'}</p>
          </div>
        </div>
      </div>
    );
  }

  const { equipamento, metricas, ordens, checklists } = data;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-4 py-2 text-slate-400 hover:text-white transition mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Voltar
          </button>

          <h1 className="text-4xl font-black text-white flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Activity className="w-6 h-6 text-white" />
            </div>
            Visão 360°
          </h1>
          <p className="text-slate-400">
            {equipamento.numero_serie} • {equipamento.horimetro_atual}h de operação
          </p>
        </div>

        <div className="text-right">
          <p className="text-sm text-slate-500 font-medium mb-2">Status Atual</p>
          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm ${
              equipamento.status === 'DISPONÍVEL'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                : equipamento.status === 'EM MANUTENÇÃO'
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  : 'bg-red-500/15 text-red-400 border border-red-500/30'
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${
                equipamento.status === 'DISPONÍVEL'
                  ? 'bg-emerald-400'
                  : equipamento.status === 'EM MANUTENÇÃO'
                    ? 'bg-amber-400'
                    : 'bg-red-400'
              }`}
            />
            {equipamento.status}
          </div>
        </div>
      </div>

      {/* Métricas Principais */}
      <div>
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Gauge className="w-5 h-5 text-cyan-400" />
          Métricas Principais
        </h2>
        <MetricasCard metricas={metricas} />
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tendência de Health Score */}
        <div className="glass rounded-2xl p-6">
          <h3 className="font-bold text-white mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            Tendência de Health Score (30 dias)
          </h3>
          <TrendencyChart data={trendency} width={500} height={280} />
        </div>

        {/* Utilização vs Disponibilidade */}
        <div className="glass rounded-2xl p-6">
          <h3 className="font-bold text-white mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-amber-400" />
            Utilização vs Disponibilidade
          </h3>
          <UtilizacaoChart data={utilizacao} width={500} height={280} />
        </div>

        {/* Heatmap */}
        <div className="glass rounded-2xl p-6 lg:col-span-2">
          <h3 className="font-bold text-white mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-yellow-400" />
            Horímetro vs Saúde do Equipamento (Heatmap)
          </h3>
          <HeatmapChart data={heatmap} width={1000} height={300} />
        </div>

        {/* Top 5 Críticos */}
        <div className="glass rounded-2xl p-6 lg:col-span-2">
          <h3 className="font-bold text-white mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            Top 5 Equipamentos Críticos
          </h3>
          <Top5CriticosChart data={top5} width={1000} height={300} />
        </div>
      </div>

      {/* Histórico de Ordens e Checklists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ordens de Serviço */}
        <div className="glass rounded-2xl p-6">
          <h3 className="font-bold text-white mb-4 flex items-center gap-2">
            <Wrench className="w-5 h-5 text-amber-400" />
            Ordens de Serviço ({ordens.length})
          </h3>
          {ordens.length === 0 ? (
            <p className="text-slate-400 text-center py-6">Nenhuma ordem de serviço registrada</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {ordens.slice(0, 10).map((ordem) => (
                <div
                  key={ordem.id}
                  className="bg-slate-800/30 rounded-lg p-3 border border-slate-700/50 hover:border-slate-600/50 transition"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-white text-sm">#{ordem.id}</p>
                      <p className="text-xs text-slate-400">
                        {ordem.tipo_manutencao} •{' '}
                        {new Date(ordem.data_abertura).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div
                      className={`px-2 py-1 rounded text-xs font-bold ${
                        ordem.status === 'ABERTA'
                          ? 'bg-amber-500/15 text-amber-400'
                          : 'bg-emerald-500/15 text-emerald-400'
                      }`}
                    >
                      {ordem.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Checklists Recentes */}
        <div className="glass rounded-2xl p-6">
          <h3 className="font-bold text-white mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-cyan-400" />
            Checklists Recentes ({checklists.length})
          </h3>
          {checklists.length === 0 ? (
            <p className="text-slate-400 text-center py-6">Nenhum checklist registrado</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {checklists.slice(0, 10).map((checklist) => (
                <div
                  key={checklist.id}
                  className="bg-slate-800/30 rounded-lg p-3 border border-slate-700/50 hover:border-slate-600/50 transition"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-white text-sm">
                        {new Date(checklist.data).toLocaleDateString('pt-BR')} • Turno{' '}
                        {checklist.turno}
                      </p>
                      <p className="text-xs text-slate-400">
                        Horímetro: {checklist.horimetro_registro}h
                      </p>
                    </div>
                    <div
                      className={`px-2 py-1 rounded text-xs font-bold ${
                        checklist.health_score >= 70
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : checklist.health_score >= 50
                            ? 'bg-amber-500/15 text-amber-400'
                            : 'bg-red-500/15 text-red-400'
                      }`}
                    >
                      {checklist.health_score.toFixed(1)}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Resumo Operacional */}
      <div className="grid grid-cols-3 gap-4">
        <div className="glass rounded-2xl p-6 border border-slate-700/50">
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">Total de Ordens</p>
          <p className="text-3xl font-black text-white">{ordens.length}</p>
          <p className="text-xs text-slate-400 mt-2">
            {ordens.filter((o) => o.status === 'ABERTA').length} abertas,{' '}
            {ordens.filter((o) => o.status === 'CONCLUÍDA').length} concluídas
          </p>
        </div>

        <div className="glass rounded-2xl p-6 border border-slate-700/50">
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">Total de Checklists</p>
          <p className="text-3xl font-black text-white">{checklists.length}</p>
          <p className="text-xs text-slate-400 mt-2">Registrados no sistema</p>
        </div>

        <div className="glass rounded-2xl p-6 border border-slate-700/50">
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-2">Última Atualização</p>
          <p className="text-lg font-black text-white">
            {data.historico.length > 0 ? new Date(data.historico[0].data).toLocaleDateString('pt-BR') : '—'}
          </p>
          <p className="text-xs text-slate-400 mt-2">
            {data.historico.length > 0 ? new Date(data.historico[0].data).toLocaleTimeString('pt-BR') : 'Nenhum registro'}
          </p>
        </div>
      </div>
    </div>
  );
}
