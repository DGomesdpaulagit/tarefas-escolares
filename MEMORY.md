# MEMORY.md — Tarefas Escolares
> Fonte oficial de contexto do projeto. Atualizar após cada sessão de trabalho.
> **Última atualização:** 2026-11-28 (Sessão 039 — nomes técnicos da integração trocados para **Drop**: Edge Function `drop-hoje`, coluna `profiles.drop_access_token`, índice `idx_profiles_drop_token`, migration `015`. O Drop já usa `drop-hoje`; a pasta `aprolife-hoje` saiu do repo e falta só o Davi apagar a função no painel do Supabase). Antes: 2026-11-28 (o app pessoal AProLife passou a se chamar **Drop** — só o texto). Antes: 2026-11-27 (Sessão 038 — integração com o AproLife: campo "entregue" nas tarefas, deep link de edição, Edge Function pública `aprolife-hoje` para leitura ao vivo. Ver seção 22 para o log completo e atualizado sessão a sessão.)
>
> ⚠️ **Nota sobre este documento (2026-09-16, revisão de documentação):** as seções 1, 9, 11, 12, 13, 19 e 21 abaixo descrevem o **estado do projeto por volta da Sessão 8–17 (v2.1.0 original)** e não foram atualizadas desde então — ficaram congeladas enquanto o projeto evoluiu (Mesada, i18n, v4.0, v5.0, Avaliações, PWA, planejamento v6.0). Preservadas como registro histórico, **não como estado atual**. Para o estado atual real, use: **seção 22** (log narrativo, sempre atualizado), `docs/ROADMAP.md`, `README.md` e `docs/BANCO_DE_DADOS.md`.

---

## 1. Visão Geral do Projeto

**Nome:** Tarefas Escolares  
**Versão:** 2.0.0 (nesta seção histórica — a versão real atual do `package.json` é **2.1.0**, e o app em produção também inclui Mesada, i18n, v4.0/v4.1, v5.0 e o módulo Avaliações; ver nota no topo do arquivo)  
**Tipo:** SaaS Web App / PWA — Gerenciador de tarefas escolares  
**Status:** ✅ Em produção, 100% funcional (descrição desta seção reflete só o escopo original — CRUD de tarefas, métricas, agenda, importação de planilha)

Aplicação que permite a estudantes gerenciar tarefas escolares com CRUD completo, métricas, agenda, importação de planilhas e sincronização entre dispositivos via Supabase.

---

## 2. Objetivo do Sistema

Substituir cadernos e planilhas manuais por um painel digital unificado que:
- Centraliza todas as tarefas por matéria, status e prazo
- Gera métricas automáticas de desempenho
- Alerta tarefas urgentes (≤3 dias para o prazo)
- Persiste dados por usuário com autenticação real

---

## 3. Público-alvo

Estudantes do ensino médio/técnico/superior brasileiros. Uso individual, um usuário por conta.

---

## 4. Problema que resolve

- Perda de prazos por falta de visibilidade centralizada
- Dificuldade de priorizar tarefas de múltiplas disciplinas
- Ausência de métricas pessoais de desempenho estudantil

---

## 5. Stack Tecnológica

| Camada | Tecnologia | Versão |
|---|---|---|
| Frontend | React | 19.x |
| Linguagem | TypeScript | 5.6.3 |
| Build | Vite | 7.x |
| Estilo | Tailwind CSS | 4.x |
| Componentes | shadcn/ui | (Radix-based) |
| Roteamento | Wouter | 3.x |
| Gráficos | Recharts | 2.x |
| Animações | Framer Motion | 12.x |
| Toasts | Sonner | 2.x |
| Backend/Auth | Supabase | 2.x |
| Formulários | React Hook Form + Zod | 7.x / 4.x |
| Planilhas | XLSX | 0.18.x |
| Deploy | Vercel | (via GitHub CI/CD) |
| Package manager | npm (pnpm disponível) | 11.x |

---

## 6. URLs Oficiais

| Ambiente | URL |
|---|---|
| **Produção** | https://tarefas-escolares-five.vercel.app |
| **GitHub** | https://github.com/DGomesdpaulagit/tarefas-escolares |
| **Supabase** | https://supabase.com/dashboard/project/qnrrgkicsjdbrwhjelqn |
| **Vercel** | https://vercel.com/davi-gomes-de-paula-s-projects/tarefas-escolares |

**Supabase Project Ref:** `qnrrgkicsjdbrwhjelqn`  
**GitHub user:** `DGomesdpaulagit`  
**Vercel org:** `davi-gomes-de-paula-s-projects`

---

## 7. Variáveis de Ambiente

### `.env.local` (local — não commitado)
```env
VITE_SUPABASE_URL=https://qnrrgkicsjdbrwhjelqn.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_AdDbDsdd9woxSoz0AYyQ8g_gAk2sClv
```

### Vercel (produção — salvas no dashboard)
Configuradas via API para `production`, `preview` e `development`:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

> ⚠️ As variáveis são injetadas pelo Vite em **build time** (não em runtime).
> Se as variáveis não estiverem salvas no projeto Vercel antes do build, o app lança erro.

---

## 8. Estrutura Atual do Projeto

```
tarefas-escolares-app/
├── client/
│   ├── index.html                    # Entry point HTML
│   ├── public/
│   └── src/
│       ├── App.tsx                   # Router principal + providers
│       ├── main.tsx                  # Entry React
│       ├── index.css                 # Tailwind v4 + CSS variables (Academic Dark)
│       ├── components/
│       │   ├── ErrorBoundary.tsx
│       │   ├── HistoricoArquivos.tsx  # Lista de importações anteriores
│       │   ├── ImportarPlanilhaModal.tsx
│       │   ├── LimparTarefasModal.tsx
│       │   ├── Sidebar.tsx            # Navegação lateral
│       │   ├── TarefaCard.tsx         # Card individual de tarefa
│       │   ├── TarefaForm.tsx         # Modal criar/editar tarefa
│       │   ├── UserMenu.tsx           # Menu do usuário (logout, config)
│       │   └── ui/                    # shadcn/ui components (30+ componentes)
│       ├── contexts/
│       │   ├── ArquivosContext.tsx    # Estado de histórico de importações
│       │   ├── AuthContext.tsx        # Autenticação Supabase
│       │   ├── TarefasContext.tsx     # Estado global de tarefas + filtros + métricas
│       │   └── ThemeContext.tsx       # Tema claro/escuro (estrutura pronta)
│       ├── hooks/
│       │   ├── useComposition.ts      # IME composition (teclados asiáticos)
│       │   └── useMobile.tsx          # Detecção de mobile
│       ├── lib/
│       │   ├── parseExcel.ts          # Parser XLSX → Tarefa[]
│       │   ├── tarefasData.ts         # Constantes: matérias, cores, status, funções utilitárias
│       │   └── utils.ts               # cn() helper (clsx + tailwind-merge)
│       ├── pages/
│       │   ├── Agenda.tsx             # Calendário mensal com tarefas por dia
│       │   ├── Arquivos.tsx           # Importação planilhas + histórico + exportação
│       │   ├── Configuracoes.tsx      # Config: Perfil, Tema, Notificações, Matérias
│       │   ├── Home.tsx               # Dashboard principal (entry point autenticado)
│       │   ├── Login.tsx              # Login / Cadastro / "Esqueci senha"
│       │   ├── Metricas.tsx           # Dashboard de métricas + perfil analítico
│       │   ├── NotFound.tsx           # 404
│       │   ├── ResetPassword.tsx      # Redefinição de senha (link do email)
│       │   └── Tarefas.tsx            # Lista + filtros de tarefas
│       ├── services/
│       │   ├── authService.ts         # signUp, signIn, signOut, resetPassword, updatePassword
│       │   ├── importService.ts       # CRUD de imports (histórico planilhas)
│       │   ├── profileService.ts      # CRUD de perfis de usuário
│       │   ├── settingsService.ts     # CRUD de notification_settings
│       │   ├── subjectService.ts      # CRUD de subjects (matérias personalizadas)
│       │   └── taskService.ts         # CRUD de tasks + toggle + deleteAll
│       ├── supabase/
│       │   └── client.ts              # Singleton do Supabase client
│       └── types/
│           ├── database.ts            # Tipos do banco (Database interface)
│           └── index.ts               # Tipos de domínio: Tarefa, Perfil, Materia, etc.
├── docs/
│   ├── ARQUITETURA.md
│   ├── AUDITORIA.md
│   ├── BANCO_DE_DADOS.md
│   ├── DEPLOY.md
│   └── ROADMAP.md
├── shared/
│   └── const.ts                      # APP_NAME, APP_VERSION (legado harmless)
├── server/
│   └── index.ts                      # ⚠️ Express legado — NÃO USADO pelo Vite/Vercel
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql    # Schema completo do banco
├── .env.local                        # Variáveis locais (não commitado)
├── .gitignore
├── components.json                   # Config shadcn/ui
├── ideas.md                          # Rascunho de design (Manus legado, inofensivo)
├── package.json
├── package-lock.json
├── patches/wouter@3.7.1.patch       # Patch de compatibilidade do wouter
├── pnpm-lock.yaml                    # Lock file pnpm (projeto usa npm no Vercel)
├── tsconfig.json
├── tsconfig.node.json
├── vercel.json                       # Config de deploy Vercel
└── vite.config.ts
```

