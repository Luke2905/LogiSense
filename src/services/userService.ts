import { managementApi as api } from './api';
import type { Usuario, UsuarioPerfil, PerfilData } from '../types/auth';

export interface UsuarioData {
  id?: string;
  nome: string;
  email: string;
  password?: string;
  ativo?: boolean;
  perfil?: string;
  idPerfil?: string;
  situacao?: string;
}

export interface UsuarioResponse extends Usuario {
  idPerfil?: string;
  perfil?: string;
  situacao?: 'Ativo' | 'Inativo';
}

// ==================== USUÁRIOS ====================

/**
 * Lista todos os usuários cadastrados
 */
export const getUsuarios = async (): Promise<UsuarioResponse[]> => {
  try {
    const response = await api.get('/usuarios/usuarios');
    return response.data || [];
  } catch (error) {
    console.error('Erro ao buscar usuários:', error);
    throw error;
  }
};

/**
 * Busca um usuário específico pelo ID
 */
export const getUsuarioById = async (id: string): Promise<UsuarioResponse> => {
  try {
    const response = await api.get(`/usuarios/busca-user/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Erro ao buscar usuário ${id}:`, error);
    throw error;
  }
};

/**
 * Cria um novo usuário
 * Nota: A senha deve ser informada no cadastro
 */
export const createUsuario = async (data: UsuarioData): Promise<UsuarioResponse> => {
  try {
    if (!data.password) {
      throw new Error('Senha é obrigatória para cadastro de novo usuário');
    }

    // 1. Cria o usuário
    const userResp = await api.post('/usuarios/criarUser', {
      nome: data.nome,
      email: data.email,
      senha: data.password,
    });

    const createdUser: UsuarioResponse = userResp.data;

    // 2. Vincula o perfil (se informado)
    if (data.idPerfil && createdUser.id) {
      try {
        await vinculaPerfil(createdUser.id, data.idPerfil);
        createdUser.idPerfil = data.idPerfil;
      } catch (e) {
        console.warn('Aviso: Usuário criado, mas erro ao vincular perfil:', e);
        // Continua mesmo com erro - o usuário foi criado
      }
    }

    return createdUser;
  } catch (error) {
    console.error('Erro ao criar usuário:', error);
    throw error;
  }
};

/**
 * Atualiza informações de um usuário existente
 * A senha é opcional - se não informada, mantém a anterior
 */
export const updateUsuario = async (
  id: string,
  data: UsuarioData
): Promise<UsuarioResponse> => {
  try {
    const payload: any = {
      nome: data.nome,
      email: data.email,
    };

    // Inclui senha apenas se foi informada
    if (data.password && data.password.trim() !== '') {
      payload.senha = data.password;
    }

    // Inclui perfil se informado
    if (data.idPerfil) {
      payload.idPerfil = data.idPerfil;
    }

    const response = await api.put(`/usuarios/alterarUser/${id}`, payload);
    return response.data;
  } catch (error) {
    console.error(`Erro ao atualizar usuário ${id}:`, error);
    throw error;
  }
};

/**
 * Deleta um usuário permanentemente
 */
export const deleteUsuario = async (id: string): Promise<void> => {
  try {
    await api.delete(`/usuarios/deletarUser/${id}`);
  } catch (error) {
    console.error(`Erro ao deletar usuário ${id}:`, error);
    throw error;
  }
};

/**
 * Ativa um usuário inativo
 */
export const ativarUsuario = async (id: string): Promise<UsuarioResponse> => {
  try {
    const response = await api.put(`/usuarios/ativarUser/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Erro ao ativar usuário ${id}:`, error);
    throw error;
  }
};

/**
 * Inativa um usuário ativo
 */
export const inativarUsuario = async (id: string): Promise<UsuarioResponse> => {
  try {
    const response = await api.put(`/usuarios/inativarUser/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Erro ao inativar usuário ${id}:`, error);
    throw error;
  }
};

// ==================== PERFIS ====================

/**
 * Lista todos os perfis disponíveis
 */
export const getPerfis = async (): Promise<PerfilData[]> => {
  try {
    const response = await api.get('/perfil/perfis');
    return response.data || [];
  } catch (error) {
    console.error('Erro ao buscar perfis:', error);
    throw error;
  }
};

// ==================== VÍNCULO USUÁRIO-PERFIL ====================

/**
 * Vincula um perfil a um usuário
 * Cria o vínculo usuário-perfil e ativa o acesso
 */
export const vinculaPerfil = async (
  idUsuario: string,
  idPerfil: string
): Promise<UsuarioPerfil> => {
  try {
    const response = await api.post('/usuarios/acessoUser', {
      idUsuario,
      idPerfil,
    });
    return response.data;
  } catch (error) {
    console.error(
      `Erro ao vincular perfil ${idPerfil} ao usuário ${idUsuario}:`,
      error
    );
    throw error;
  }
};

// ==================== HELPERS ====================

/**
 * Helper para alternar status de um usuário (ativo/inativo)
 */
export const toggleUsuarioStatus = async (
  usuario: UsuarioResponse
): Promise<UsuarioResponse> => {
  if (!usuario.id) {
    throw new Error('ID do usuário não disponível');
  }

  if (usuario.situacao === 'Ativo') {
    return inativarUsuario(usuario.id);
  } else {
    return ativarUsuario(usuario.id);
  }
};

/**
 * Helper para encontrar perfil por ID na lista
 */
export const encontrarPerfilPorId = (
  perfis: PerfilData[],
  id: string
): PerfilData | undefined => {
  return perfis.find((p) => p.id === id);
};

/**
 * Helper para encontrar ID do perfil por nome
 */
export const encontrarPerfilIdPorNome = (
  perfis: PerfilData[],
  nome: string
): string | undefined => {
  const perfil = perfis.find((p) => p.nome === nome);
  return perfil?.id;
};
