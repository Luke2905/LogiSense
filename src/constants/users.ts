/**
 * Constantes relacionadas a Usuários e Perfis
 */

/**
 * Status de usuário
 */
export const USER_STATUS = {
  ACTIVE: 'Ativo',
  INACTIVE: 'Inativo',
} as const;

export type UserStatus = typeof USER_STATUS[keyof typeof USER_STATUS];

/**
 * Tipos de Perfis padrão
 */
export const PERFIS_TYPES = {
  ADMIN: 'ADMIN',
  GERENCIA: 'GERENCIA',
  OPERADOR: 'OPERADOR',
} as const;

export type PerfilType = typeof PERFIS_TYPES[keyof typeof PERFIS_TYPES];

/**
 * Descrições de Perfis
 */
export const PERFIS_DESCRIPTIONS: Record<string, string> = {
  [PERFIS_TYPES.ADMIN]: 'Acesso total ao sistema e configurações administrativas',
  [PERFIS_TYPES.GERENCIA]: 'Acesso a gerenciamento de recursos e relatórios',
  [PERFIS_TYPES.OPERADOR]: 'Acesso básico para operações do dia a dia',
};

/**
 * Validações de Usuário
 */
export const USER_VALIDATION = {
  MIN_NAME_LENGTH: 3,
  MAX_NAME_LENGTH: 100,
  MIN_PASSWORD_LENGTH: 6,
  MAX_PASSWORD_LENGTH: 50,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
} as const;

/**
 * Mensagens de Erro
 */
export const USER_ERRORS = {
  INVALID_EMAIL: 'Email inválido',
  INVALID_NAME: `Nomen deve ter entre ${USER_VALIDATION.MIN_NAME_LENGTH} e ${USER_VALIDATION.MAX_NAME_LENGTH} caracteres`,
  INVALID_PASSWORD: `Senha deve ter entre ${USER_VALIDATION.MIN_PASSWORD_LENGTH} e ${USER_VALIDATION.MAX_PASSWORD_LENGTH} caracteres`,
  USER_NOT_FOUND: 'Usuário não encontrado',
  EMAIL_ALREADY_EXISTS: 'Este email já está cadastrado',
  PROFILE_REQUIRED: 'Perfil é obrigatório',
  GENERIC_ERROR: 'Erro ao processar usuário',
} as const;

/**
 * Permissões relacionadas aos Perfis
 */
export const PERFIS_PERMISSIONS: Record<PerfilType, string[]> = {
  [PERFIS_TYPES.ADMIN]: [
    'usuarios:create',
    'usuarios:read',
    'usuarios:update',
    'usuarios:delete',
    'usuarios:status',
    'perfis:manage',
    'settings:manage',
  ],
  [PERFIS_TYPES.GERENCIA]: [
    'usuarios:read',
    'usuarios:update',
    'relatorios:view',
    'recursos:manage',
  ],
  [PERFIS_TYPES.OPERADOR]: [
    'usuarios:read',
    'relatorios:view',
    'tarefas:execute',
  ],
};