---

## 9. Banco de Dados Supabase

> ⚠️ **Histórica — só as 5 tabelas originais.** O schema real de produção hoje tem 13 migrations aplicadas (`supabase/migrations/001`–`013`) e muitas tabelas a mais (`push_subscriptions`, `mesada_config`/`mesada_materias`/`mesada_notas`, `guardians`/`guardian_codes`/`guardian_reports_log`, `image_analysis_usage`/`audio_analysis_usage`, `avaliacoes`). **Schema completo e atualizado: `docs/BANCO_DE_DADOS.md`.**

### Tabelas
| Tabela | Descrição |
|---|---|
| `profiles` | Perfil estendido do usuário (name, bio, language, theme, avatar_url) |
| `subjects` | Matérias personalizadas por usuário |
| `tasks` | Tarefas escolares com todos os campos |
| `imports` | Histórico de importações de planilhas |
| `notification_settings` | Config de notificações por usuário |

### RLS (Row Level Security)
**Todas as tabelas** têm RLS ativo com política `auth.uid() = user_id`.
Isso garante isolamento total por usuário — base do "login sincronizado".

### Triggers
- `on_auth_user_created` → Cria `profile` automaticamente no cadastro
- `tasks_updated_at` → Atualiza `updated_at` antes de cada UPDATE em tasks
- `profiles_updated_at` → Atualiza `updated_at` antes de cada UPDATE em profiles

### Campos da tabela `tasks`
```
id, user_id, title, description, subject_id, subject_name,
priority (Alta/Média/Baixa), status (Não iniciada/Em Andamento/Concluída/Passou do Prazo),
progress (0-100), due_date, notes, link, sector, origin,
created_at, updated_at, completed_at
```

---

## 10. Design System — Academic Dark

**Filosofia:** Neo-Brutalism Acadêmico com Dark Mode permanente.

| Token | Valor | Uso |
|---|---|---|
| Background | `#0f1117` | Fundo principal |
| Card | `#13151f` / `#1a1d27` | Cards, modais |
| Accent primary | `#f59e0b` (amber-500) | Botões, destaques |
| Success | `#10b981` (emerald-500) | Concluída |
| Danger | `#ef4444` (red-500) | Atrasada, urgente |
| Warning | `#f59e0b` | Em andamento |
| Text primary | `#f1f5f9` (slate-100) | Títulos |
| Text secondary | `#94a3b8` (slate-400) | Labels, metadados |
| Border | `rgba(255,255,255,0.1)` | Bordas sutis |

**Fontes:**
- Display: `Space Grotesk` (600/700) para títulos e métricas
- Corpo: `Inter` (400/500) para texto corrido

---

## 11. Funcionalidades Implementadas (✅ 100%)

> ⚠️ **Histórica.** Esta tabela reflete só o escopo da v2.1.0 original (Sessões 1–17). Desde então foram entregues também: Mesada por Desempenho, i18n real (pt-BR/en/es), relatório mensal + painel do responsável (v4.0/v4.1), importação por foto/áudio via IA (v5.0), módulo Avaliações, PWA offline e sidebar reestruturada. **Lista completa e atual: `README.md`** (seção Funcionalidades) ou o log da seção 22 abaixo.

| # | Funcionalidade | Arquivo principal |
|---|---|---|
| 1 | Login / Cadastro (email + senha) | `Login.tsx` + `authService.ts` |
| 2 | Reset de senha (link por email) | `ResetPassword.tsx` + `authService.ts` |
| 3 | CRUD completo de tarefas | `TarefasContext.tsx` + `taskService.ts` |
| 4 | Filtros (status, matéria, prioridade, busca) | `TarefasContext.tsx` + `Tarefas.tsx` |
| 5 | Cards com progresso + urgência | `TarefaCard.tsx` |
| 6 | Detecção de tarefas urgentes (≤3 dias) | `TarefasContext.tsx` (`isUrgente`) |
| 7 | Métricas e gráficos (Recharts) | `Metricas.tsx` |
| 8 | Perfil analítico (taxa conclusão, atraso) | `Metricas.tsx` |
| 9 | Importação Excel/CSV (XLSX) | `Arquivos.tsx` + `parseExcel.ts` |
| 10 | Exportação JSON e Excel | `Arquivos.tsx` |
| 11 | Histórico de importações | `HistoricoArquivos.tsx` + `importService.ts` |
| 12 | Calendário mensal (Agenda) | `Agenda.tsx` |
| 13 | Página de Configurações (4 tabs) | `Configuracoes.tsx` |
| 14 | Sincronização entre dispositivos | Supabase RLS (automático) |
| 15 | Sidebar responsiva com navegação | `Sidebar.tsx` |
| 16 | Toasts de feedback | Sonner |
| 17 | TypeScript strict (0 erros) | `tsconfig.json` |
| 18 | Deploy CI/CD (GitHub → Vercel) | `vercel.json` |
| 19 | Favicon + PWA icons (7 tamanhos) + manifest | `client/public/` + `index.html` |
| 20 | Web Push Notifications (Service Worker + VAPID + Edge Function) | `sw.js` + `notificationService.ts` + Supabase |
| 21 | Cron job diário às 8h Brasília (pg_cron + Edge Function) | Supabase Dashboard |

---

## 12. Funcionalidades Parcialmente Implementadas (⚠️)

> ⚠️ **Histórica e desatualizada** — mantida sem edição para preservar o registro original, mas **todos os itens abaixo foram concluídos** em sessões posteriores (ver seção 21, Fases 1–3, e a seção 22). Por exemplo, "Tema Claro/Escuro 30%" está em 100% desde a Sessão 12.

| # | Funcionalidade | Status | O que falta |
|---|---|---|---|
| 1 | Tema Claro/Escuro | 30% | `ThemeContext.tsx` existe, CSS do light theme falta em `index.css` |
| 2 | Tarefas urgentes no topo | 80% | `isUrgente()` existe, ordenação automática precisa de polimento |
| 3 | Configurações de notificação | ✅ 100% | Web Push + local notifications + cron job implementados |
| 4 | Matérias personalizadas | 40% | `subjectService.ts` existe, UI de gerenciamento falta |
| 5 | Página Agenda | 70% | Calendário existe, clique p/ editar/excluir precisa de melhorias |
| 6 | Perfil do usuário | ✅ 100% | Avatar via Canvas base64, bio, upsert corrigido |

---

## 13. Funcionalidades Pendentes (❌ 0%)

> ⚠️ **Histórica e desatualizada** — todos os itens abaixo foram concluídos (Fases 1–3, ver seção 21). Nenhum reflete pendência real hoje. Pendências reais atuais: ver `docs/ROADMAP.md` e a seção 22 abaixo.

| # | Funcionalidade | Fase | Prioridade |
|---|---|---|---|
| 1 | Legendas nos filtros | 1 | Alta |
| 2 | Melhorias mobile (edição, detalhes, "Data de Registro") | 1 | Alta |
| 3 | Busca avançada (título + descrição + matéria + notas) | 1 | Alta |
| 4 | Polimento tarefas urgentes (mover para o topo) | 1 | Média |
| 5 | Tema claro/escuro completo + persistência Supabase | 2 | Alta |
| 6 | Configurações avançadas (avatar, idioma completo, backup) | 2 | Média |
| 7 | Perfil inteligente (insights automáticos) | 2 | Média |
| 8 | Sons de transição | 2 | Baixa |
| 9 | Notificações de prazo (Web Notifications API) | 3 | Média |
| 10 | Onboarding (fluxo pós-cadastro) | 3 | Baixa |
| 11 | Agenda semanal + clique para editar/excluir | 3 | Média |

---

## 14. Scripts

