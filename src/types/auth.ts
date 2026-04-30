// ============================
// Auth Types — LogiSense
// ============================

export type Perfil = 'ADMIN' | 'GERENCIA' | 'OPERADOR';

export interface Usuario {
  id: string;
  nome: string;
  email: string;
  password?: string;
  perfil?: string;
  idPerfil?: string;
  ativo: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface UsuarioPerfil {
  id: string;
  idUsuario: string;
  idPerfil: string;
  ativo: boolean;
  dataAlteracao?: string;
}

export interface LoginResponse {
  token: string;
  usuario: Usuario;
}

export interface AuthContextType {
  isAuthenticated: boolean;
  usuario: Usuario | null;
  token: string | null;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => void;
}

export interface PerfilData {
  id: string;
  nome: string;
  descricao?: string;
}
