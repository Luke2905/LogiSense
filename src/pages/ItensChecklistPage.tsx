import { useEffect, useState } from 'react';
import { ListChecks, Plus, Pencil, Trash2, AlertTriangle } from 'lucide-react';
import api from '../services/api';
import { ItemChecklist } from '../types';
import Modal from '../components/ui/Modal';

export default function ItensChecklistPage() {
  const [itens, setItens] = useState<ItemChecklist[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<ItemChecklist | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [form, setForm] = useState({ descricao: '', categoria: 'GERAL', peso_penalidade: 10 });

  useEffect(() => { loadItens(); }, []);

  async function loadItens() {
    try {
      setLoading(true);
      const res = await api.get('/itens-checklist');
      setItens(res.data);
    } catch {
      setMsg({ type: 'err', text: 'Falha ao carregar itens.' });
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditing(null);
    setForm({ descricao: '', categoria: 'GERAL', peso_penalidade: 10 });
    setShowModal(true);
    setMsg(null);
  }

  function openEdit(item: ItemChecklist) {
    setEditing(item);
    setForm({
      descricao: item.descricao,
      categoria: item.categoria,
      peso_penalidade: item.peso_penalidade,
    });
    setShowModal(true);
    setMsg(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setMsg(null);
    try {
      if (editing) {
        await api.put(`/itens-checklist/${editing.id}`, form);
        setMsg({ type: 'ok', text: 'Item atualizado com sucesso!' });
      } else {
        await api.post('/itens-checklist', form);
        setMsg({ type: 'ok', text: 'Item criado com sucesso!' });
      }
      setShowModal(false);
      loadItens();
    } catch (err: any) {
      setMsg({ type: 'err', text: err.response?.data?.erro || 'Erro ao salvar.' });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(item: ItemChecklist) {
    if (!confirm(`Deseja remover o item "${item.descricao}"?`)) return;
    setMsg(null);
    try {
      await api.delete(`/itens-checklist/${item.id}`);
      setMsg({ type: 'ok', text: 'Item removido.' });
      loadItens();
    } catch (err: any) {
      setMsg({ type: 'err', text: err.response?.data?.erro || 'Erro ao remover.' });
    }
  }

  // Group items by category
  const categorias = [...new Set(itens.map(i => i.categoria))];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <ListChecks className="w-5 h-5 text-white" />
            </div>
            Itens do Checklist
          </h1>
          <p className="text-slate-400 mt-1">Gerencie os itens de inspeção e seus pesos de penalidade</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl transition shadow-lg shadow-indigo-500/20"
        >
          <Plus className="w-4 h-4" /> Novo Item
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

      {/* Items by Category */}
      {loading ? (
        <div className="glass rounded-2xl p-6 animate-pulse space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex justify-between">
              <div className="h-4 bg-slate-700 rounded w-1/2" />
              <div className="h-4 bg-slate-700 rounded w-16" />
            </div>
          ))}
        </div>
      ) : itens.length === 0 ? (
        <div className="glass rounded-2xl p-12 text-center">
          <ListChecks className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-300 mb-1">Nenhum item cadastrado</h3>
          <p className="text-slate-500 text-sm">Clique em "Novo Item" para criar seu primeiro item de inspeção.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {categorias.map(cat => (
            <div key={cat} className="glass rounded-2xl overflow-hidden">
              <div className="px-6 py-3 border-b border-slate-800 bg-slate-800/50">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">{cat}</h3>
              </div>
              <div className="divide-y divide-slate-800/50">
                {itens.filter(i => i.categoria === cat).map(item => (
                  <div key={item.id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-800/30 transition-colors">
                    <div className="flex-1">
                      <p className="font-medium text-white">{item.descricao}</p>
                      <p className="text-xs text-slate-500 mt-0.5">ID #{item.id}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right mr-4">
                        <p className="text-xs text-slate-500 font-bold uppercase">Penalidade</p>
                        <p className="text-lg font-black text-amber-400">-{item.peso_penalidade}</p>
                      </div>
                      <button
                        onClick={() => openEdit(item)}
                        className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition"
                        title="Editar"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item)}
                        className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition"
                        title="Excluir"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Criar/Editar */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title={editing ? 'Editar Item' : 'Novo Item'}>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-slate-400 mb-1.5">Descrição *</label>
            <input
              type="text"
              value={form.descricao}
              onChange={(e) => setForm({ ...form, descricao: e.target.value })}
              placeholder="Ex: Sistema de Freios"
              required
              className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-indigo-500 outline-none transition"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-400 mb-1.5">Categoria</label>
              <input
                type="text"
                value={form.categoria}
                onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                placeholder="GERAL"
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:border-indigo-500 outline-none transition"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-400 mb-1.5">Peso Penalidade *</label>
              <input
                type="number"
                value={form.peso_penalidade}
                onChange={(e) => setForm({ ...form, peso_penalidade: Number(e.target.value) })}
                min={1}
                max={100}
                required
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white focus:border-indigo-500 outline-none transition"
              />
            </div>
          </div>
          <p className="text-xs text-slate-500">
            O peso de penalidade é subtraído do Health Score (100) quando o item é marcado como "Não Conforme".
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold rounded-xl transition shadow-lg shadow-indigo-500/20"
          >
            {submitting ? 'Salvando...' : editing ? 'Atualizar' : 'Cadastrar'}
          </button>
        </form>
      </Modal>
    </div>
  );
}