```bash
npm run dev      # Servidor de desenvolvimento (Vite, porta 3000)
npm run build    # TypeScript check + build produção → dist/
npm run preview  # Preview do build de produção
npm run check    # Apenas TypeScript (sem build)
npm run format   # Prettier em todo o projeto
```

> **Vercel usa:** `npm install` + `npm run build` → output `dist/`

---

## 15. Processo de Deploy

```
Push para branch main
  → GitHub detecta push
  → Vercel CI/CD dispara automaticamente
  → npm install + npm run build
  → Vite injeta VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no bundle
  → dist/ publicado
  → Alias https://tarefas-escolares-five.vercel.app atualizado
```

**Tempo médio de deploy:** ~25–35 segundos

> ⚠️ **Atenção crítica:** As variáveis `VITE_*` são injetadas em BUILD TIME pelo Vite.
> Se não estiverem salvas no Vercel **antes** do build, o app falha com tela preta.

---

## 16. Decisões Técnicas

| Decisão | Motivo |
|---|---|
| Supabase sem `<Database>` generic | Tipos gerados manualmente não batiam com a estrutura esperada pelo client; serviços usam `as Tarefa[]` |
| `window.location.origin` no redirectTo | URL dinâmica: funciona em localhost E em produção sem hardcode |
| `@plugin "tailwindcss-animate"` em vez de `@import` | Tailwind v4 usa `@plugin` para plugins, não `@import` |
| `npm install` forçado no Vercel | `pnpm-lock.yaml` causava falha no CI do Vercel (pnpm versão incompatível) |
| Urgência calculada em render time | Não armazenar `diasRestantes` no banco evita dados desatualizados |
| RLS em todas as tabelas | Segurança por design — usuário só acessa seus dados mesmo com token vazado |

---

## 17. Problemas Resolvidos

| Problema | Causa | Solução |
|---|---|---|
| Tela preta no Vercel | Vars de ambiente não salvas permanentemente | Salvas via Vercel API no projeto |
| `pnpm install` falhando no CI | pnpm@10.4.1 não disponível no Vercel | `installCommand: "npm install"` no vercel.json |
| TS error `never[]` nos services | `createClient<Database>` com tipo incompatível | Removido generic, serviços usam type assertions |
| `tw-animate-css` não resolve | Tailwind v4 usa `@plugin`, não `@import` | Corrigido para `@plugin "tailwindcss-animate"` |
| `usePersistFn` não encontrado | Arquivo deletado na limpeza Manus AI | Reescrito com `useCallback` nativo |
| Link reset senha → página branca | Rota `/reset-password` não existia | Criada `ResetPassword.tsx` + rota no App.tsx |
| Analytics Manus no HTML | Script legado com variáveis não definidas | Removido do `client/index.html` |

---

## 18. Bugs Conhecidos

| Bug | Severidade | Status |
|---|---|---|
| Nenhum bug conhecido em produção | — | — |

## 17b. Bugs Corrigidos (adicionais)

| Bug | Causa | Solução | Commit |
|---|---|---|---|
| Importar planilha retorna 400 Bad Request | Status/prioridade da planilha não batia com enum do Supabase; datas Excel como número serial | Adicionados `sanitizeStatus()`, `sanitizePrioridade()` e `parseExcelDate()` em `parseExcel.ts` | 4e32f37 |
| Avatar upload falhando (406) | Bucket `avatars` inexistente; perfil sem linha no banco | Canvas base64 (sem Storage); `profileService` usa `upsert`; SQL criou linha manualmente | 725c09a..bdd49d0 |
| notification_settings 409 | upsert sem `onConflict` tentava INSERT duplicado | `{ onConflict: "user_id" }` em `settingsService` | 725c09a |

---

## 19. Estratégia de Tokens (Claude)

### Contexto técnico
- NÃO CONFIRMADO: qual modelo Claude específico foi usado em cada sessão passada (esta seção citava "Claude Sonnet 4.6" — não confirmável retroativamente e não é mais o modelo atual). O que importa para o fluxo é: janela de contexto grande, mas finita
- Conversas longas são **comprimidas automaticamente** (resumo substitui histórico)
- Tokens são renovados ao iniciar **nova conversa**

### Regras de uso eficiente
1. **Uma conversa = uma fase** do roadmap
2. Sempre iniciar com: *"Leia o MEMORY.md e continue do ponto exato"*
3. Fazer **edits cirúrgicos** (não reescrever arquivos inteiros)
4. **Commitar após cada feature** — se a conversa cair, o código está salvo
5. **Não ler arquivos desnecessários** — só o que vai ser alterado
6. O projeto NÃO é perdido se o contexto acabar — GitHub, Supabase e Vercel mantêm tudo

### Estimativa por fase
| Fase | Features | Tokens estimados |
|---|---|---|
| Fase 1 | 4 features (filtros, mobile, busca, urgentes) | ~25–35K |
| Fase 2 | 4 features (tema, config, perfil, sons) | ~40–55K |
| Fase 3 | 3 features (notificações, onboarding, agenda) | ~45–60K |

---

## 20. Estratégia com Obsidian

### Vault recomendado
`Tarefas Escolares`

### Arquivos recomendados no Vault
```
Tarefas Escolares/
├── MEMORY.md          ← Este arquivo (sincronizar do GitHub)
├── ROADMAP.md         ← docs/ROADMAP.md
├── CHANGELOG.md       ✅ Criado em 2026-05-20 — registro de mudanças (Keep a Changelog)
├── PROMPTS.md         ✅ Criado em 2026-05-20 — prompts que funcionaram bem
├── BUGS.md            ✅ Criado em 2026-05-20 — 12 bugs resolvidos + 3 conhecidos
├── IDEIAS.md          ← ideas.md atual
└── LINKS.md           ✅ Criado em 2026-05-20 — URLs do projeto
```

### Fluxo de atualização
```
Claude trabalha → Atualiza MEMORY.md → git commit + push → Obsidian sincroniza via Git plugin
```

### Plugin recomendado no Obsidian
`Obsidian Git` — sincroniza automaticamente com o repositório GitHub.

---

## 21. Roadmap em Fases

> Esta seção cobre só as Fases 0–3 do roadmap original da v2.1.0 (todas concluídas). O roadmap contínuo do projeto (v3.0 Mesada, v4.0/v4.1, v5.0, "Tarefas Escolares 5.0"/Avaliações/PWA, v6.0 Teams) vive em **`docs/ROADMAP.md`**, mantido atualizado.

### ✅ Fase 0 — Base (Concluída)
- Remoção completa de artefatos Manus AI
- Migração de localStorage para Supabase
- Autenticação real (login, cadastro, reset de senha)
- CRUD de tarefas com Supabase + RLS
- Build limpo (0 erros TypeScript)
- Deploy GitHub → Vercel com CI/CD
- Banco de dados com 5 tabelas, RLS e triggers

### ✅ Fase 1 — Polimento UX (Concluída — Etapa 3 / Sessão 8)
- [x] Filtro de Matéria adicionado ao painel de filtros (lista dinâmica)
- [x] Melhorias mobile — TarefaForm: grid-cols-1 sm:grid-cols-2
- [x] Busca avançada (title + subject_name + notes + sector + origin + description)
- [x] Tarefas urgentes no topo (já implementado, confirmado)

### ✅ Fase 2 — Features Intermediárias (Concluída — Etapa 6 / Sessão 12)
- [x] Tema claro/escuro completo + persistência no Supabase ✅ Etapa 6 / Sessão 12
- [x] Configurações avançadas (avatar upload, bio, matérias com persistência) ✅ Etapa 4 / Sessão 10
- [x] Perfil inteligente (insights automáticos em Metricas.tsx) ✅ Etapa 4 / Sessão 9
- [x] Sons de transição (Web Audio API) ✅ Etapa 5 / Sessão 11

### ✅ Fase 3 — Features Avançadas (Parcialmente Concluída)
- [x] Notificações de prazo (Web Push + local — 3, 2, 1 dias) ✅ Etapa 9 / Sessão 016
- [ ] Onboarding (fluxo pós-cadastro: escolha de matérias, preferências)
- [ ] Agenda melhorada (visão semanal, clique para editar/excluir tarefas)

---

## 21b. Documento novo: checklist de publicação

Criado `docs/CHECKLIST_PUBLICACAO.md` (Sessão 032, 2026-07-24) a pedido do usuário: lista do que precisa ser feito **se e quando** ele decidir publicar o app publicamente (Play Store ou link divulgado), começando pelos dois itens que ele mencionou (retirar a Mesada por inteiro; assinatura da Anthropic para a v5.0) e ampliado com segurança/LGPD (dados de menores, exclusão de conta, RLS), infraestrutura (ambiente separado, domínio próprio no Resend) e requisitos de loja de apps. **Não é uma lista de tarefas em andamento** — nada deste documento deve ser executado sem o usuário pedir explicitamente para avançar nele.

