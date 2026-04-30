// ============================
// TypeScript Interfaces — LogiSense
// ============================

export interface Equipamento {
  id: number;
  numero_serie: string;
  horimetro_atual: number;
  status: 'DISPONÍVEL' | 'BLOQUEADA - MANUTENÇÃO' | 'EM MANUTENÇÃO';
}

export interface OrdemServico {
  id: number;
  equipamento_id: number;
  data_abertura: string;
  tipo_manutencao: string;
  status: 'ABERTA' | 'CONCLUÍDA';
  numero_serie?: string;
}

export interface ItemChecklist {
  id: number;
  descricao: string;
  peso_penalidade: number;
  categoria: string;
}

export interface ChecklistResposta {
  checklist_id?: number;
  item_id: number;
  pergunta: string;
  resposta: string;
  observacao: string;
}

export interface ChecklistDiario {
  id: number;
  equipamento_id: number;
  operador_id: number;
  data: string;
  health_score: number;
  turno: string;
  horimetro_registro: number;
  observacao_geral: string;
  numero_serie?: string;
  status_equipamento?: string;
  respostas?: ChecklistResposta[];
}

export interface DashboardResumo {
  frota: {
    total: number;
    disponiveis: number;
    bloqueadas: number;
    em_manutencao: number;
  };
  healthScore: {
    medio: number | null;
    minimo: number | null;
    maximo: number | null;
    totalChecklists30dias: number;
  };
  ordensServico: {
    abertas: number;
  };
  equipamentosCriticos: Equipamento[];
  ultimosChecklists: {
    id: number;
    data: string;
    turno: string;
    health_score: number;
    numero_serie: string;
  }[];
}

// ====== VISÃO 360 DO EQUIPAMENTO ======
export interface Visao360Equipamento {
  equipamento: Equipamento;
  metricas: MetricasEquipamento;
  historico: HistoricoOperacional[];
  ordens: OrdemServico[];
  checklists: ChecklistDiario[];
}

export interface MetricasEquipamento {
  mtbf: number; // Mean Time Between Failures (horas)
  mttr: number; // Mean Time To Repair (horas)
  oee: number; // Overall Equipment Effectiveness (%)
  disponibilidade: number; // Disponibilidade (%)
  healthScoreMedio: number; // Health Score médio
  utilizacao: number; // Taxa de utilização (%)
  custoOperacional: number; // Custo por hora operacional
  ultimaManutenção: string | null; // Data da última manutenção
  proximaManutenção: string | null; // Data da próxima manutenção prevista
}

export interface HistoricoOperacional {
  data: string;
  horimetro: number;
  healthScore: number;
  tempoOcioso: number; // em horas
  tempoReparo: number; // em horas
  statusAnterior: string;
  statusPosterior: string;
}

// ====== GRÁFICOS DO DASHBOARD ======
export interface TrendencyData {
  data: string;
  healthScore: number;
}

export interface UtilizacaoDisponibilidade {
  nome: string;
  utilizacao: number;
  disponibilidade: number;
}

export interface HeatmapData {
  horimetro: number;
  saude: number;
  equipamento: string;
}

export interface Top5Criticos {
  id: number;
  numero_serie: string;
  healthScore: number;
  status: string;
  diasSemChecklist: number;
}
