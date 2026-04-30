import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import { Eye, EyeOff, X } from 'lucide-react';
import { createUsuario, updateUsuario } from '../../services/userService';
import type { UsuarioResponse } from '../../services/userService';
import type { PerfilData } from '../../types/auth';

const MySwal = withReactContent(Swal);

interface FormCadastroUsuarioProps {
  show: boolean;
  onHide: () => void;
  onSuccess: () => void;
  usuarioParaEditar?: UsuarioResponse | null;
  perfis: PerfilData[];
}

export default function FormCadastroUsuario({
  show,
  onHide,
  onSuccess,
  usuarioParaEditar,
  perfis,
}: FormCadastroUsuarioProps) {
  const isEditMode = !!usuarioParaEditar;

  const [form, setForm] = useState({
    nome: '',
    email: '',
    password: '',
    confPassword: '',
    idPerfil: '',
  });

  const [validated, setValidated] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfPassword, setShowConfPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Preenche form ao editar
  useEffect(() => {
    if (isEditMode && usuarioParaEditar) {
      setForm({
        nome: usuarioParaEditar.nome,
        email: usuarioParaEditar.email,
        password: '',
        confPassword: '',
        idPerfil: usuarioParaEditar.idPerfil || '',
      });
    } else {
      setForm({
        nome: '',
        email: '',
        password: '',
        confPassword: '',
        idPerfil: '',
      });
    }
    setValidated(false);
  }, [isEditMode, usuarioParaEditar, show]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = (): boolean => {
    // Validações básicas
    if (!form.nome.trim()) {
      MySwal.fire('Validação', 'Nome é obrigatório', 'warning');
      return false;
    }

    if (!form.email.trim()) {
      MySwal.fire('Validação', 'Email é obrigatório', 'warning');
      return false;
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      MySwal.fire('Validação', 'Email inválido', 'warning');
      return false;
    }

    if (!form.idPerfil) {
      MySwal.fire('Validação', 'Selecione um perfil', 'warning');
      return false;
    }

    // Validação de senha
    if (!isEditMode) {
      // Novo usuário - senha obrigatória
      if (!form.password) {
        MySwal.fire('Validação', 'Senha é obrigatória para novo usuário', 'warning');
        return false;
      }
      if (form.password.length < 6) {
        MySwal.fire('Validação', 'Senha deve ter no mínimo 6 caracteres', 'warning');
        return false;
      }
    } else {
      // Edição - senha opcional, mas se informada deve ter 6+ caracteres
      if (form.password && form.password.length < 6) {
        MySwal.fire('Validação', 'Senha deve ter no mínimo 6 caracteres', 'warning');
        return false;
      }
    }

    // Validar confirmação de senha (se senha foi informada)
    if (form.password) {
      if (!form.confPassword) {
        MySwal.fire('Validação', 'Confirme a senha', 'warning');
        return false;
      }
      if (form.password !== form.confPassword) {
        MySwal.fire('Validação', 'As senhas não conferem', 'error');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      setValidated(true);
      return;
    }

    try {
      setLoading(true);

      const payload = {
        nome: form.nome.trim(),
        email: form.email.trim(),
        idPerfil: form.idPerfil,
        password: form.password || undefined,
      };

      if (isEditMode && usuarioParaEditar?.id) {
        // Editar
        await updateUsuario(usuarioParaEditar.id, payload);
        MySwal.fire(
          'Sucesso',
          `Usuário ${form.nome} foi atualizado com sucesso!`,
          'success'
        );
      } else {
        // Criar
        const data = await createUsuario(payload);
        MySwal.fire(
          'Sucesso',
          `O usuário ${data.nome} foi cadastrado com sucesso!`,
          'success'
        );
      }

      onSuccess();
      onHide();
    } catch (err: any) {
      console.error('Erro ao salvar usuário:', err);
      const mensagem = err.response?.data?.error || 'Não foi possível salvar o usuário.';
      MySwal.fire('Erro', mensagem, 'error');
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: -30 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: -30 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-800 to-slate-900">
          <h3 className="text-xl font-bold text-white">
            {isEditMode ? 'Editar Usuário' : 'Cadastro de Usuário'}
          </h3>
          <button
            onClick={onHide}
            disabled={loading}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
          {/* Nome */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Nome <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="nome"
              placeholder="Nome do usuário"
              value={form.nome}
              onChange={handleChange}
              className={`w-full bg-slate-950 border rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
                validated && !form.nome ? 'border-red-500' : 'border-slate-800'
              }`}
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              placeholder="email@exemplo.com"
              value={form.email}
              onChange={handleChange}
              className={`w-full bg-slate-950 border rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
                validated && !form.email ? 'border-red-500' : 'border-slate-800'
              }`}
            />
          </div>

          {/* Perfil */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Perfil <span className="text-red-500">*</span>
            </label>
            <select
              name="idPerfil"
              value={form.idPerfil}
              onChange={handleChange}
              className={`w-full bg-slate-950 border rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${
                validated && !form.idPerfil ? 'border-red-500' : 'border-slate-800'
              }`}
            >
              <option value="">Selecione um perfil...</option>
              {perfis.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </select>
          </div>

          {/* Senha */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Senha
              {!isEditMode && <span className="text-red-500">*</span>}
              {isEditMode && <span className="text-slate-500 text-xs"> (Deixe em branco para manter)</span>}
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder={isEditMode ? 'Deixe em branco para manter' : 'Sua senha...'}
                value={form.password}
                onChange={handleChange}
                minLength={6}
                autoComplete="new-password"
                className={`w-full bg-slate-950 border rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition pr-10 ${
                  validated && !isEditMode && !form.password
                    ? 'border-red-500'
                    : 'border-slate-800'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Confirmação de Senha */}
          {form.password && (
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Confirmação de Senha <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type={showConfPassword ? 'text' : 'password'}
                  name="confPassword"
                  placeholder="Confirme a senha..."
                  value={form.confPassword}
                  onChange={handleChange}
                  minLength={6}
                  autoComplete="new-password"
                  className={`w-full bg-slate-950 border rounded-lg px-4 py-2.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition pr-10 ${
                    form.password !== form.confPassword && form.confPassword
                      ? 'border-red-500'
                      : 'border-slate-800'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfPassword(!showConfPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition"
                >
                  {showConfPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {form.password &&
                form.confPassword &&
                form.password !== form.confPassword && (
                  <small className="text-red-500 block mt-1">As senhas não conferem.</small>
                )}
            </div>
          )}

          {/* Botões */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800 mt-6">
            <button
              type="button"
              onClick={onHide}
              disabled={loading}
              className="px-4 py-2 text-slate-400 hover:text-white hover:bg-slate-800 font-medium rounded-lg transition disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-lg transition shadow-lg shadow-indigo-500/20"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-indigo-300 border-t-white rounded-full animate-spin" />
                  Salvando...
                </>
              ) : (
                <span>{isEditMode ? 'Atualizar' : 'Enviar'}</span>
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