## 22. Próximo Passo Exato

### 🎯 PRÓXIMO PASSO: nenhum obrigatório — v6.0 (Teams) segue como próximo item grande, sem data

Depois da Etapa 21 (integração com o Drop, antigo AProLife, ver abaixo), o item grande ainda não iniciado continua sendo a **v6.0** (captura automática do Microsoft Teams) — ver seção logo abaixo, inalterada. Sem pendência bloqueante do lado do Tarefas Escolares hoje.

### ✅ Etapa 22 / Sessão 039 — Nomes técnicos da integração trocados para Drop (2026-11-28)

O app pessoal AProLife virou **Drop**; o Davi pediu para trocar também os nomes técnicos, sem derrubar nada.
- **Migration `015_rename_aprolife_to_drop.sql`** — `profiles.aprolife_access_token` → `drop_access_token` e `idx_profiles_aprolife_token` → `idx_profiles_drop_token` (RENAME: tokens preservados, 3 perfis, nenhum nulo). A `014` não foi tocada (histórico).
- **Edge Function `drop-hoje`** (`verify_jwt=false`, mesmo código, coluna nova). Ordem usada: as duas funções foram publicadas antes com um código de transição (coluna nova, senão a velha), depois a migração, depois a versão final das duas lendo só a coluna nova.
- **Cliente:** `types/index.ts` e `Configuracoes.tsx` (aba Integrações mostra `.../drop-hoje?token=`).
- **Teste:** as duas funções respondem 404 a token inválido e 400 sem token. Teste com o token real feito pela sessão do Drop depois de trocar a URL: cartão "Hoje" carregou as tarefas reais. Os logs do Supabase mostram `drop-hoje` respondendo 200.
- **Pasta `supabase/functions/aprolife-hoje/` removida do repo** depois da confirmação do Drop.
- **Pendente (Davi):** apagar `aprolife-hoje` no painel do Supabase (Edge Functions → aprolife-hoje → Delete). Não há ferramenta para apagar função por aqui. Enquanto não for apagada, ela continua respondendo, lendo a coluna nova.

### ✅ Etapa 21 / Sessão 038 — Integração com o AproLife (hoje Drop) (leitura ao vivo) (2026-11-27)

O usuário está construindo um segundo app pessoal (**AproLife**, catálogo de vida + assistente "Jarvis"), numa conversa separada com outro Claude. Mediou uma troca de mensagens entre os dois Claudes pra decidir como o AproLife mostraria tarefas/avaliações daqui **ao vivo, sem copiar dados**.

**Implementado:**
- **`tasks.entregue_em`** (migration `014`, nullable) — campo "entregue", independente de "concluída" (ex: tarefa de caderno concluída em casa mas só entregue na próxima aula). Botão próprio no `TarefaForm`, `alternarEntrega()` em `TarefasContext`, badge azul no `TarefaCard`.
- **Deep link de edição** — `?abrirTarefa=<id>` / `?abrirAvaliacao=<id>` na URL abre o modal de edição direto ao carregar (`DeepLinkHandler` em `Home.tsx`), inclusive pra quem ainda não logou (a URL sobrevive ao fluxo Welcome → Login → Home).
- **Edge Function pública `aprolife-hoje`** (hoje `drop-hoje`, Sessão 039) — mesmo padrão de segurança do `guardian-dashboard` (v4.1): autenticação por token longo/aleatório (`profiles.aprolife_access_token`, hoje `drop_access_token`, migrations `014`/`015`), não sessão/JWT. Devolve disciplinas, tarefas (exceto "concluída E entregue") e avaliações. **Testado de ponta a ponta** com token real (dados corretos) e token inválido (404).
- **Aba "Integrações" em Configurações** — copia o link de leitura, mesmo padrão visual do link do painel do responsável.

**Decisões vieram prontas do usuário** (mediando as duas conversas): provas em grupo separado/violeta/bandeira no cartão do AproLife (replica o padrão já usado na Agenda daqui); cores de disciplina reaproveitadas de `subjects.color`; formato do deep link definido pelo usuário.

### 🎯 (item anterior, ainda válido) v6.0 — captura automática do Microsoft Teams (LER O DOC ANTES DE CODAR)

Usuário vai abrir uma nova conversa pra implementar a **v6.0**: atribuições/notificações do Microsoft Teams (plataforma da escola) virando tarefas automaticamente, incluindo as que passaram do prazo sem ele ver. **Especificação completa já pronta:** `docs/V6_ESPECIFICACAO_INTEGRACAO_TEAMS.md` (ver também aviso no topo de `cloud.md`).

**Achado importante da pesquisa de viabilidade:** integração real via Microsoft Graph Education API exige consentimento do TI da escola — fora do controle do projeto. Caminho recomendado no documento (seção 3B): lembrete diário + importação por foto (reaproveita o pipeline de IA já existente da v5.0 interna), com o prompt da Edge Function ganhando extração de observação/módulo e `origin: "TEAMS"` pré-preenchido. **Decisões pendentes na seção 5 do documento** precisam ser confirmadas com o usuário antes de codar — não presumir.

### ✅ Sessão 037b — Bugfixes (e-mail do responsável, foto pela galeria) + planejamento v6.0 (2026-08-14)

**E-mail do responsável:** diagnosticado via `query_logs` — não é bug, é a mesma limitação já conhecida do domínio de teste do Resend (só entrega pro dono da conta, `daviphone22@gmail.com`). Usuário perguntou sobre domínio grátis; expliquei que domínios grátis "de verdade" praticamente não existem mais (Freenom morreu em 2023) e os que sobram têm reputação ruim pra e-mail — sugeri eu.org ou um domínio pago barato. **Sem decisão tomada, fica em aberto.**

**Foto pela galeria:** `capture="environment"` removido do input em `ImportarImagemModal.tsx` (forçava câmera, sem opção de galeria). Nota de processo: o primeiro teste do usuário falhou porque a mudança ainda não tinha sido commitada/enviada — corrigido no push seguinte.

**v6.0:** planejamento documentado em `docs/V6_ESPECIFICACAO_INTEGRACAO_TEAMS.md`, nenhum código implementado ainda (ver acima).

### ✅ Etapa 20 / Sessão 037 — PWA offline + módulo Avaliações + sidebar reestruturada (2026-08-08)

Pedido em três partes na mesma conversa, entregue em duas rodadas (planejamento visual da sidebar primeiro, depois implementação de tudo).

**PWA offline:** `sw.js` (v3) ganhou precache do app shell + cache runtime (stale-while-revalidate). Verificado no navegador: SW registra, cache popula. Não cobre fila de escrita offline (fora de escopo).

**Sidebar:** rolagem interna abrangendo resumo + navegação + filtros (evita cortar itens em telas baixas); depois, por pedido explícito do usuário, os blocos "Filtrar por Status" e "Por Disciplina" foram removidos — já existem, mais completos, na página Tarefas.

**Módulo Avaliações (novo):** migration `013_avaliacoes.sql` (tabela `avaliacoes`: título, disciplina, data, conceito opcional MB/B/R/I, RLS otimizada), página `/avaliacoes`, integração com a Agenda (cor violeta própria, contorno+bandeira no mês, criação direta via seletor Tarefa/Avaliação), bloco "Próximas avaliações" na Visão Geral. **Sincronizado de verdade com a Mesada:** ao lançar conceito numa avaliação cuja disciplina também é `mesada_materia`, o código chama `MesadaContext.lancarNota()` (o mesmo usado pela Mesada) em vez de duplicar o cálculo de valor/limite de MB — decisão tomada para evitar gerar valor errado por lógica duplicada.

**Testado pelo usuário em produção local durante a sessão:** criou uma avaliação real, confirmou que a rolagem da sidebar funciona. Build 0 erros em cada etapa.

### ✅ v4.1 — Painel completo do responsável + correção do e-mail + tutorial (Sessão 036, 2026-07-27)

**Erro de cadastro do responsável, diagnosticado:** era o domínio de teste do Resend rejeitando um destinatário diferente do dono da conta — não bug de código. Usuário optou por continuar testando só com o próprio e-mail por ora.

