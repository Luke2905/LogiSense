import { useEffect, useState } from 'react';
import {
  ClipboardCheck, ChevronRight, ChevronLeft, CheckCircle,
  AlertTriangle, Truck, Clock, ShieldCheck, Eye
} from 'lucide-react';
import api from '../services/api';
import { Equipamento, ItemChecklist, ChecklistDiario } from '../types';
import HealthScoreBar from '../components/ui/HealthScoreBar';
import Modal from '../components/ui/Modal';

type WizardStep = 'info' | 'perguntas' | 'resultado';

export default function ChecklistPage() {
  const [activeTab, setActiveTab] = useState<'registrar' | 'historico'>('registrar');

  // Wizard state
  const [step, setStep] = useState<WizardStep>('info');
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]);
  const [itens, setItens] = useState<ItemChecklist[]>([]);
  const [form, setForm] = useState({
    equipamento_id: '',
    operador_id: '1',
    turno: '1º Turno',
    horimetro: '',
    observacao_geral: '',
  });
  const [respostas, setRespostas] = useState<{ item_id: number; pergunta: string; resposta: string; observacao: string }[]>([]);
  const [currentItem, setCurrentItem] = useState(0);
  const [resultado, setResultado] = useState<{ healthScore: number; statusEquipamento: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Histórico
  const [historico, setHistorico] = useState<ChecklistDiario[]>([]);
  const [loadingHist, setLoadingHist] = useState(false);
  const [detalhe, setDetalhe] = useState<ChecklistDiario | null>(null);
  const [showDetalhe, setShowDetalhe] = useState(false);

  useEffect(() => {
    loadEquipamentos();
    loadItens();
    loadHistorico();
  }, []);

  async function loadEquipamentos() {
    try {
      const res = await api.get('/equipamentos/listar');
      setEquipamentos(res.data);
    } catch { /* silent */ }
  }

  async function loadItens() {
    try {
      const res = await api.get('/itens-checklist');
      setItens(res.data);
    } catch { /* silent */ }
  }

  async function loadHistorico() {
    try {
      setLoadingHist(true);
      const res = await api.get('/checklist-diario/lista-checklist');
      setHistorico(res.data);
    } catch { /* silent */ }
    finally { setLoadingHist(false); }
  }

  function startPerguntas() {
    if (!form.equipamento_id || !form.horimetro) {
      setMsg({ type: 'err', text: 'Preencha todos os campos obrigatórios.' });
      return;
    }
    if (itens.length === 0) {
      setMsg({ type: 'err', text: 'Nenhum item de checklist cadastrado. Cadastre itens primeiro.' });
      return;
    }
    setMsg(null);
    // Init respostas
    setRespostas(itens.map(item => ({
      item_id: item.id,
      pergunta: item.descricao,
      resposta: '',
      observacao: '',
    })));
    setCurrentItem(0);
    setStep('perguntas');
  }

  function setResposta(value: string) {
    const updated = [...respostas];
    updated[currentItem].resposta = value;
    setRespostas(updated);
  }

  function setObservacao(value: string) {
    const updated = [...respostas];
    updated[currentItem].observacao = value;
    setRespostas(updated);
  }

  async function submitChecklist() {
    setSubmitting(true);
    setMsg(null);
    try {
      const payload = {
        equipamento_id: Number(form.equipamento_id),
        operador_id: Number(form.operador_id),
        turno: form.turno,
        horimetro: Number(form.horimetro),
        observacao_geral: form.observacao_geral,
        respostas: respostas.map(r => ({
          item_id: r.item_id,
          pergunta: r.pergunta,
          resposta: r.resposta,
          observacao: r.observacao,
        })),
      };
      const res = await api.post('/checklist-diario/regis-checklist', payload);
      setResultado({
        healthScore: res.data.healthScore,
        statusEquipamento: res.data.statusEquipamento,
      });
      setStep('resultado');
      loadHistorico();
    } catch (err: any) {
      setMsg({ type: 'err', text: err.response?.data?.erro || 'Erro ao registrar checklist.' });
    } finally {
      setSubmitting(false);
    }
  }

  function resetWizard() {
    setStep('info');
    setForm({ equipamento_id: '', operador_id: '1', turno: '1º Turno', horimetro: '', observacao_geral: '' });
    setRespostas([]);
    setCurrentItem(0);
    setResultado(null);
    setMsg(null);
  }

  async function verDetalhe(id: number) {
    try {
      const res = await api.get(`/checklist-diario/${id}`);
      setDetalhe(res.data);
      setShowDetalhe(true);
    } catch { /* silent */ }
  }

  const scoreColor = (s: number) => s >= 80 ? 'text-emerald-400' : s >= 50 ? 'text-amber-400' : 'text-red-400';
  const scoreBg = (s: number) => s >= 80 ? 'from-emerald-600' : s >= 50 ? 'from-amber-600' : 'from-red-600';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-white flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <ClipboardCheck className="w-5 h-5 text-white" />
          </div>
          Checklist Diário
        </h1>
        <p className="text-slate-400 mt-1">Registre inspeções e acompanhe o histórico</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        {(['registrar', 'historico'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2 rounded-xl font-bold text-sm capitalize transition ${
              activeTab === tab
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {tab === 'registrar' ? '📋 Novo Checklist' : '📜 Histórico'}
          </button>
        ))}
      </div>

      {/* Toast */}
      {msg && (
        <div className={`px-4 py-3 rounded-xl font-medium text-sm flex items-center gap-2 animate-slide-up ${
          msg.type === 'ok' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
            : 'bg-red-500/15 text-red-400 border border-red-500/20'
        }`}>
          {msg.type === 'err' && <AlertTriangle className="w-4 h-4" />}
          {msg.text}
        </div>
      )}

      {/* ===== TAB REGISTRAR ===== */}
      {activeTab === 'registrar' && (
        <div className="glass rounded-2xl p-6 max-w-2xl">

          {/* Step: INFO */}
          {step === 'info' && (
            <div className="space-y-5 animate-fade-in">
              <h2 className="text-xl font-bold text-white mb-4">Informações Gerais</h2>
              <div>
                <label className="block text-sm font-bold text-slate-400 mb-1.5">Equipamento *</label>
                <select
                  value={form.equipamento_id}
                  onChange={(e) => setForm({ ...form, equipamento_id: e.target.value })}
                  required
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-indigo-500 outline-none transition"
                >
                  <option value="">Selecione</option>
                  {equipamentos.map(eq => (
                    <option key={eq.id} value={eq.id}>{eq.numero_serie}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-slate-400 mb-1.5">Turno</label>
                  <select
                    value={form.turno}
                    onChange={(e) => setForm({ ...form, turno: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-indigo-500 outline-none transition"
                  >
                    <option>1º Turno</option>
                    <option>2º Turno</option>
                    <option>3º Turno</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-400 mb-1.5">Horímetro Atual *</label>
                  <input
                    type="number"
                    value={form.horimetro}
                    onChange={(e) => setForm({ ...form, horimetro: e.target.value })}
                    placeholder="Ex: 1205.5"
                    required
                    min={0}
                    step={0.1}
                    className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-indigo-500 outline-none transition"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-400 mb-1.5">ID Operador</label>
                <input
                  type="number"
                  value={form.operador_id}
                  onChange={(e) => setForm({ ...form, operador_id: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-indigo-500 outline-none transition"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-400 mb-1.5">Observação Geral</label>
                <textarea
                  value={form.observacao_geral}
                  onChange={(e) => setForm({ ...form, observacao_geral: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-indigo-500 outline-none transition resize-none"
                  placeholder="Opcional"
                />
              </div>
              <button
                onClick={startPerguntas}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition flex items-center justify-center gap-2"
              >
                Iniciar Inspeção <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Step: PERGUNTAS */}
          {step === 'perguntas' && itens.length > 0 && (
            <div className="animate-fade-in">
              {/* Progress */}
              <div className="flex items-center gap-3 mb-6">
                <div className="flex-1 h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                    style={{ width: `${((currentItem + 1) / itens.length) * 100}%` }}
                  />
                </div>
                <span className="text-sm text-slate-400 font-bold whitespace-nowrap">
                  {currentItem + 1}/{itens.length}
                </span>
              </div>

              <div className="mb-2 text-xs text-slate-500 font-bold uppercase tracking-wider">
                {itens[currentItem].categoria}
              </div>
              <h2 className="text-2xl font-black text-white mb-6">
                {itens[currentItem].descricao}
              </h2>

              {/* Answer buttons */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                {[
                  { value: 'SIM', label: '✅ Conforme', bg: 'bg-emerald-500', ring: 'ring-emerald-400' },
                  { value: 'NÃO', label: '❌ Não Conforme', bg: 'bg-red-500', ring: 'ring-red-400' },
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setResposta(opt.value)}
                    className={`p-5 rounded-2xl font-bold text-lg transition-all ${
                      respostas[currentItem]?.resposta === opt.value
                        ? `${opt.bg} text-white ring-4 ${opt.ring} scale-[1.02] shadow-xl`
                        : 'bg-slate-700/60 text-slate-300 border border-slate-600 hover:bg-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {/* Observação do item */}
              <div className="mb-6">
                <label className="block text-xs font-bold text-slate-500 mb-1">Observação (opcional)</label>
                <input
                  type="text"
                  value={respostas[currentItem]?.observacao || ''}
                  onChange={(e) => setObservacao(e.target.value)}
                  placeholder="Detalhes adicionais..."
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white text-sm placeholder-slate-500 focus:border-indigo-500 outline-none transition"
                />
              </div>

              {/* Navigation */}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    if (currentItem > 0) setCurrentItem(currentItem - 1);
                    else setStep('info');
                  }}
                  className="px-5 py-3 bg-slate-800 text-slate-300 font-bold rounded-xl transition hover:bg-slate-700 flex items-center gap-1"
                >
                  <ChevronLeft className="w-5 h-5" /> Voltar
                </button>
                <button
                  disabled={!respostas[currentItem]?.resposta}
                  onClick={() => {
                    if (currentItem < itens.length - 1) {
                      setCurrentItem(currentItem + 1);
                    } else {
                      submitChecklist();
                    }
                  }}
                  className={`flex-1 py-3 font-bold rounded-xl transition flex items-center justify-center gap-2 ${
                    respostas[currentItem]?.resposta
                      ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
                      : 'bg-slate-800 text-slate-600 cursor-not-allowed'
                  }`}
                >
                  {submitting ? 'Processando...' : currentItem < itens.length - 1 ? (
                    <>Próximo <ChevronRight className="w-5 h-5" /></>
                  ) : (
                    <>Finalizar <CheckCircle className="w-5 h-5" /></>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Step: RESULTADO */}
          {step === 'resultado' && resultado && (
            <div className="text-center py-4 animate-fade-in">
              <div className={`w-28 h-28 rounded-full bg-gradient-to-br ${scoreBg(resultado.healthScore)} to-transparent flex items-center justify-center mx-auto mb-6`}>
                <span className="text-4xl font-black text-white">{resultado.healthScore}</span>
              </div>
              <h2 className="text-2xl font-black text-white mb-2">Checklist Finalizado!</h2>
              <p className="text-slate-400 mb-1">
                Health Score: <span className={`font-bold ${scoreColor(resultado.healthScore)}`}>{resultado.healthScore}/100</span>
              </p>
              <p className="text-slate-400 mb-6">
                Status do equipamento: <span className="font-bold text-white">{resultado.statusEquipamento}</span>
              </p>
              {resultado.healthScore < 50 && (
                <div className="bg-red-500/15 border border-red-500/20 rounded-xl px-4 py-3 mb-6 flex items-center gap-2 justify-center text-red-400 font-medium text-sm">
                  <AlertTriangle className="w-4 h-4" />
                  Equipamento bloqueado automaticamente por score crítico
                </div>
              )}
              <button
                onClick={resetWizard}
                className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition"
              >
                Novo Checklist
              </button>
            </div>
          )}
        </div>
      )}

      {/* ===== TAB HISTÓRICO ===== */}
      {activeTab === 'historico' && (
        <div className="glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-800/50 text-slate-400 text-xs font-bold uppercase tracking-wider">
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Equipamento</th>
                  <th className="px-6 py-4">Data</th>
                  <th className="px-6 py-4">Turno</th>
                  <th className="px-6 py-4">Health Score</th>
                  <th className="px-6 py-4">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {loadingHist ? (
                  [...Array(3)].map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      {[...Array(6)].map((_, j) => (
                        <td key={j} className="px-6 py-4"><div className="h-4 bg-slate-700 rounded w-16" /></td>
                      ))}
                    </tr>
                  ))
                ) : historico.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                      Nenhum checklist registrado ainda.
                    </td>
                  </tr>
                ) : (
                  historico.map((chk) => (
                    <tr key={chk.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4 text-slate-500 font-mono text-sm">#{chk.id}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Truck className="w-4 h-4 text-slate-500" />
                          <span className="font-medium text-white">{chk.numero_serie || `EQ#${chk.equipamento_id}`}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-sm">
                        {new Date(chk.data).toLocaleDateString('pt-BR')}
                      </td>
                      <td className="px-6 py-4 text-slate-400 text-sm">{chk.turno}</td>
                      <td className="px-6 py-4 w-44">
                        <HealthScoreBar score={chk.health_score} size="sm" />
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => verDetalhe(chk.id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition"
                          title="Ver detalhes"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Detalhe do Checklist */}
      <Modal open={showDetalhe} onClose={() => setShowDetalhe(false)} title={`Checklist #${detalhe?.id}`} maxWidth="max-w-2xl">
        {detalhe && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase">Equipamento</p>
                <p className="text-white font-bold">{detalhe.numero_serie}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase">Data</p>
                <p className="text-white font-bold">{new Date(detalhe.data).toLocaleDateString('pt-BR')}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase">Turno</p>
                <p className="text-white font-bold">{detalhe.turno}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-bold uppercase">Health Score</p>
                <p className={`text-2xl font-black ${scoreColor(detalhe.health_score)}`}>{detalhe.health_score}</p>
              </div>
            </div>
            {detalhe.observacao_geral && (
              <div className="bg-slate-800 rounded-xl p-3 text-sm text-slate-300">
                <span className="text-slate-500 font-bold">Obs: </span>{detalhe.observacao_geral}
              </div>
            )}
            {detalhe.respostas && detalhe.respostas.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider">Respostas</h4>
                {detalhe.respostas.map((r, i) => (
                  <div key={i} className="flex items-center justify-between bg-slate-800/50 border border-slate-700 rounded-xl px-4 py-3">
                    <div className="flex-1">
                      <p className="text-white text-sm font-medium">{r.pergunta}</p>
                      {r.observacao && <p className="text-slate-500 text-xs mt-0.5">{r.observacao}</p>}
                    </div>
                    <span className={`font-bold text-sm px-3 py-1 rounded-lg ${
                      r.resposta === 'SIM'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-red-500/15 text-red-400'
                    }`}>
                      {r.resposta}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
