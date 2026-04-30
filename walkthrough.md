# LogiSense Frontend — Walkthrough

## O que foi construído

Frontend completo para o módulo LogiSense em `C:\WorkSpace\React\logisense-app` (Vite + React + TypeScript + Tailwind + lucide-react), integrado à API existente em `API-amino`.

## Estrutura do Projeto

```
logisense-app/
├── index.html               # SEO + Google Font Inter
├── vite.config.ts           # Proxy /api → localhost:3000, /login → localhost:3000
├── tailwind.config.js       # Animações customizadas
├── src/
│   ├── main.tsx             # Entry point com BrowserRouter
│   ├── App.tsx              # Auth guard + rotas protegidas
│   ├── types.ts             # 7 interfaces TypeScript
│   ├── index.css            # Tailwind + glassmorphism utilities
│   ├── services/
│   │   └── api.ts           # Axios com JWT interceptor
│   ├── components/
│   │   ├── Layout.tsx       # Sidebar colapsável + user info + logout
│   │   └── ui/
│   │       ├── Modal.tsx
│   │       ├── StatusBadge.tsx
│   │       ├── HealthScoreBar.tsx
│   │       └── SkeletonCard.tsx
│   └── pages/
│       ├── LoginPage.tsx         # POST /login → JWT
│       ├── DashboardPage.tsx     # GET /dashboard → KPIs + gauge
│       ├── EquipamentosPage.tsx  # CRUD completo
│       ├── OrdensServicoPage.tsx # Listar + Abrir + Concluir
│       ├── ChecklistPage.tsx     # Wizard 3 etapas + histórico
│       └── ItensChecklistPage.tsx # CRUD por categoria
```

## Páginas

| Página | Rota | Endpoints da API |
|---|---|---|
| Login | `/login` | `POST /login` |
| Dashboard | `/` | `GET /dashboard` |
| Equipamentos | `/equipamentos` | `GET/POST/PUT/PATCH /equipamentos/*` |
| Ordens de Serviço | `/ordens-servico` | `GET/POST/PUT /ordens-servico/*` |
| Checklist Diário | `/checklist` | `GET/POST /checklist-diario/*` + `GET /itens-checklist` |
| Itens Checklist | `/itens-checklist` | `GET/POST/PUT/DELETE /itens-checklist/*` |

## Fluxo de Autenticação

1. Usuário acessa o app → `App.tsx` verifica se há token em `localStorage`
2. Sem token → exibe `LoginPage` (POST /login com email + senha)
3. API retorna `{ token, usuario }` → salva no `localStorage`
4. Todas as requisições subsequentes via `api.ts` enviam `Authorization: Bearer {token}`
5. Em caso de 401 → limpa token e redireciona para login

## Screenshots

![Dashboard Page](C:\Users\julia\.gemini\antigravity\brain\7eff24fc-edd0-4292-8bce-a7e945cd4985\dashboard_page_1773866995953.png)

![Equipamentos Page](C:\Users\julia\.gemini\antigravity\brain\7eff24fc-edd0-4292-8bce-a7e945cd4985\equipamentos_page_1773867027805.png)

## Verificação

- **TypeScript**: compilação com 0 erros
- **Vite Build**: ✓ (265KB JS gzip 81KB, 29KB CSS gzip 5KB)
- **Dependências**: 159 pacotes instalados

## Como rodar

```bash
# 1. API
cd C:\WorkSpace\React\API-amino
node server.js

# 2. Frontend
cd C:\WorkSpace\React\logisense-app
npm run dev
# → http://localhost:5173
```
