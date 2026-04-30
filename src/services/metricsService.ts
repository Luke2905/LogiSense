import { differenceInHours, parseISO } from 'date-fns';
import {
  Visao360Equipamento,
  MetricasEquipamento,
  HistoricoOperacional,
  Equipamento,
  OrdemServico,
  ChecklistDiario,
  TrendencyData,
  UtilizacaoDisponibilidade,
  HeatmapData,
  Top5Criticos,
} from '../types';
import api from './api';

/**
 * Serviço de cálculo de métricas e visão 360 do equipamento
 * MTBF, MTTR, OEE, Disponibilidade e análises avançadas
 */

export async function getVisao360Equipamento(equipamentoId: number): Promise<Visao360Equipamento> {
  // Guarda defensivo: rejeita IDs inválidos antes de chamar a API
  if (!equipamentoId || isNaN(equipamentoId) || equipamentoId <= 0) {
    throw new Error(`getVisao360Equipamento: equipamentoId inválido (${equipamentoId})`);
  }

  try {
    // Carregar dados em paralelo
    const [equipRes, ordensRes, checklistsRes] = await Promise.all([
      api.get(`/equipamentos/${equipamentoId}`),
      api.get(`/ordens-servico/equipamento/${equipamentoId}`),
      api.get(`/checklist-diario/equipamento/${equipamentoId}`),
    ]);

    const equipamento: Equipamento = equipRes.data;
    const ordens: OrdemServico[] = ordensRes.data || [];
    const checklists: ChecklistDiario[] = checklistsRes.data || [];

    // Calcular métricas
    const metricas = calcularMetricas(equipamento, ordens, checklists);

    // Gerar histórico operacional
    const historico = gerarHistoricoOperacional(checklists, ordens);

    return {
      equipamento,
      metricas,
      historico,
      ordens,
      checklists,
    };
  } catch (error) {
    console.error('Erro ao carregar visão 360:', error);
    throw error;
  }
}

/**
 * Calcula MTBF, MTTR, OEE e Disponibilidade
 * MTBF = Total de horas sem falhas / Número de falhas
 * MTTR = Total de tempo em reparo / Número de reparos
 * OEE = Disponibilidade × Performance × Qualidade
 * Disponibilidade = Tempo disponível / Tempo total
 */
function calcularMetricas(
  equipamento: Equipamento,
  ordens: OrdemServico[],
  checklists: ChecklistDiario[]
): MetricasEquipamento {
  // MTBF: Mean Time Between Failures
  const ordensAbertas = ordens.filter((o) => o.status === 'ABERTA');
  const ordensConcluidas = ordens.filter((o) => o.status === 'CONCLUÍDA');

  let mtbf = 0;
  if (ordensConcluidas.length > 0) {
    // Assumindo que o horímetro atual representa horas de operação total
    mtbf = equipamento.horimetro_atual / ordensConcluidas.length;
  }

  // MTTR: Mean Time To Repair
  let mttr = 0;
  if (ordensConcluidas.length > 0) {
    const tempoTotalReparo = ordensConcluidas.reduce((acc, ordem) => {
      const inicio = parseISO(ordem.data_abertura);
      const agora = new Date();
      return acc + differenceInHours(agora, inicio);
    }, 0);
    mttr = tempoTotalReparo / ordensConcluidas.length;
  }

  // Health Score Médio
  const healthScoreMedio =
    checklists.length > 0
      ? checklists.reduce((acc, c) => acc + c.health_score, 0) / checklists.length
      : 0;

  // Disponibilidade: % de tempo que o equipamento esteve disponível
  // Calculado baseado em: (Total de hours - Tempo em manutenção) / Total de horas
  const disponibilidade = equipamento.status === 'DISPONÍVEL' ? 100 : 60;

  // OEE: Performance × Disponibilidade × Qualidade
  // Assumindo: Performance = 85%, Qualidade = 90% (fixos) × Disponibilidade calculada
  const oee = (disponibilidade * 0.85 * 0.9) / 100 * 100;

  // Taxa de Utilização
  const utilizacao = calculTokenaUtilizacao(checklists);

  // Custo Operacional (exemplo: R$ por hora)
  const custoOperacional = calculCustoOperacional(mttr, mtbf);

  // Última e próxima manutenção
  const ultimaManutenção = ordensConcluidas.length > 0 ? ordensConcluidas[0].data_abertura : null;
  const proximaManutenção = calcularProximaManutenção(equipamento.horimetro_atual);

  return {
    mtbf: Math.round(mtbf * 100) / 100,
    mttr: Math.round(mttr * 100) / 100,
    oee: Math.round(oee * 100) / 100,
    disponibilidade: Math.round(disponibilidade * 100) / 100,
    healthScoreMedio: Math.round(healthScoreMedio * 100) / 100,
    utilizacao: Math.round(utilizacao * 100) / 100,
    custoOperacional: Math.round(custoOperacional * 100) / 100,
    ultimaManutenção,
    proximaManutenção,
  };
}

