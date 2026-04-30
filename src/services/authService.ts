import axios from 'axios';
import { AUTH_STORAGE_KEYS } from '../constants/auth';
import type { LoginResponse, Usuario } from '../types/auth';

const managementBaseUrl = import.meta.env.VITE_API_URL_MANAGEMENT;

if (!managementBaseUrl) {
  throw new Error('A variável VITE_API_URL_MANAGEMENT não foi definida no .env.');
}

// Configuração da instância para centralizar a URL do backend
const api = axios.create({
  baseURL: managementBaseUrl,
});

export async function loginUser(email: string, senha: string): Promise<LoginResponse> {
  // Chamada direta ao endpoint configurado
  const res = await api.post<LoginResponse>('/login', { email, senha });
  return res.data;
}

export function getStoredToken(): string | null {
  return localStorage.getItem(AUTH_STORAGE_KEYS.TOKEN);
}

export function getStoredUsuario(): Usuario | null {
  const raw = localStorage.getItem(AUTH_STORAGE_KEYS.USER);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as Usuario;
  } catch {
    return null;
  }
}

export function persistAuth(token: string, usuario: Usuario): void {
  localStorage.setItem(AUTH_STORAGE_KEYS.TOKEN, token);
  localStorage.setItem(AUTH_STORAGE_KEYS.USER, JSON.stringify(usuario));
}

export function clearAuth(): void {
  localStorage.removeItem(AUTH_STORAGE_KEYS.TOKEN);
  localStorage.removeItem(AUTH_STORAGE_KEYS.USER);
}
