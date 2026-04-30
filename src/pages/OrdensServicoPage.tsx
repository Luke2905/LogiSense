import { useEffect, useState } from 'react';
import { Wrench, Plus, CheckCircle, AlertTriangle, Truck } from 'lucide-react';
import api from '../services/api';
import { OrdemServico, Equipamento } from '../types';
import Modal from '../components/ui/Modal';
import StatusBadge from '../components/ui/StatusBadge';

export default function OrdensServicoPage() {
  const [ordens, setOrdens] = useState<OrdemServico[]>([]);
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [form, setForm] = useState({ equipamento_id: '', tipo_manutencao: 'CORRETIVA' });

  useEffect(() => {
    loadOrdens();
    loadEquipamentos();
  }, []);

  async function loadOrdens() {
    try {
      setLoading(true);
      const res = await api.get('/ordens-servico');
      setOrdens(res.data);
    } catch {
      setMsg({ type: 'err', text: 'Falha ao carregar ordens de serviço.' });
    } finally {
      setLoading(false);
    }
  }

  async function loadEquipamentos() {
    try {
      const res = await api.get('/equipamentos/listar');
      setEquipamentos(res.data);
    } catch { /* silent */ }
  }

  async function handleAbrir(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMsg(null);
    try {
      await api.post('/ordens-servico', {
        equipamento_id: Number(form.equipamento_id),
        tipo_manutencao: form.tipo_manutencao,
      });
      setMsg({ type: 'ok', text: '🔧 Ordem de Serviço criada com sucesso!' });
      setShowModal(false);
      setForm({ equipamento_id: '', tipo_manutencao: 'CORRETIVA' });
      loadOrdens();
      loadEquipamentos();
    } catch (err: any) {
      setMsg({ type: 'err', text: err.response?.data?.erro || 'Erro ao abrir OS.' });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConcluir(os: OrdemServico) {
    if (!confirm(`Concluir OS #${os.id}? O equipamento será liberado.`)) return;
    setMsg(null);
    try {
      await api.put(`/ordens-servico/${os.id}/concluir`, {
        equipamento_id: os.equipamento_id,
      });
      setMsg({ type: 'ok', text: '✅ OS concluída e equipamento liberado!' });
      loadOrdens();
      loadEquipamentos();
    } catch (err: any) {
      setMsg({ type: 'err', text: err.response?.data?.erro || 'Erro ao concluir OS.' });
    }
  }

  const abertas = ordens.filter(o => o.status === 'ABERTA');
  const concluidas = ordens.filter(o => o.status === 'CONCLUÍDA');

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <Wrench className="w-5 h-5 text-white" />
            </div>
            Ordens de Serviço
          </h1>
          <p className="text-slate-400 mt-1">Acompanhe manutenções preventivas e corretivas</p>
        </div>
        <button
          onClick={() => { setShowModal(true); setMsg(null); }}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition shadow-lg shadow-indigo-500/20"
        >
          <Plus className="w-4 h-4" /> Abrir OS
        </button>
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

      {/* KPI Bar */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/15 flex items-center justify-center">
            <Wrench className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Abertas</p>
            <p className="text-3xl font-black text-amber-400">{abertas.length}</p>
          </div>
        </div>
        <div className="glass rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/15 flex items-center justify-center">
            <CheckCircle className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Concluídas</p>
            <p className="text-3xl font-black text-emerald-400">{concluidas.length}</p>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-800/50 text-slate-400 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">OS #</th>
                <th className="px-6 py-4">Equipamento</th>
                <th className="px-6 py-4">Tipo</th>
                <th className="px-6 py-4">Data Abertura</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {loading ? (
                [...Array(3)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    {[...Array(6)].map((_, j) => (
                      <td key={j} className="px-6 py-4"><div className="h-4 bg-slate-700 rounded w-20" /></td>
                    ))}
                  </tr>
                ))
              ) : ordens.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                    Nenhuma ordem de serviço registrada.
                  </td>
                </tr>
              ) : (
                ordens.map((os) => (
                  <tr key={os.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 font-bold text-white">#{os.id}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Truck className="w-4 h-4 text-slate-500" />
                        <span className="font-medium text-slate-300">{os.numero_serie || `ID ${os.equipamento_id}`}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-700 text-slate-300">
                        {os.tipo_manutencao}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400 text-sm">
                      {new Date(os.data_abertura).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-6 py-4"><StatusBadge status={os.status} /></td>
                    <td className="px-6 py-4">
                      {os.status === 'ABERTA' && (
                        <button
                          onClick={() => handleConcluir(os)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Concluir
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Abrir OS */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Abrir Nova Ordem de Serviço">
        <form onSubmit={handleAbrir} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-400 mb-1.5">Equipamento *</label>
            <select
              value={form.equipamento_id}
              onChange={(e) => setForm({ ...form, equipamento_id: e.target.value })}
              required
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
            >
              <option value="">Selecione um equipamento</option>
              {equipamentos.map((eq) => (
                <option key={eq.id} value={eq.id}>
                  {eq.numero_serie} ({eq.status})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-400 mb-1.5">Tipo de Manutenção *</label>
            <select
              value={form.tipo_manutencao}
              onChange={(e) => setForm({ ...form, tipo_manutencao: e.target.value })}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
            >
              <option value="CORRETIVA">Corretiva</option>
              <option value="PREVENTIVA">Preventiva</option>
              <option value="PREDITIVA">Preditiva</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-xl transition shadow-lg shadow-indigo-500/20"
          >
            {submitting ? 'Abrindo...' : '🔧 Abrir Ordem de Serviço'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