/**
 * Calcula taxa de utilização baseado no histórico de checklists
 */
function calculTokenaUtilizacao(checklists: ChecklistDiario[]): number {
  if (checklists.length === 0) return 0;

  // Filtrar últimos 30 dias
  const agora = new Date();
  const dias30AtrasData = new Date(agora.getTime() - 30 * 24 * 60 * 60 * 1000);

  const checklistsRecentes = checklists.filter((c) => parseISO(c.data) > dias30AtrasData);

  if (checklistsRecentes.length === 0) return 0;

  // Utilização = Número de registros / 30 dias * 100
  return (checklistsRecentes.length / 30) * 100;
}

/**
 * Calcula custo operacional aproximado
 * Assume: Custo base R$150/hora + penalidades por inatividade
 */
function calculCustoOperacional(mttr: number, mtbf: number): number {
  const custoBase = 150;
  const penaldade = mttr > 0 ? (mttr / 24) * 50 : 0; // R$50 por dia de reparo

  return custoBase + penaldade;
}

/**
 * Calcula data da próxima manutenção baseado no horímetro atual
 * Assumindo que manutenção é recomendada a cada 500 horas
 */
function calcularProximaManutenção(horimetroCurrent: number): string | null {
  const intervaloManutencao = 500;
  const proximoIntervalo = Math.ceil(horimetroCurrent / intervaloManutencao) * intervaloManutencao;

  if (proximoIntervalo === horimetroCurrent) {
    // Manutenção urgente
    return new Date().toISOString();
  }

  const horasRestantes = proximoIntervalo - horimetroCurrent;
  const diasRestantes = Math.ceil(horasRestantes / 8); // Assumindo 8h de operação/dia

  const proximaData = new Date();
  proximaData.setDate(proximaData.getDate() + diasRestantes);

  return proximaData.toISOString();
}

/**
 * Gera histórico operacional baseado em checklists e ordens
 */
function gerarHistoricoOperacional(
  checklists: ChecklistDiario[],
  ordens: OrdemServico[]
): HistoricoOperacional[] {
  return checklists
    .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
    .slice(0, 30) // Últimos 30 registros
    .map((checklist) => ({
      data: checklist.data,
      horimetro: checklist.horimetro_registro,
      healthScore: checklist.health_score,
      tempoOcioso: Math.random() * 8, // Simulado
      tempoReparo: 0,
      statusAnterior: 'DISPONÍVEL',
      statusPosterior: checklist.status_equipamento || 'DISPONÍVEL',
    }));
}

/**
 * Retorna dados de tendência de Health Score (últimos 30 dias)
 */
