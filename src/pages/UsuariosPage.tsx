import { useState } from 'react';
import { Plus, AlertCircle } from 'lucide-react';
import { useUsuarios } from '../hooks/useUsuarios';
import FormCadastroUsuario from '../components/administracao/FormCadastroUsuario';
import ListaUsuarios from '../components/administracao/ListaUsuarios';
import type { UsuarioResponse } from '../services/userService';

export default function UsuariosPage() {
  const {
    usuarios,
    perfis,
    loading,
    error,
    loadData,
  } = useUsuarios();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUsuario, setEditingUsuario] = useState<UsuarioResponse | null>(null);

  // Abre modal para novo usuário
  const handleOpenNewUser = () => {
    setEditingUsuario(null);
    setIsModalOpen(true);
  };

  // Abre modal para editar usuário
  const handleEditUser = (usuario: UsuarioResponse) => {
    setEditingUsuario(usuario);
    setIsModalOpen(true);
  };

  // Fecha modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUsuario(null);
  };

  // Recarrega dados após sucesso
  const handleModalSuccess = () => {
    loadData();
    handleCloseModal();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white uppercase tracking-tight">
            Gerenciamento de Usuários
          </h2>
          <p className="text-slate-400 mt-1">
            Gerencie os acessos, operadores e permissões do sistema.
          </p>
        </div>
        <button
          onClick={handleOpenNewUser}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-lg transition shadow-lg shadow-indigo-500/20"
        >
          <Plus className="w-5 h-5" />
          Novo Usuário
        </button>
      </div>

      {/* Erro Global */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Tabela de Usuários */}
      <ListaUsuarios
        usuarios={usuarios}
        loading={loading}
        onEdit={handleEditUser}
        onStatusChange={loadData}
        onDelete={loadData}
      />

      {/* Modal de Cadastro/Edição */}
      <FormCadastroUsuario
        show={isModalOpen}
        onHide={handleCloseModal}
        onSuccess={handleModalSuccess}
        usuarioParaEditar={editingUsuario}
        perfis={perfis}
      />
    </div>
  );
}
