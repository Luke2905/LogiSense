# Reestruturação da Parte de Usuários - Implementação

## Resumo das Mudanças

Baseado na arquitetura da API-amino, foi realizada uma completa reestruturação da parte de gestão de usuários do LogiSense. As melhorias focam em separação de responsabilidades, validação robusta, e melhor gerenciamento de estado.

---

## 📁 Arquivos Criados

### 1. **`src/hooks/useUsuarios.ts`** (Novo)
Custom hook React para gerenciar estado de usuários
- Estado centralizado (usuários, perfis, loading, error)
- Métodos para CRUD: `createNewUsuario`, `updateExistingUsuario`, `toggleStatus`, `removeUsuario`
- Auto-carregamento de dados no mount
- Tratamento de erros integrado

### 2. **`src/constants/users.ts`** (Novo)
Constantes reutilizáveis para usuários e perfis
- Status: `ACTIVE`, `INACTIVE`
- Tipos de perfis: `ADMIN`, `GERENCIA`, `OPERADOR`
- Validações: min/max length, regex
- Mensagens de erro padronizadas
- Permissões por tipo de perfil

### 3. **`src/utils/userValidation.ts`** (Novo)
Funções de validação reutilizáveis
- `validateEmail()` - Valida formato de email
- `validateName()` - Valida nome (3-100 caracteres)
- `validatePassword()` - Valida força da senha
- `validatePerfil()` - Valida seleção de perfil
- `validateUsuario()` - Validação completa de usuário
- `errorsToMessage()` - Converte erros em mensagem legível

---

## 📝 Arquivos Modificados

### 1. **`src/types/auth.ts`**
**Antes:** Tipos básicos, ID numérico
**Depois:** 
- ID do usuário agora é `string` (UUID)
- Adicionado campo `ativo: boolean`
- Adicionado campo `situacao?: 'Ativo' | 'Inativo'`
- Novo tipo `UsuarioPerfil` para vínculo usuário-perfil
- Novo tipo `PerfilData` movido do service
- Melhor documentação de tipos

### 2. **`src/services/userService.ts`**
**Reorganizado completamente:**

#### Interfaces estruturadas:
```typescript
interface UsuarioData { nome, email, password, ativo, perfil, idPerfil, situacao }
interface UsuarioResponse extends Usuario
interface PerfilData { id, nome, descricao }
```

#### Métodos de Usuários:
- `getUsuarios()` - Lista todos
- `getUsuarioById(id)` - Busca pelo ID
- `createUsuario(data)` - Cria novo
- `updateUsuario(id, data)` - Atualiza existente
- `deleteUsuario(id)` - Deleta
- `ativarUsuario(id)` - Ativa
- `inativarUsuario(id)` - Inativa

#### Métodos de Perfis:
- `getPerfis()` - Lista todos os perfis
- `vinculaPerfil(idUsuario, idPerfil)` - Cria vínculo

#### Helpers:
- `toggleUsuarioStatus(usuario)` - Alterna status
- `encontrarPerfilPorId()` - Busca perfil por ID
- `encontrarPerfilIdPorNome()` - Busca ID por nome

### 3. **`src/pages/UsuariosPage.tsx`**
**Refatoração completa:**

#### Melhorias estruturais:
- Usa o novo hook `useUsuarios`
- Extraiu componente `UsuarioModal` separado
- Melhor separação de responsabilidades
- Validação integrada de formulário

#### Funcionalidades novas:
- ✅ Botão para deletar usuário
- ✅ Confirmação antes de deletar
- ✅ Validação de campos com mensagens específicas
- ✅ Tratamento de erros global e de formulário
- ✅ Spinloader durante salvamento
- ✅ Melhor UX com bordas de erro em tempo real

#### Componentes:
1. **UsuariosPage** - Página principal com tabela
2. **UsuarioModal** - Modal reutilizável para criar/editar

---

## 🔄 Fluxo de Dados

```
UsuariosPage (UI)
    ↓
useUsuarios hook (State Management)
    ↓
userService (API Calls)
    ↓
API-amino (Backend)
```

---

## 🛡️ Validações Implementadas