**Novo recurso — painel completo do responsável (v4.1), decisão de arquitetura confirmada com o usuário antes de codar:** link próprio sem login/senha (não conta separada com sistema de permissões). Migration `012_guardian_dashboard` (`guardians.nome`, `guardians.access_token` — deliberadamente separado do `unsubscribe_token`), Edge Function pública `guardian-dashboard`, página pública `PainelResponsavel.tsx` em `/responsavel?token=`. Mostra tarefas completas, métricas e mesada (se houver). **Testado com dados reais do usuário direto no navegador** — nome, 32 tarefas, métricas e mesada todos corretos.

**Tutorial guiado** ganhou um passo sobre o recurso do responsável — precisou de `data-tour="config-tab-{id}"` por aba de Configurações (antes só existia um `data-tour` no container geral).

**Os 3 itens da auditoria anterior (Sessão 035), resolvidos:** lockfile duplicado (`pnpm-lock.yaml` removido, usuário confirmou que usa npm), código morto (`server/index.ts` + `shared/const.ts` removidos, zero referências, `express` nem instalado), "leaked password protection" do Supabase Auth **não tem ferramenta MCP para corrigir** — é toggle manual em Authentication → Settings, reportado ao usuário.

### ✅ v4.0 — RESEND_API_KEY configurada e testada de ponta a ponta (2026-07-24)

Usuário criou a conta Resend e configurou o secret. Testado com um responsável real (o próprio e-mail do usuário, `daviphone22@gmail.com` — mesma conta do Resend, obrigatório enquanto for o domínio de teste `onboarding@resend.dev`, que só entrega para o dono da conta): relatório mensal chegou de verdade na caixa de entrada, e o link de descadastro do rodapé foi confirmado funcionando em produção (`tarefas-escolares-five.vercel.app/descadastrar`). Dados de teste removidos do banco depois.

**Pendência real:** se um dia o e-mail do responsável for de outra pessoa (não o dono da conta Resend), é preciso configurar domínio próprio verificado no Resend antes — o teste de hoje só provou o caminho com o domínio de teste.

### ✅ v5.0 (registro de tarefas por imagem) — provedor trocado para Google Gemini, gratuito (Sessão 032, 2026-07-24)

Depois de recusar pagar pela Anthropic, o usuário pediu uma alternativa sem custo. Trocado o provedor de IA de visão de **Anthropic Claude** para **Google Gemini** (`gemini-2.5-flash`), que tem camada gratuita real (sem cartão) via Google AI Studio — cobre o volume de uso pessoal (teto de 5 análises/dia) com folga (limite do Gemini: 1.500/dia). Só a Edge Function `analisar-imagem-tarefas` mudou (endpoint + formato de request/response); todo o resto do pipeline é idêntico. Detalhes técnicos: `docs/V5_ESPECIFICACAO_IMPORTACAO_POR_IMAGEM.md` seção 10.

**✅ Testado e funcionando de verdade (2026-07-26).** `GOOGLE_API_KEY` configurada pelo usuário. Primeiro teste falhou (502) porque `gemini-2.5-flash` havia sido descontinuado para novas contas antes até da data de desligamento anunciada — corrigido para `gemini-3.5-flash`, o substituto oficial (ainda gratuito). Segundo teste: foto real de uma tarefa escolar → extraiu título, disciplina, data e prioridade corretamente, card verde de "pronta para importar". Detalhes em `docs/V5_ESPECIFICACAO_IMPORTACAO_POR_IMAGEM.md` seção 11.

**Lição a reter para qualquer integração de IA neste projeto:** provedores de IA descontinuam modelos com pouco ou nenhum aviso efetivo — se uma função de IA que funcionava começar a falhar 100% das vezes sem nenhuma mudança no nosso código, a primeira suspeita deve ser "o modelo ainda existe?", não um bug no nosso lado. Diagnóstico mais rápido: os logs padrão do Supabase (`get_logs`, service `edge-function`) só mostram status HTTP, não o corpo da resposta — para ver a mensagem de erro real é preciso inspecionar a aba Network do navegador (Response da chamada) ou adicionar `console.error()` explícito no código (já feito nesta função).

**Ponto de transparência já documentado:** na camada gratuita do Gemini, o Google pode usar os prompts para melhorar produtos deles (diferente da API paga). Vale mencionar ao usuário se ele perguntar sobre privacidade dessa feature no futuro.

### ✅ Importação por áudio + "Nova Tarefa" unificada (Sessão 034, 2026-07-26)

Adicionado recurso equivalente ao de foto, mas por áudio (`ImportarAudioModal.tsx`, Edge Function `analisar-audio-tarefas`, bucket `task-audio` + tabela `audio_analysis_usage` com cota diária própria de 5/dia). Reorganizada a entrada: "+ Nova Tarefa" (Tarefas.tsx, VisaoGeral.tsx) agora abre `NovaTarefaModal.tsx`, um seletor Escrever/Foto/Áudio — o botão solto "Importar por foto" foi removido. A Agenda **não** entrou nessa mudança: a criação rápida por dia continua indo direto pro formulário manual (decisão deliberada, ação pensada para ser rápida).

Duplicação eliminada nessa mesma leva: `lib/candidataTarefa.ts` (tipo compartilhado) e `components/RevisaoCandidatasTarefas.tsx` (tela de revisão das candidatas, usada por foto e áudio). Ver `docs/V5_ESPECIFICACAO_IMPORTACAO_POR_IMAGEM.md` seção 12.

**✅ Testado e confirmado pelo usuário na mesma sessão** ("deu certo") — seletor e fluxo de áudio funcionando de primeira, sem precisar de correção (diferente da foto, que exigiu trocar o modelo Gemini descontinuado). v4.0 e v5.0 (foto e áudio) estão as três validadas em produção agora.

### ✅ Auditoria geral do projeto (Sessão 035, 2026-07-27)

Usuário pediu para ler todo o projeto, atualizar documentação e achar erros. Resultado:

**Banco corrigido** (migration `011_hardening_e_performance`): todas as ~24 policies de RLS reescritas de `auth.uid()` para `(select auth.uid())` (WARN de performance do próprio linter do Supabase — reavaliação por linha em vez de por statement); `search_path` fixado em `set_updated_at()`/`handle_new_user()`; `EXECUTE` de `handle_new_user()`/`rls_auto_enable()` revogado de `anon`/`authenticated` (**atenção**: `REVOKE ... FROM PUBLIC` sozinho não basta, o Supabase concede `EXECUTE` explicitamente a `anon`/`authenticated` — precisa revogar dos dois diretamente); 5 índices de FK adicionados. Confirmado via `get_advisors` antes/depois.

**Migrations `003`–`006` reconstruídas** — existiam só em produção (aplicadas via MCP em sessões antigas), nunca tinham sido salvas como arquivo no repo. Lição: **sempre que aplicar uma migration via MCP, também salvar o arquivo `.sql` correspondente em `supabase/migrations/` na mesma sessão** — não confiar em "já apliquei, depois eu salvo".

**`.env.example` criado** — nunca existiu, apesar do README instruir copiá-lo.

**Documentação técnica reescrita**: `README.md`, `docs/ARQUITETURA.md`, `docs/BANCO_DE_DADOS.md`, `docs/DEPLOY.md`, `LINKS.md` (tinha links relativos quebrados), `MEMORY_CORE.md` (parado desde a Sessão 028, com regra já revertida), `CLAUDE.md` (branch `v3-mesada-pessoal` como se ainda fosse ativa — isso guiava mal toda sessão nova), `DOCUMENTACAO_PROJETO.md` (seções 25/26/23).

**Encontrado mas não corrigido sozinho** (decisão do usuário, ainda pendente de resposta): dois lockfiles (npm + pnpm) coexistindo; `server/index.ts` e `shared/const.ts` são código morto (zero referências em todo o projeto, não usados pelo deploy real da Vercel) — não apaguei sem confirmação; "Leaked password protection" desativado no Supabase Auth é toggle de dashboard, não corrigível por código.

### ✅ v5.0 IMPLEMENTADA — Registro de tarefas por imagem (Sessão 031, 2026-07-24)

Especificação: `docs/V5_ESPECIFICACAO_IMPORTACAO_POR_IMAGEM.md` (seção 9 registra o que foi decidido e o que saiu diferente). Decisões do usuário: provedor **Anthropic Claude** (`claude-sonnet-5`), limite de **5 análises/dia por usuário**.

**Banco** — migration `009_task_images`: bucket privado `task-images` (RLS por pasta `{user_id}/...`) + `image_analysis_usage` (um registro por tentativa de análise, não por importação confirmada — sustenta o limite de custo).

**Edge Function** — `analisar-imagem-tarefas`: checa limite antes de gastar, baixa a imagem do Storage, chama o Claude com prompt estruturado, aplica a regra de "detalhamento incompleto" **deterministicamente no código** (não delega à confiança que o modelo declara).

