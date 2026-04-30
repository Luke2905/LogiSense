import { USER_VALIDATION, USER_ERRORS } from '../constants/users';
import type { UsuarioData } from '../services/userService';

export interface ValidationError {
  field: string;
  message: string;
}

/**
 * Valida um email
 */
export const validateEmail = (email: string): ValidationError | null => {
  if (!email || !email.trim()) {
    return { field: 'email', message: 'Email é obrigatório' };
  }

  if (!USER_VALIDATION.EMAIL_REGEX.test(email)) {
    return { field: 'email', message: USER_ERRORS.INVALID_EMAIL };
  }

  return null;
};

/**
 * Valida um nome
 */
export const validateName = (name: string): ValidationError | null => {
  if (!name || !name.trim()) {
    return { field: 'nome', message: 'Nome é obrigatório' };
  }

  if (
    name.length < USER_VALIDATION.MIN_NAME_LENGTH ||
    name.length > USER_VALIDATION.MAX_NAME_LENGTH
  ) {
    return { field: 'nome', message: USER_ERRORS.INVALID_NAME };
  }

  return null;
};

/**
 * Valida uma senha
 */
export const validatePassword = (
  password: string,
  isRequired: boolean = false
): ValidationError | null => {
  if (!password && isRequired) {
    return { field: 'password', message: 'Senha é obrigatória' };
  }

  if (password && password.trim() === '') {
    return { field: 'password', message: 'Senha não pode ser apenas espaços' };
  }

  if (
    password &&
    (password.length < USER_VALIDATION.MIN_PASSWORD_LENGTH ||
      password.length > USER_VALIDATION.MAX_PASSWORD_LENGTH)
  ) {
    return { field: 'password', message: USER_ERRORS.INVALID_PASSWORD };
  }

  return null;
};

/**
 * Valida um perfil
 */
export const validatePerfil = (perfilId: string): ValidationError | null => {
  if (!perfilId || !perfilId.trim()) {
    return { field: 'idPerfil', message: USER_ERRORS.PROFILE_REQUIRED };
  }

  return null;
};

/**
 * Valida dados completos de um usuário
 * @param data Dados do usuário a validar
 * @param isNewUser Se é um novo usuário (requer senha), padrão: false
 * @returns Array de erros encontrados
 */
export const validateUsuario = (
  data: UsuarioData,
  isNewUser: boolean = false
): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Valida nome
  const nameError = validateName(data.nome);
  if (nameError) errors.push(nameError);

  // Valida email
  const emailError = validateEmail(data.email);
  if (emailError) errors.push(emailError);

  // Valida senha
  const passwordError = validatePassword(data.password || '', isNewUser);
  if (passwordError) errors.push(passwordError);

  // Valida perfil
  const perfilError = validatePerfil(data.idPerfil || '');
  if (perfilError) errors.push(perfilError);

  return errors;
};

/**
 * Converte array de erros em uma mensagem única
 */
export const errorsToMessage = (errors: ValidationError[]): string => {
  if (errors.length === 0) return '';
  if (errors.length === 1) return errors[0].message;
  return `Erros encontrados: ${errors.map((e) => e.message).join(', ')}`;
};
