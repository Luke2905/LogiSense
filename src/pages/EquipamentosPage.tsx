import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck, Plus, Pencil, RefreshCw, AlertTriangle, Eye } from 'lucide-react';
import api from '../services/api';
import { Equipamento } from '../types';
import Modal from '../components/ui/Modal';
import StatusBadge from '../components/ui/StatusBadge';

const STATUS_OPTIONS = ['DISPONÍVEL', 'BLOQUEADA - MANUTENÇÃO', 'EM MANUTENÇÃO'];

export default function EquipamentosPage() {
  const navigate = useNavigate();
  const [equipamentos, setEquipamentos] = useState<Equipamento[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [editingEquip, setEditingEquip] = useState<Equipamento | null>(null);
  const [statusEquip, setStatusEquip] = useState<Equipamento | null>(null);

  // Form state
  const [form, setForm] = useState({ numero_serie: '', horimetro_atual: 0 });
  const [statusForm, setStatusForm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => { loadEquipamentos(); }, []);

  async function loadEquipamentos() {
    try {
      setLoading(true);
      const res = await api.get('/equipamentos/listar');
      setEquipamentos(res.data);
    } catch {
      setMsg({ type: 'err', text: 'Falha ao carregar equipamentos.' });
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditingEquip(null);
    setForm({ numero_serie: '', horimetro_atual: 0 });
    setShowModal(true);
    setMsg(null);
  }

  function openEdit(eq: Equipamento) {
    setEditingEquip(eq);
    setForm({ numero_serie: eq.numero_serie, horimetro_atual: eq.horimetro_atual });
    setShowModal(true);
    setMsg(null);
  }

  function openStatus(eq: Equipamento) {
    setStatusEquip(eq);
    setStatusForm(eq.status);
    setShowStatusModal(true);
    setMsg(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMsg(null);
    try {
      if (editingEquip) {
        await api.put(`/equipamentos/${editingEquip.id}`, form);
        setMsg({ type: 'ok', text: 'Equipamento atualizado!' });
      } else {
        await api.post('/equipamentos', form);
        setMsg({ type: 'ok', text: 'Equipamento cadastrado!' });
      }
      setShowModal(false);
      loadEquipamentos();
    } catch (err: any) {
      setMsg({ type: 'err', text: err.response?.data?.erro || 'Erro ao salvar.' });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!statusEquip) return;
    setSubmitting(true);
    setMsg(null);
    try {
      await api.patch(`/equipamentos/${statusEquip.id}/status`, { status: statusForm });
      setMsg({ type: 'ok', text: `Status alterado para ${statusForm}` });
      setShowStatusModal(false);
      loadEquipamentos();
    } catch (err: any) {
      setMsg({ type: 'err', text: err.response?.data?.erro || 'Erro ao alterar status.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Truck className="w-5 h-5 text-white" />
            </div>
            Equipamentos
          </h1>
          <p className="text-slate-400 mt-1">Gerencie sua frota de empilhadeiras</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition shadow-lg shadow-indigo-500/20"
        >
          <Plus className="w-4 h-4" /> Novo Equipamento
        </button>
      </div>

      {/* Toast message */}
      {msg && (
        <div className={`px-4 py-3 rounded-xl font-medium text-sm flex items-center gap-2 animate-slide-up ${
          msg.type === 'ok' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
            : 'bg-red-500/15 text-red-400 border border-red-500/20'
        }`}>
          {msg.type === 'err' && <AlertTriangle className="w-4 h-4" />}
          {msg.text}
        </div>
      )}

      {/* Table */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-800/50 text-slate-400 text-xs font-bold uppercase tracking-wider">
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Nº Série</th>
                <th className="px-6 py-4">Horímetro</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {loading ? (
                [...Array(3)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="px-6 py-4"><div className="h-4 bg-slate-700 rounded w-8" /></td>
                    <td className="px-6 py-4"><div className="h-4 bg-slate-700 rounded w-28" /></td>
                    <td className="px-6 py-4"><div className="h-4 bg-slate-700 rounded w-16" /></td>
                    <td className="px-6 py-4"><div className="h-4 bg-slate-700 rounded w-24" /></td>
                    <td className="px-6 py-4"><div className="h-4 bg-slate-700 rounded w-20" /></td>
                  </tr>
                ))
              ) : equipamentos.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-400">
                    Nenhum equipamento cadastrado. Clique em "Novo Equipamento" para começar.
                  </td>
                </tr>
              ) : (
                equipamentos.map((eq) => (
                  <tr key={eq.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 text-slate-500 font-mono text-sm">#{eq.id}</td>
                    <td className="px-6 py-4 font-bold text-white">{eq.numero_serie}</td>
                    <td className="px-6 py-4 text-slate-300">{eq.horimetro_atual} h</td>
                    <td className="px-6 py-4"><StatusBadge status={eq.status} /></td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/equipamentos/${eq.id}/visao360`)}
                          className="p-2 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition"
                          title="Visão 360°"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openEdit(eq)}
                          className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition"
                          title="Editar"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => openStatus(eq)}
                          className="p-2 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition"
                          title="Alterar Status"
                        >
                          <RefreshCw className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Criar/Editar */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editingEquip ? 'Editar Equipamento' : 'Novo Equipamento'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-400 mb-1.5">Número de Série *</label>
            <input
              type="text"
              value={form.numero_serie}
              onChange={(e) => setForm({ ...form, numero_serie: e.target.value })}
              placeholder="Ex: EMP-A-101"
              required
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-400 mb-1.5">Horímetro Atual</label>
            <input
              type="number"
              value={form.horimetro_atual}
              onChange={(e) => setForm({ ...form, horimetro_atual: Number(e.target.value) })}
              min={0}
              step={0.1}
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-xl transition shadow-lg shadow-indigo-500/20"
          >
            {submitting ? 'Salvando...' : editingEquip ? 'Atualizar' : 'Cadastrar'}
          </button>
        </form>
      </Modal>

      {/* Modal Status */}
      <Modal
        open={showStatusModal}
        onClose={() => setShowStatusModal(false)}
        title={`Alterar Status · ${statusEquip?.numero_serie || ''}`}
      >
        <form onSubmit={handleStatusSubmit} className="space-y-5">
          <div className="space-y-3">
            {STATUS_OPTIONS.map((s) => (
              <label
                key={s}
                className={`flex items-center gap-3 p-4 rounded-xl border cursor-pointer transition ${
                  statusForm === s
                    ? 'bg-indigo-500/15 border-indigo-500/40 text-white'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                }`}
              >
                <input
                  type="radio"
                  name="status"
                  value={s}
                  checked={statusForm === s}
                  onChange={() => setStatusForm(s)}
                  className="sr-only"
                />
                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                  statusForm === s ? 'border-indigo-400' : 'border-slate-600'
                }`}>
                  {statusForm === s && <div className="w-2.5 h-2.5 rounded-full bg-indigo-400" />}
                </div>
                <span className="font-bold">{s}</span>
              </label>
            ))}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-xl transition shadow-lg shadow-indigo-500/20"
          >
            {submitting ? 'Atualizando...' : 'Confirmar'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