| Campo | Validação |
|-------|-----------|
| Nome | 3-100 caracteres, obrigatório |
| Email | Formato válido, obrigatório |
| Senha | 6-50 caracteres, obrigatória no cadastro |
| Perfil | Seleção obrigatória |

---

## 🎯 Endpoints da API Utilizados

| Método | Rota | Função |
|--------|------|--------|
| GET | `/usuarios/usuarios` | Listar usuários |
| GET | `/usuarios/busca-user/:id` | Buscar por ID |
| POST | `/usuarios/criarUser` | Criar novo |
| PUT | `/usuarios/alterarUser/:id` | Atualizar |
| DELETE | `/usuarios/deletarUser/:id` | Deletar |
| PUT | `/usuarios/ativarUser/:id` | Ativar |
| PUT | `/usuarios/inativarUser/:id` | Inativar |
| POST | `/usuarios/acessoUser` | Vincular perfil |
| GET | `/perfis/perfis` | Listar perfis |

---

## 📊 Estrutura do Tipo Usuario

```typescript
{
  id: string (UUID),
  nome: string,
  email: string,
  ativo: boolean,
  situacao?: 'Ativo' | 'Inativo',
  perfil?: string (nome do perfil),
  idPerfil?: string,
  password?: string (apenas em operações),
  createdAt?: string,
  updatedAt?: string
}
```

---

## ✨ Benefícios da Reestruturação

1. **Separação de Responsabilidades**
   - Hook para gerenciamento de estado
   - Service para chamadas à API
   - Utils para validações
   - Componentes focados em UI

2. **Reutilização de Código**
   - Validações compartilhadas entre componentes
   - Constantes centralizadas
   - Helpers para operações comuns

3. **Melhor Manutenibilidade**
   - Código mais limpo e legível
   - Lógica desacoplada
   - Fácil de testar

4. **UX Melhorada**
   - Validações em tempo real
   - Mensagens de erro específicas
   - Confirmações antes de ações destrutivas
   - Loading states adequados

5. **Escalabilidade**
   - Fácil adicionar novos campos ao usuário
   - Simples estender com novos perfis
   - Ready para autenticação avançada

---

## 🔐 Padrão de Autenticação

```typescript
// userService chama a API-amino
// Senha é sempre hasheada no backend (SHA1 -> plan: migrar para BCrypt)
// JWT token retornado com duração de 8 horas
```

---

## 🚀 Próximas Melhorias Sugeridas

1. **Migrações de Segurança**
   - [ ] Remover SHA1, migrar para BCrypt
   - [ ] Implementar refresh tokens
   - [ ] 2FA (Two-Factor Authentication)

2. **Features Adicionais**
   - [ ] Busca/filtro de usuários
   - [ ] Paginação
   - [ ] Ordenação de coluna
   - [ ] Exportar usuários para CSV
   - [ ] Acesso em lote

3. **Melhorias de UX**
   - [ ] Toast notifications para ações
   - [ ] Undo para deletar
   - [ ] Temas dark/light para modal
   - [ ] Atalhos de teclado (Esc para fechar)

4. **Performance**
   - [ ] Cache de perfis
   - [ ] Lazy loading da tabela
   - [ ] Virtualização para grandes listas

---

## 📚 Como Usar

### Importar o Hook
```typescript
import { useUsuarios } from '../hooks/useUsuarios';

export default function MeuComponente() {
  const { usuarios, perfis, loading, error, createNewUsuario } = useUsuarios();
  
  // Usar os dados e métodos...
}
```

### Importar Validações
```typescript
import { validateUsuario, errorsToMessage } from '../utils/userValidation';

const errors = validateUsuario(formData, true); // true = novo usuário
if (errors.length > 0) {
  alert(errorsToMessage(errors));
}
```

### Usar Service Diretamente
```typescript
import { getUsuarios, createUsuario } from '../services/userService';

const usuarios = await getUsuarios();
const novoUsuario = await createUsuario({ nome, email, password, idPerfil });
```

---

## 🐛 Debug/Troubleshooting

Se encontrar erros, verifique:
1. URL base da API em `.env` (VITE_API_URL_MANAGEMENT)
2. Token JWT no localStorage
3. CORS configurado no backend
4. IDs de perfis corretos antes de vincular
