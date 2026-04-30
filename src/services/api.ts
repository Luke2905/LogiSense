import axios, { AxiosInstance } from 'axios';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { AUTH_EVENTS, AUTH_STORAGE_KEYS } from '../constants/auth';
import { clearAuth } from './authService';

const MySwal = withReactContent(Swal);
const managementBaseUrl = import.meta.env.VITE_API_URL_MANAGEMENT;
const logisenseBaseUrl = import.meta.env.VITE_API_URL_LOGISENSE;

if (!managementBaseUrl) {
  throw new Error('A variável VITE_API_URL_MANAGEMENT não foi definida no .env.');
}

if (!logisenseBaseUrl) {
  throw new Error('A variável VITE_API_URL_LOGISENSE não foi definida no .env.');
}

const configureInterceptors = (instance: AxiosInstance) => {
  // Interceptor de request - adiciona token
  instance.interceptors.request.use((config) => {
    const token = localStorage.getItem(AUTH_STORAGE_KEYS.TOKEN);

    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });

  // Interceptor de response - trata erros
  instance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        clearAuth();

        // Usa SweetAlert2 similar ao APP-Inovacao-amino
        MySwal.fire(
          'Desconectado',
          'Sua sessão expirou. Por favor, realize o login novamente.',
          'warning'
        );

        window.dispatchEvent(new Event(AUTH_EVENTS.UNAUTHORIZED));
        window.location.href = '/#/login';
      }

      return Promise.reject(error);
    }
  );
};

// API raiz (para usuários, perfis, gerenciamento no amino)
export const managementApi = axios.create({
  baseURL: managementBaseUrl,
  timeout: 15000,
});

// API focada nos endpoints do logisense
const api = axios.create({
  baseURL: logisenseBaseUrl,
  timeout: 15000,
});

configureInterceptors(managementApi);
configureInterceptors(api);

export default api;
