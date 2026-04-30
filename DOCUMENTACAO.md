# Documentação Técnica — logisense-app

## Estrutura do Projeto

```
logisense-app/
├── index.html               # SEO + Google Font Inter
├── vite.config.ts           # Proxy /api → localhost:3000, /login → localhost:3000
├── tailwind.config.js       # Animações customizadas
├── src/
│   ├── main.tsx             # Entry point com BrowserRouter
│   ├── App.tsx              # Auth guard + rotas protegidas
│   ├── types.ts             # Interfaces TypeScript
│   ├── index.css            # Tailwind + glassmorphism utilities
│   ├── services/
│   │   └── api.ts           # Axios com JWT interceptor
│   ├── components/
│   │   ├── Layout.tsx       # Sidebar colapsável + user info + logout
│   │   └── ui/
│   │       ├── Modal.tsx
│   │       ├── StatusBadge.tsx
│   │       ├── SkeletonCard.tsx
│   │       └── HealthScoreBar.tsx
│   ├── pages/
│   │   ├── LoginPage.tsx         # POST /login → JWT
│   │   ├── DashboardPage.tsx     # GET /dashboard → KPIs + gauge
│   │   ├── EquipamentosPage.tsx  # CRUD completo
│   │   ├── OrdensServicoPage.tsx # Listar + Abrir + Concluir
│   │   ├── ChecklistPage.tsx     # Wizard 3 etapas + histórico
│   │   └── ItensChecklistPage.tsx # CRUD por categoria
```

---

## Páginas

| Página                | Rota                                 | Endpoints da API                       |
|---------------------- |--------------------------------------|----------------------------------------|
| Login                 | `/login`                             | `POST /login`                          |
| Dashboard             | `/`                                  | `GET /dashboard`                       |
| Equipamentos          | `/equipamentos`                      | `GET/POST/PUT/PATCH /equipamentos/*`   |
| Ordens de Serviço     | `/ordens-servico`                    | `GET/POST/PUT /ordens-servico/*`       |
| Checklist Diário      | `/checklist`                         | `GET/POST /checklist-diario/*`         |
| Itens Checklist       | `/itens-checklist`                   | `GET/POST/PUT/DELETE /itens-checklist/*`|
| Visão 360 Equipamento | `/equipamentos/:id/visao360`         | `GET /equipamentos/:id`, `GET /ordens-servico/equipamento/:id`, `GET /checklist-diario/equipamento/:id` |

---

## Componentes

- **Layout.tsx**: Sidebar, navegação, info do usuário, logout.
- **MetricasCard.tsx**: Card de métricas (MTBF, MTTR, OEE, etc).
- **charts/**: Gráficos avançados (trend, utilização, heatmap, críticos) usando Visx.
- **ui/**: Modal, StatusBadge, SkeletonCard, HealthScoreBar.
- **administracao/**: FormCadastroUsuario, ListaUsuarios (gestão de usuários).

---

## Serviços

- **api.ts**: Instância Axios com interceptor JWT. Centraliza requisições.
- **authService.ts**: Lógica de autenticação (login, persistência, logout).
- **userService.ts**: Operações de usuário (CRUD).
- **metricsService.ts**: Cálculo de métricas, chamadas para endpoints de equipamento, ordens e checklist, geração de dados para gráficos.

---

## Contexto

- **AuthContext.tsx**: Contexto global de autenticação. Guarda token, usuário, login/logout, proteção de rotas.

---

## Tipos

- **types.ts**: Interfaces principais (Equipamento, OrdemServico, ItemChecklist, ChecklistDiario, DashboardResumo, Visao360Equipamento, MetricasEquipamento, gráficos).
- **types/auth.ts**: Tipos de autenticação (Perfil, Usuario, LoginResponse, AuthContextType).

---

## Fluxo de Autenticação

1. Usuário acessa o app → `App.tsx` verifica token.
2. Sem token → exibe `LoginPage`.
3. API retorna `{ token, usuario }` → salva no localStorage.
4. Todas as requisições via `api.ts` enviam `Authorization: Bearer {token}`.
5. Em caso de 401 → limpa token e redireciona para login.

---

## Rotas

- Definidas em `AppRoutes.tsx` usando react-router-dom.
- Proteção por perfil (ADMIN, GERENCIA, OPERADOR).
- Rotas principais: `/`, `/login`, `/equipamentos`, `/ordens-servico`, `/checklist`, `/itens-checklist`, `/usuarios`, `/equipamentos/:equipamentoId/visao360`.

---

## Principais Endpoints

- **Equipamentos**: `/equipamentos/listar`, `/equipamentos/:id`
- **Ordens de Serviço**: `/ordens-servico`, `/ordens-servico/equipamento/:equipamentoId`
- **Checklist Diário**: `/checklist-diario/lista-checklist`, `/checklist-diario/equipamento/:equipamentoId`
- **Dashboard**: `/dashboard`
- **Itens Checklist**: `/itens-checklist`

---

## Observações

- O projeto usa Tailwind para estilos e animações.
- Os gráficos são renderizados com Visx (D3 wrapper).
- O layout é glassmorphism, responsivo e moderno.
- O código é modular, com separação clara entre páginas, componentes, serviços e tipos.
- O walkthrough.md traz exemplos de fluxo, estrutura e screenshots.

---

Se quiser documentação de um arquivo específico, exemplos de props, ou fluxos detalhados de alguma página, só pedir!
