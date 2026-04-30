import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { AUTH_EVENTS, AUTH_STORAGE_KEYS } from '../constants/auth';
import { 
  clearAuth, 
  getStoredToken, 
  getStoredUsuario, 
  loginUser, 
  persistAuth 
} from '../services/authService';
import type { AuthContextType, Usuario } from '../types/auth';

const AuthContext = createContext<AuthContextType | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [usuario, setUsuario] = useState<Usuario | null>(() => getStoredUsuario());

  const syncFromStorage = useCallback(() => {
    setToken(getStoredToken());
    setUsuario(getStoredUsuario());
  }, []);

  const login = useCallback(async (email: string, senha: string) => {
    try {
      // 1. Chama o serviço de API
      const data = await loginUser(email, senha);
      
      // 2. Persiste fisicamente no Browser
      persistAuth(data.token, data.usuario);
      
      // 3. Atualiza o estado da aplicação (Reatividade)
      setToken(data.token);
      setUsuario(data.usuario);
    } catch (error) {
      // Caso o login falhe, garantimos que não sobrou lixo de sessões anteriores
      clearAuth();
      throw error; // Repassa o erro para a LoginPage tratar o feedback visual
    }
  }, []);

  const logout = useCallback(() => {
    clearAuth();
    setToken(null);
    setUsuario(null);
  }, []);

  // Sincronização entre abas (Multi-tab support)
  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (
        !event.key ||
        event.key === AUTH_STORAGE_KEYS.TOKEN ||
        event.key === AUTH_STORAGE_KEYS.USER
      ) {
        syncFromStorage();
      }
    }

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [syncFromStorage]);

  // Listener para deslogar em caso de erro 401 (Unauthorized) vindo de interceptors
  useEffect(() => {
    function handleUnauthorized() {
      logout();
    }

    window.addEventListener(AUTH_EVENTS.UNAUTHORIZED, handleUnauthorized);
    return () => window.removeEventListener(AUTH_EVENTS.UNAUTHORIZED, handleUnauthorized);
  }, [logout]);

  const value = useMemo<AuthContextType>(() => ({
    isAuthenticated: Boolean(token),
    usuario,
    token,
    login,
    logout,
  }), [token, usuario, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider.');
  }
  return context;
}