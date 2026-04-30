import React, { useState } from 'react';
import { Edit2, Trash2, Power, Shield, ShieldOff, Loader } from 'lucide-react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import {
  toggleUsuarioStatus,
  deleteUsuario,
} from '../../services/userService';
import type { UsuarioResponse } from '../../services/userService';

const MySwal = withReactContent(Swal);

interface ListaUsuariosProps {
  usuarios: UsuarioResponse[];
  loading: boolean;
  onEdit: (usuario: UsuarioResponse) => void;
  onStatusChange: () => void;
  onDelete: () => void;
}

export default function ListaUsuarios({
  usuarios,
  loading,
  onEdit,
  onStatusChange,
  onDelete,
}: ListaUsuariosProps) {
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleToggleStatus = async (usuario: UsuarioResponse) => {
    if (!usuario.id) return;

    try {
      setActionLoading(`toggle-${usuario.id}`);
      await toggleUsuarioStatus(usuario);
      MySwal.fire(
        'Sucesso',
        `Usuário ${usuario.situacao === 'Ativo' ? 'inativado' : 'ativado'} com sucesso`,
        'success'
      );
      onStatusChange();
    } catch (err: any) {
      MySwal.fire('Erro', 'Não foi possível alterar o status', 'error');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (usuario: UsuarioResponse) => {
    if (!usuario.id) return;

    const result = await MySwal.fire({
      title: 'Confirmar exclusão',
      html: `Tem certeza que deseja deletar o usuário <strong>${usuario.nome}</strong>? Esta ação é irreversível.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Sim, deletar',
      cancelButtonText: 'Cancelar',
    });

    if (result.isConfirmed) {
      try {
        setActionLoading(`delete-${usuario.id}`);
        await deleteUsuario(usuario.id);
        MySwal.fire('Deletado!', 'Usuário foi removido com sucesso', 'success');
        onDelete();
      } catch (err: any) {
        const mensagem = err.response?.data?.error || 'Não foi possível deletar o usuário';
        MySwal.fire('Erro', mensagem, 'error');
      } finally {
        setActionLoading(null);
      }
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-800/50 border-b border-slate-800 text-slate-300">
              <th className="py-4 px-6 font-semibold text-sm">Nome</th>
              <th className="py-4 px-6 font-semibold text-sm">Email</th>
              <th className="py-4 px-6 font-semibold text-sm">Perfil</th>
              <th className="py-4 px-6 font-semibold text-sm">Status</th>
              <th className="py-4 px-6 font-semibold text-sm text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50 text-slate-400">
            {loading ? (
              <tr>
                <td colSpan={5} className="py-8 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <Loader className="w-5 h-5 animate-spin" />
                    Carregando usuários...
                  </div>
                </td>
              </tr>
            ) : usuarios.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-500">
                  Nenhum usuário encontrado.
                </td>
              </tr>
            ) : (
              usuarios.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-slate-800/20 transition-colors"
                >
                  <td className="py-4 px-6 text-slate-200 font-medium">{user.nome}</td>
                  <td className="py-4 px-6">{user.email}</td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-700 text-slate-200">
                      {user.perfil || 'Sem Perfil'}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    {user.situacao === 'Ativo' ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-green-400 bg-green-400/10 rounded-lg">
                        <Shield className="w-3 h-3" />
                        Ativo
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold text-red-500 bg-red-500/10 rounded-lg">
                        <ShieldOff className="w-3 h-3" />
                        Inativo
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleToggleStatus(user)}
                        disabled={actionLoading?.startsWith('toggle')}
                        title={
                          user.situacao === 'Ativo'
                            ? 'Inativar Usuário'
                            : 'Ativar Usuário'
                        }
                        className={`p-2 rounded-lg border transition-colors disabled:opacity-50 ${
                          user.situacao === 'Ativo'
                            ? 'border-red-500/20 text-red-400 hover:bg-red-500/10'
                            : 'border-green-500/20 text-green-400 hover:bg-green-500/10'
                        }`}
                      >
                        {actionLoading === `toggle-${user.id}` ? (
                          <Loader className="w-4 h-4 animate-spin" />
                        ) : (
                          <Power className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        onClick={() => onEdit(user)}
                        title="Editar Usuário"
                        className="p-2 border border-indigo-500/20 text-indigo-400 rounded-lg hover:bg-indigo-500/10 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(user)}
                        disabled={actionLoading?.startsWith('delete')}
                        title="Deletar Usuário"
                        className="p-2 border border-orange-500/20 text-orange-400 rounded-lg hover:bg-orange-500/10 transition-colors disabled:opacity-50"
                      >
                        {actionLoading === `delete-${user.id}` ? (
                          <Loader className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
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
  );
}