**Frontend** — `imageImportService.ts` (apaga a imagem do Storage logo após a análise, sucesso ou erro — decisão tomada na implementação, a spec original não cobria isso), `ImportarImagemModal.tsx`, `TarefaForm.tsx` ganhou `initial`/`onSalvou` para o fluxo de completar tarefas incompletas, botão em `Tarefas.tsx`, ~30 chaves i18n.

**Não testado ponta a ponta** (login e chave de API indisponíveis nesta sessão): o fluxo real de foto → análise → revisão → importação. Backend verificado por outras vias (401 sem auth, bucket privado, policies corretas).

### ✅ v4.0 IMPLEMENTADA — Relatório mensal para o responsável (Sessão 030, 2026-07-24)

Especificação: `docs/V4_ESPECIFICACAO_RELATORIO_RESPONSAVEL.md` (seção 10 registra o que saiu diferente do planejado).

**Banco** — migration `008_guardian_reports`: `guardians`, `guardian_codes`, `guardian_reports_log`. RLS crítica: o cliente lê a própria linha de `guardians` mas **nunca escreve** (toda escrita passa pela Edge Function que valida o código), e `guardian_codes` **não tem policy nenhuma** — se o cliente lesse essa tabela, leria o código que deveria vir do responsável.

**Edge Functions** — `guardian-request-code`, `guardian-verify-code`, `enviar-relatorio-responsavel` (cron `0 11 25 * *` = 08:00 de Brasília, dia 25) e `guardian-unsubscribe` (pública, `verify_jwt=false`).

**Frontend** — `guardianService.ts`, `ResponsavelPainel.tsx` (fluxo das 3 operações, usado em dois lugares), aba Responsável em Configurações, passo 3 de 4 no Onboarding (pulável), página pública `/descadastrar`, ~55 chaves i18n nos 3 idiomas.

**Duas armadilhas descobertas aqui, que valem para qualquer trabalho futuro neste projeto:**
1. **Edge Function do Supabase não serve HTML.** O gateway força `text/plain` + CSP `sandbox` + `nosniff` em toda resposta — proteção anti-phishing no domínio deles. Qualquer página que precise ser aberta por alguém (link de e-mail, retorno de webhook visível) tem de morar no app, não na função.
2. **Log de envio com `UNIQUE` por mês precisa distinguir sucesso de falha.** A versão inicial pulava o mês depois de qualquer tentativa registrada, inclusive as que falharam — uma instabilidade momentânea custaria o relatório inteiro. Hoje só `status = 'enviado'` bloqueia, e a gravação é `upsert`.

---

**🎉 v2.1.0 FINALIZADA E PÚBLICA (tag `v2.1.0-publico`, commit `80adcd8`) — todas as fases originais entregues**

**Fases concluídas (v2.1.0):**
- ✅ Fase 0 — Setup base + Supabase + Auth
- ✅ Fase 1 — Correções críticas (datas, status, expiração, light/dark) — Sessão 017
- ✅ Fase 2 — Catálogo visual de Disciplinas — Sessão 018
- ✅ Onboarding pós-cadastro — Sessão 019
- ✅ Fase 3 — Calendário semanal (Sessão 020) + mensal (Sessão 021) + bugfix BUG-020 (Sessão 022)
- ✅ Fase 4 — Dashboard "Visão Geral" — Sessão 023
- ✅ Fase 5 — Configurações Acadêmicas — Sessão 023
- ✅ Fase 6 — Notificações reorganizadas + Welcome pré-login — Sessão 024
- ✅ Fechamento — Ações completas no TarefaForm — Sessão 025
- ✅ Hotfix BUG-021 — Sessão 026

### ⚠️ ATUALIZAÇÃO IMPORTANTE (2026-07-23): Mesada + Tutorial agora estão em `main`

**Decisão do usuário (Sessão 029a):** em vez de manter dois projetos Vercel separados, o usuário pediu para **mesclar `v3-mesada-pessoal` em `main`** e publicar tudo no mesmo link (`tarefas-escolares-five.vercel.app`), evitando um segundo projeto que consumiria cota de outros projetos Vercel da conta.

**Contexto que motivou a mudança de regra:**
- O usuário não pretende publicar o app publicamente por enquanto ("não vou publicar isso agora"; só cogita publicar de verdade — Play Store etc. — bem mais pra frente, "quando pagar uns dólares")
- Enquanto isso, o único destinatário do link é o pai do usuário, que banca a mesada — ou seja, ele **tem total ciência e acesso autorizado** aos próprios dados financeiros do filho, então não há problema de privacidade em expor o módulo de Mesada nesse link por ora
- Se um dia o usuário decidir publicar de verdade para o público, ele mesmo confirmou que sabe reverter isso (existe a tag `v2.1.0-publico` no commit `80adcd8` como ponto de retorno seguro, e o feature flag `VITE_ENABLE_MESADA_MODULE` continua existindo — só não está mais atrás de uma branch separada)

**O que isso muda:**
- A regra antiga "Mesada nunca pode ir para main" **não vale mais enquanto essa decisão não for revertida**
- Branch `v3-mesada-pessoal` ainda existe no histórico do git, mas o trabalho de agora em diante acontece direto em `main`
- O deploy em `tarefas-escolares-five.vercel.app` agora inclui o módulo de Mesada (atrás da flag, que segue setada via variável de ambiente no projeto Vercel)

---

### ✅ v3.0 IMPLEMENTADA — Módulo de Mesada por Desempenho + Tutorial guiado (histórico da branch `v3-mesada-pessoal`, hoje mesclada em `main`)

**Sessão 027 (2026-05-30):** especificação técnica completa criada em `docs/V3_ESPECIFICACAO_MODULO_MESADA.md`.

**Sessão 028 (2026-07-22) — completa em 6 blocos, sem próximos passos pendentes:**
1. Módulo base: migration `007_mesada_module` (`mesada_config`, `mesada_materias`, `mesada_notas`, RLS), `mesadaService.ts`, `MesadaContext.tsx`, `lib/featureFlags.ts` (`VITE_ENABLE_MESADA_MODULE`), página `Mesada.tsx` (3 abas), `MesadaMateriaModal.tsx`. Ambiguidades da especificação resolvidas: **Eixo A** (tabela única MB=R$22/B=R$5/R=R$2/I=-R$5) e **limite de MB trava o cálculo** (6º MB vira B).
2. Importação em lote de Disciplinas existentes para a Mesada (`MesadaImportarDisciplinasModal.tsx`)
3. Grade do boletim (réplica da planilha original) + gráfico "Desempenho por matéria" + insights automáticos, na aba Acompanhamento
4. Termômetro 🟢🟡🔴 por matéria, lembrete de lançamento no fim do mês (`checkMesadaReminder`), virada de ano herdando config do ano anterior, data de hoje ao vivo no topo do app
5. Tutorial guiado do app com efeito spotlight — `TourContext.tsx` (19 passos) + `TourOverlay.tsx`, botão em Configurações. **Este recurso é geral, não exclusivo da Mesada** — candidato a ser levado também para `main` no futuro, se o usuário quiser
6. Ajustes finos do tutorial: animação mais lenta, correção do card de navegação saindo da tela, oferta automática do tour a usuários novos

Build validado (0 erros TS) em todos os blocos. Cálculo conferido contra o exemplo do documento original (R$137,00).

**Regra fundamental:** o módulo de Mesada é **só para o usuário**, nunca para a versão pública do app. Separação garantida por:
- Tag `v2.1.0-publico` (commit `80adcd8`) = ponto de retorno seguro da versão pública
- Branch `v3-mesada-pessoal` = onde a v3.0 é desenvolvida
- Feature flag `VITE_ENABLE_MESADA_MODULE` (default ausente/false; `true` apenas no `.env.local` deste ambiente pessoal) = proteção técnica adicional
- ~~Estratégia de deploy recomendada: 2 projetos Vercel separados~~ — **superado em 2026-07-23**, ver aviso no topo desta seção. Agora é um projeto único (`tarefas-escolares`) publicando `main` com a flag ativada.

**Pendências resolvidas nesta sessão:** `git push` foi concluído com sucesso (usuário configurou `git config --global credential.helper manager` e gerou um novo token, revogando o antigo que havia sido exposto). Merge de `v3-mesada-pessoal` em `main` e push confirmados no GitHub.

