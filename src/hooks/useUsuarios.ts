import { useState, useEffect, useCallback } from 'react';
import {
  getUsuarios,
  getPerfis,
  createUsuario,
  updateUsuario,
  toggleUsuarioStatus,
  deleteUsuario,
  encontrarPerfilIdPorNome,
  type UsuarioData,
  type UsuarioResponse,
} from '../services/userService';
import type { PerfilData } from '../types/auth';

interface UseUsuariosState {
  usuarios: UsuarioResponse[];
  perfis: PerfilData[];
  loading: boolean;
  error: string | null;
}

interface UseUsuariosActions {
  loadData: () => Promise<void>;
  createNewUsuario: (data: UsuarioData) => Promise<void>;
  updateExistingUsuario: (id: string, data: UsuarioData) => Promise<void>;
  toggleStatus: (usuario: UsuarioResponse) => Promise<void>;
  removeUsuario: (id: string) => Promise<void>;
  clearError: () => void;
}

export const useUsuarios = (): UseUsuariosState & UseUsuariosActions => {
  const [state, setState] = useState<UseUsuariosState>({
    usuarios: [],
    perfis: [],
    loading: true,
    error: null,
  });

  // Carrega dados iniciais
  const loadData = useCallback(async () => {
    try {
      setState((prev) => ({ ...prev, loading: true, error: null }));
      const [usersData, perfisData] = await Promise.all([
        getUsuarios(),
        getPerfis(),
      ]);
      setState({
        usuarios: usersData,
        perfis: perfisData,
        loading: false,
        error: null,
      });
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : 'Erro ao carregar dados';
      setState((prev) => ({
        ...prev,
        loading: false,
        error: errorMsg,
      }));
      console.error('Erro ao carregar dados de usuários:', err);
    }
  }, []);

  // Cria novo usuário
  const createNewUsuario = useCallback(
    async (data: UsuarioData) => {
      try {
        setState((prev) => ({ ...prev, error: null }));
        const novoUsuario = await createUsuario(data);
        setState((prev) => ({
          ...prev,
          usuarios: [...prev.usuarios, novoUsuario],
        }));
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : 'Erro ao criar usuário';
        setState((prev) => ({ ...prev, error: errorMsg }));
        throw err;
      }
    },
    []
  );

  // Atualiza usuário existente
  const updateExistingUsuario = useCallback(
    async (id: string, data: UsuarioData) => {
      try {
        setState((prev) => ({ ...prev, error: null }));
        const usuarioAtualizado = await updateUsuario(id, data);
        setState((prev) => ({
          ...prev,
          usuarios: prev.usuarios.map((u) =>
            u.id === id ? { ...u, ...usuarioAtualizado } : u
          ),
        }));
      } catch (err) {
        const errorMsg =
          err instanceof Error ? err.message : 'Erro ao atualizar usuário';
        setState((prev) => ({ ...prev, error: errorMsg }));
        throw err;
      }
    },
    []
  );

  // Alterna status do usuário (ativo/inativo)
  const toggleStatus = useCallback(async (usuario: UsuarioResponse) => {
    try {
      setState((prev) => ({ ...prev, error: null }));
      const usuarioAtualizado = await toggleUsuarioStatus(usuario);
      setState((prev) => ({
        ...prev,
        usuarios: prev.usuarios.map((u) =>
          u.id === usuario.id ? { ...u, ...usuarioAtualizado } : u
        ),
      }));
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : 'Erro ao alterar status';
      setState((prev) => ({ ...prev, error: errorMsg }));
      throw err;
    }
  }, []);

  // Remove usuário
  const removeUsuario = useCallback(async (id: string) => {
    try {
      setState((prev) => ({ ...prev, error: null }));
      await deleteUsuario(id);
      setState((prev) => ({
        ...prev,
        usuarios: prev.usuarios.filter((u) => u.id !== id),
      }));
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : 'Erro ao deletar usuário';
      setState((prev) => ({ ...prev, error: errorMsg }));
      throw err;
    }
  }, []);

  const clearError = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
  }, []);

  // Executa loadData no mount
  useEffect(() => {
    loadData();
  }, [loadData]);

  return {
    ...state,
    loadData,
    createNewUsuario,
    updateExistingUsuario,
    toggleStatus,
    removeUsuario,
    clearError,
  };
};