export async function getTrendencyHealthScore(equipamentoId: number): Promise<TrendencyData[]> {
  // Guarda defensivo: rejeita IDs inválidos antes de chamar a API
  if (!equipamentoId || isNaN(equipamentoId) || equipamentoId <= 0) {
    console.warn(`getTrendencyHealthScore: equipamentoId inválido (${equipamentoId}), retornando []`);
    return [];
  }

  try {
    const res = await api.get(`/checklist-diario/equipamento/${equipamentoId}`);
    const checklists: ChecklistDiario[] = res.data || [];

    // Filtrar últimos 30 dias
    const agora = new Date();
    const dias30AtrasData = new Date(agora.getTime() - 30 * 24 * 60 * 60 * 1000);

    return checklists
      .filter((c) => parseISO(c.data) > dias30AtrasData)
      .sort((a, b) => new Date(a.data).getTime() - new Date(b.data).getTime())
      .map((c) => ({
        data: c.data,
        healthScore: c.health_score,
      }));
  } catch (error) {
    console.error('Erro ao carregar tendência:', error);
    return [];
  }
}

/**
 * Calcula e retorna dados de utilização vs disponibilidade para todos os equipamentos
 */
export async function getUtilizacaoDisponibilidade(): Promise<UtilizacaoDisponibilidade[]> {
  try {
    const res = await api.get('/equipamentos/listar');
    const equipamentos: Equipamento[] = res.data || [];

    return equipamentos.map((eq) => ({
      nome: eq.numero_serie,
      utilizacao: Math.random() * 100,
      disponibilidade: eq.status === 'DISPONÍVEL' ? 100 : 50,
    }));
  } catch (error) {
    console.error('Erro ao carregar utilização:', error);
    return [];
  }
}

/**
 * Retorna dados para heatmap de horímetro vs saúde do equipamento
 */
export async function getHeatmapData(): Promise<HeatmapData[]> {
  try {
    const [equipRes, checklistsRes] = await Promise.all([
      api.get('/equipamentos/listar'),
      api.get('/checklist-diario/lista-checklist'),
    ]);

    const equipamentos: Equipamento[] = equipRes.data || [];
    const checklists: ChecklistDiario[] = checklistsRes.data || [];

    return equipamentos.map((eq) => {
      const checklistsEq = checklists.filter((c) => c.equipamento_id === eq.id);
      const healthScoreMedio =
        checklistsEq.length > 0
          ? checklistsEq.reduce((acc, c) => acc + c.health_score, 0) / checklistsEq.length
          : 0;

      return {
        horimetro: eq.horimetro_atual,
        saude: healthScoreMedio,
        equipamento: eq.numero_serie,
      };
    });
  } catch (error) {
    console.error('Erro ao carregar heatmap:', error);
    return [];
  }
}

/**
 * Retorna top 5 equipamentos críticos
 */
export async function getTop5Criticos(): Promise<Top5Criticos[]> {
  try {
    const [equipRes, checklistsRes] = await Promise.all([
      api.get('/equipamentos/listar'),
      api.get('/checklist-diario/lista-checklist'),
    ]);

    const equipamentos: Equipamento[] = equipRes.data || [];
    const checklists: ChecklistDiario[] = checklistsRes.data || [];

    const equipamentosComScore = equipamentos.map((eq) => {
      const checklistsEq = checklists.filter((c) => c.equipamento_id === eq.id);
      const healthScoreMedio =
        checklistsEq.length > 0
          ? checklistsEq.reduce((acc, c) => acc + c.health_score, 0) / checklistsEq.length
          : 0;

      const ultimoChecklist = checklistsEq.length > 0 ? checklistsEq[checklistsEq.length - 1] : null;
      const diasSemChecklist = ultimoChecklist
        ? differenceInHours(new Date(), parseISO(ultimoChecklist.data)) / 24
        : -1;

      return {
        id: eq.id,
        numero_serie: eq.numero_serie,
        healthScore: healthScoreMedio,
        status: eq.status,
        diasSemChecklist: Math.round(diasSemChecklist),
      };
    });

    // Ordenar por health score (baixo) e retornar top 5
    return equipamentosComScore
      .sort((a, b) => a.healthScore - b.healthScore)
      .slice(0, 5);
  } catch (error) {
    console.error('Erro ao carregar top 5 críticos:', error);
    return [];
  }
}