**Pós-projeto v2.1 (opcional, fora do escopo original, não relacionado à Mesada):**
- [x] Implementação real de i18n em runtime (pt-BR/en/es) — Sessão 029, **cobertura completa e finalizada**: todas as páginas (Sidebar, topbar, Login, Configurações — inclusive as abas Perfil/Aparência/Notificações, Visão Geral, Tarefas, Disciplinas, Agenda, Métricas, Arquivos, Mesada, Welcome, Onboarding), todos os 6 modais (`TarefaForm`, `DisciplinaModal`, `MesadaMateriaModal`, `MesadaImportarDisciplinasModal`, `ImportarPlanilhaModal`, `LimparTarefasModal`), componentes residuais (`TarefaCard`, `HistoricoArquivos`, `ResetPassword`) e **o tutorial guiado inteiro** (`OfertaTourModal`, `TourContext` com os 19 passos, `TourOverlay`) — este último nunca havia sido tocado por ter sido construído antes do i18n existir
- [ ] Testes manuais ampliados em mobile real (iOS PWA)
- [ ] Otimização de bundle (chunks > 500kB)

---

## 22b. Fases Históricas

**✅ Fase 0 ✅ | Fase 1 ✅ | Fase 2 ✅ | Bugfixes ✅ | Fase 3 (Push) ✅ | Fase 1 Crítica (Sessão 017) ✅**

### Estado atual
- Sistema de status com 3 estados efetivos (pending/completed/expired) via `getStatusEfetivo`
- Datas com timezone correto (`parseDueDateLocal`), conta dia atual + dia final
- Expiração automática só após 23:59:59 local do dia final
- Tarefas expiradas: visual riscado/vermelho, badge "Prazo encerrado", toggle bloqueado, edição preservada
- Listagem ordenada: urgentes → normais → concluídas → expiradas
- Notificações push real funcionando (Sessão 016) + cálculo de dias corrigido (Sessão 017)
- Light/Dark mode: cores neutras adaptam via overrides em `index.css`

### Próximas opções
- [x] Onboarding pós-cadastro com seleção visual de disciplinas — Sessão 019
- [x] Calendário semanal moderno com long-press — Sessão 020
- [x] Visão geral / Dashboard com cards de disciplinas em destaque — Sessão 023
- [x] Configurações simplificadas (ano + idioma) — Sessão 023
- [ ] Testes manuais em mobile (Android/iOS, troca de tema)
- [x] Implementação real de i18n (tradução em runtime) — Sessão 029, páginas principais

### Estado atual (após Sessão 018)
- Página "Disciplinas" com catálogo visual em cards (emoji + cor + contadores)
- Modal moderno de criação/edição com preview, emoji picker e paleta
- "Matéria" renomeado para "Disciplina" em toda a UI; schema do banco preservado
- Coluna `emoji` em `subjects` (migration `003_subjects_add_emoji`)
- Emoji da disciplina aparece em TarefaCard, TarefaForm e Sidebar

### Último commit
`293d80e` (Sessão 017) — próximo: Sessão 018 (Fase 2 disciplinas)

---

## 23. Prompt para Continuação

O `CLAUDE.md` na raiz do projeto carrega as instruções automaticamente.
Basta abrir uma nova conversa no Claude Code e digitar qualquer coisa (ex: "oi", "continua").
O Claude lê este MEMORY.md, identifica o próximo passo e pergunta se pode iniciar.

> Prompt manual não é mais necessário — o CLAUDE.md substitui.

---

## 24. Histórico de Sessões

| Data | O que foi feito |
|---|---|
| 2026-05-19 | Refatoração completa: remoção Manus AI, migração Supabase, 17 stages |
| 2026-05-19 | Correção TypeScript (0 erros), build limpo, deploy Vercel |
| 2026-05-19 | Criação repositório GitHub, CI/CD, SQL do banco executado |
| 2026-05-19 | Correção variáveis de ambiente Vercel (salvas permanentemente via API) |
| 2026-05-20 | Implementação reset de senha (`ResetPassword.tsx`) |
| 2026-05-20 | Criação MEMORY.md + organização do projeto |
| 2026-05-20 | Criação base de conhecimento: CHANGELOG.md, PROMPTS.md, BUGS.md, LINKS.md |
| 2026-05-20 | Criação do CLAUDE.md com instruções automáticas de sessão (início proativo + checklist final) |
| 2026-05-20 | Regra adicionada: certificar registro no MEMORY.md + Obsidian após toda ação importante |
| 2026-05-20 | [Etapa 2 / Sessão 7] Criação de MEMORY_CORE.md e estrutura SESSIONS/ — Mega Prompt integrado |
| 2026-05-20 | [Etapa 3 / Sessão 8] Fase 1 UX: filtro de Matéria, busca multi-campo (6 campos), TarefaForm mobile |
| 2026-05-20 | [Etapa 4 / Sessão 9] Fase 2: Perfil Inteligente com 5 insights automáticos em Metricas.tsx |
| 2026-05-20 | [Etapa 4 / Sessão 10] Fase 2: Configurações avançadas — avatar, bio, matérias com persistência real |
| 2026-05-20 | [Etapa 5 / Sessão 11] Fase 2: Sons de transição via Web Audio API (concluir, desmarcar, adicionar, remover) |
| 2026-05-20 | [Etapa 6 / Sessão 12] Fase 2: Tema claro/escuro com CSS vars, ThemeLoader, persistência Supabase — PROJETO FINALIZADO |
| 2026-05-20 | [Bugfix] Importação de planilha: erro 400 corrigido — sanitização de status/prioridade + parsing de datas Excel |
| 2026-05-21 | [Sessão 015] Bugfixes: avatar via Canvas base64, perfil sem linha no banco (upsert + SQL fix), notification_settings 409 |
| 2026-05-22 | [Etapa 9 / Sessão 016] Web Push Notifications completo: sw.js, notificationService, Edge Function, VAPID secrets, pg_cron, UI em Configurações |
| 2026-05-28 | [Etapa 10 / Sessão 017] FASE 1 crítica: timezone das datas, expiração automática (23:59:59), status efetivo (pending/completed/expired), buckets de ordenação, light mode cores neutras corrigidas |
| 2026-05-28 | [Etapa 10 / Sessão 018] FASE 2 visual: rename Matéria→Disciplina, página Disciplinas com cards, modal moderno (emoji+cor+preview), DisciplinasContext, migration `003_subjects_add_emoji`, emoji em TarefaCard/TarefaForm/Sidebar |
| 2026-05-28 | [Etapa 11 / Sessão 019] Onboarding pós-cadastro em 3 passos (nome+ano, seleção visual de disciplinas, revisão), migration `004_profiles_add_onboarding_completed`, OnboardingGate no App.tsx |
| 2026-05-28 | [Etapa 12 / Sessão 020] FASE 3 calendário semanal: Agenda.tsx reescrita (7 colunas, mini-cards com emoji/cor/status, long-press 450ms para criar tarefa, useLongPress hook com vibração, navegação prev/next+Hoje), TarefaForm com initialDueDate |
| 2026-05-28 | [Etapa 12 / Sessão 021] Agenda toggle Semana/Mês: visão mensal modernizada (dots coloridos, emoji do dia, pulso vermelho para expiradas, long-press na célula, painel lateral com mini-cards) |
| 2026-05-28 | [Etapa 12 / Sessão 022] Bugfix BUG-020: Agenda semanal — long-press na coluna inteira + botão "+ Nova" sempre visível quando há tarefas |
| 2026-05-28 | [Etapa 13 / Sessão 023] FASES 4 e 5: nova página Visão Geral (dashboard com 5 seções, ring SVG, saudação dinâmica) como landing, aba Configurações → Acadêmico (ano escolar + idioma), migration `005_profiles_add_school_year`, Onboarding usa school_year |
| 2026-05-28 | [Etapa 14 / Sessão 024] FASE 6: Welcome pré-login (5 slides + dots + skip), Service Worker v2 (data.url, message), sendTest, notifyTaskCreated, alerta de expiradas, Configurações reorganizada em 3 caixas, migration `006_notification_settings_notify_on_create` |
| 2026-05-28 | [Etapa 15 / Sessão 025] FECHAMENTO: TarefaForm com Excluir (dupla confirmação) + Marcar concluída/pendente — qualquer clique em mini-card abre modal com TODAS as ações. **PROJETO FINALIZADO 🎉** |
| 2026-05-29 | [Etapa 16 / Sessão 026] HOTFIX BUG-021: erro 400 ao salvar tarefa sem data — TarefaForm.handleSubmit normaliza strings vazias para null em due_date/notes/link/sector/origin/description antes de enviar ao Supabase |
| 2026-05-30 | [Etapa 17 / Sessão 027] Planejamento v3.0 (Módulo de Mesada, uso pessoal): tag `v2.1.0-publico`, branch `v3-mesada-pessoal`, especificação técnica completa em `docs/V3_ESPECIFICACAO_MODULO_MESADA.md` — nenhum código implementado, implementação fica para a próxima conversa |
| 2026-07-23 | [Etapa 17 / Sessão 029a] Decisão do usuário: mesclar `v3-mesada-pessoal` em `main` (um só projeto/link Vercel, sem separação por enquanto — ver aviso na seção 22). Iniciada fase 1 do i18n real: dicionários `pt-BR/en/es`, `LanguageContext`, seletor de idioma funcional em Configurações, traduzidos Sidebar/topbar/UserMenu/Login/Configurações/Visão Geral. Corrigido bug de lançamento na Mesada (clicar de novo no conceito remove) |
| 2026-07-23 | [Etapa 17 / Sessão 029b–e] Fase 2 do i18n real: traduzidas Tarefas, Disciplinas, Agenda (+ `CALENDARIO[idioma]` para dias/meses), Métricas, Arquivos (data por locale), Mesada (3 abas), Welcome (5 slides), Onboarding (3 passos) — 9 commits incrementais, build 0 erros em cada um. Pendente: modais e toasts de contexts/services |
| 2026-07-23 | [Etapa 17 / Sessão 029f–h] Fase 3 do i18n real (final): traduzidos os 6 modais — TarefaForm, DisciplinaModal, MesadaMateriaModal, MesadaImportarDisciplinasModal, ImportarPlanilhaModal, LimparTarefasModal — 3 commits incrementais, build 0 erros. Cobertura de i18n real considerada completa (páginas + modais) |
| 2026-07-23 | [Etapa 17 / Sessão 029i–k] Fase 4 do i18n real (varredura final): Configuracoes.tsx traduzida por completo (abas Perfil/Aparência/Notificações), TarefaCard/HistoricoArquivos/ResetPassword traduzidos, e o **tutorial guiado inteiro** traduzido — OfertaTourModal, TourContext (19 passos, `TourStep` migrado para `tituloChave`/`descricaoChave: DicionarioChave`), TourOverlay (botões e contador de passos). Build 0 erros. Cobertura de i18n real agora completa em todo o app |
| 2026-07-23 | [Etapa 17 / Sessão 029l] Usuário testou o deploy publicado e reportou strings ainda em português na Visão Geral (dashboard) mesmo com idioma em inglês. Corrigidas ~20 strings menores que a fase 2 tinha deixado passar (labels de progresso/desempenho, empty states, contador de disciplinas pendentes). `labelDiasRestantes()` (função utilitária pura em `tarefasData.ts`) refatorada para receber `t()` como parâmetro, já que não tinha acesso ao contexto de idioma — 3 pontos de uso atualizados. Build 0 erros, deploy verificado no ar via bundle publicado |
| 2026-07-23 | [Etapa 17 / Sessão 029n] Usuário curou a lista da v5: descartou assistente de estudos por IA, heatmap de conclusão e metas por período; e pediu um recurso novo que virou a **v4.0** (vem antes do registro por imagem): relatório mensal de acompanhamento enviado ao e-mail de um responsável cadastrado, todo dia 25, com edição/exclusão do e-mail exigindo autorização confirmada pelo próprio responsável. Criada `docs/V4_ESPECIFICACAO_RELATORIO_RESPONSAVEL.md` (3 tabelas + RLS, fluxo de token de uso único, 2 Edge Functions, pg_cron `0 8 25 * *`, conteúdo do relatório, checklist). Furo levantado e resolvido na mesma sessão: o pedido original não previa verificação no **cadastro**, só em editar/excluir — o que deixaria um e-mail errado sem correção possível. Usuário decidiu aplicar verificação nas 3 operações (cadastrar/editar/excluir) via **código de 6 dígitos** enviado ao responsável e digitado no app (o repasse do código é o consentimento), com validade 30min, uso único, máx. 5 tentativas, rate limit 60s e armazenamento só do hash. Provedor de e-mail decidido: **Resend** (integração simples em Deno + 3.000/mês grátis); pendência prática registrada — o app roda em subdomínio da Vercel e por isso não pode ser verificado como domínio remetente, então a estratégia é testar tudo com o domínio de teste do Resend antes de avaliar comprar domínio próprio. **v4.0 sem decisões pendentes, pronta para começar.** ROADMAP reorganizado com v4 no topo. Nenhum código — planejamento |
| 2026-07-23 | [Etapa 17 / Sessão 029m] Fechamento da sessão a pedido do usuário: criada especificação técnica completa (`docs/V5_ESPECIFICACAO_IMPORTACAO_POR_IMAGEM.md`) para o recurso pedido de registro de tarefas via foto/print com análise de IA — inclui arquitetura (Storage + Edge Function + provedor de visão a decidir), regras de "recomendar detalhamento" quando a tarefa extraída vier incompleta, e checklist de implementação. `docs/ROADMAP.md` ganhou seção v5.0 no topo com esse recurso + outras 8 melhorias candidatas (assistente de estudos por IA, resumo semanal, PWA offline, exportar .ics, heatmap de conclusão, metas por período, compartilhamento de tarefa avulsa). Nenhum código implementado — documento de planejamento para a próxima conversa |
| 2026-07-22 | [Etapa 17 / Sessão 028] Módulo de Mesada completo (branch `v3-mesada-pessoal`) em 6 blocos: (1) base — migration `007_mesada_module`, `mesadaService.ts`, `MesadaContext.tsx` (Eixo A + limite de MB travando), `Mesada.tsx`, `MesadaMateriaModal.tsx`; (2) importar Disciplinas em lote; (3) Grade do boletim + gráfico de desempenho por matéria; (4) termômetro, lembrete mensal, virada de ano herdando config, data ao vivo; (5) Tutorial guiado do app com spotlight (`TourContext`, `TourOverlay`, 19 passos); (6) ajustes finos do tutorial (velocidade, posição do card, oferta a usuários novos) — build 0 erros em todos os blocos, sem próximos passos pendentes |
| 2026-08-08 | [Etapa 20 / Sessão 037] Início do planejamento do "Tarefas Escolares 5.0": usuário pediu PWA offline, módulo de Avaliações (agendamento de provas com nota, conectado à Mesada) e reestruturação da sidebar (menu sobrecarregado). Mockups interativos da sidebar mostrados antes de codar (rolagem interna, não remoção de itens). Implementado: `sw.js` v3 com cache do app shell + runtime (PWA offline funcional, sem fila de escrita); sidebar com rolagem interna e depois sem os blocos "Filtrar por Status"/"Por Disciplina" (duplicados da página Tarefas, removidos a pedido); módulo Avaliações completo (migration `013_avaliacoes`, página `/avaliacoes`, sincronização de conceito com `MesadaContext.lancarNota()`, integração colorida na Agenda com criação direta, bloco na Visão Geral). Build 0 erros em cada etapa; usuário testou criação de avaliação e a rolagem da sidebar em produção local |
| 2026-08-14 | [Etapa 20 / Sessão 037b] Bugfixes + planejamento v6.0: e-mail do responsável diagnosticado (limitação do domínio de teste do Resend, não é bug — confirmado via `query_logs`), foto pela galeria corrigida (`capture="environment"` removido de `ImportarImagemModal.tsx`), e criada especificação completa `docs/V6_ESPECIFICACAO_INTEGRACAO_TEAMS.md` para captura automática de atividades do Microsoft Teams — inclui pesquisa de viabilidade (Graph API exige consentimento do TI da escola) e caminho recomendado (lembrete diário + importação por foto). Nenhum código do recurso v6.0 implementado — planejamento para a próxima conversa |

---

## 25. Arquivos do Sistema de Memória

| Arquivo | Função |
|---|---|
| `MEMORY.md` | Fonte de verdade completa do projeto |
| `MEMORY_CORE.md` | Estado operacional atual — "cérebro ativo" |
| `SESSIONS/NNN.md` | Log individual de cada sessão — **só existe até `016.md`** (Sessão 016, 2026-05-22); a partir da Sessão 017 o log passou a viver só em `cloud.md` (formato unificado `[Etapa X / Sessão Y]`), então esta pasta não é mais atualizada. Sessões 001–005 são o único registro detalhado dessas sessões; 006–016 se sobrepõem ao que `cloud.md` também registra |
| `cloud.md` | Controle de etapas e continuidade entre conversas |
| `CLAUDE.md` | Instruções automáticas de início e fim de sessão |

---

*Este arquivo é a fonte de verdade do projeto. Sempre atualizar ao final de cada sessão.*
