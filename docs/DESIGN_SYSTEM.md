# Design System — Tarefas Escolares ("Academic Dark/Light")

Documento de referência do visual/interface do projeto, extraído diretamente do código-fonte (`client/src/index.css`, `client/index.html`, componentes `ui/`, `Sidebar.tsx`, `TarefaCard.tsx`, `TarefaForm.tsx`, `Home.tsx`), para replicar o mesmo estilo em outro projeto.

Stack usada para implementar isso: **React + Tailwind CSS v4 + shadcn/ui (Radix)**.

---

## 1. Cores

### 1.1 Variáveis "de marca" (usadas direto em `style={{ backgroundColor: 'var(--bg-base)' }}` ou classes `bg-[var(--bg-base)]`)

Estas são as variáveis que o app realmente usa no dia a dia (mais simples que o sistema shadcn completo da seção 1.2):

| Variável | Tema escuro (`.dark`) | Tema claro (`:root`) | Função |
|---|---|---|---|
| `--bg-base` | `#0f1117` | `#f0f3f8` | Fundo da página inteira |
| `--bg-surface` | `#13151f` | `#e6eaf3` | Fundo de sidebar, topbar, superfícies secundárias |
| `--bg-card` | `#1a1d27` | `#ffffff` | Fundo de cards, modais |
| `--bg-card-hover` | `#1e2130` | `#f5f7fc` | Hover de card |

**Cor de destaque (accent) — âmbar, igual nos dois temas:** `#f59e0b` (amber-500), com `#fbbf24` (amber-400) para hover/estado ativo e `#f59e0b1f`–`#f59e0b40` (mesma cor em ~12–25% de opacidade) para fundos suaves de badge/pill. Essa é a cor de identidade do produto — todo botão primário, link ativo, barra de progresso e destaque usa ela. Em texto preto sobre fundo âmbar (botões primários), o texto fica `#000000` (`text-black`), não branco.

**Texto** (classes Tailwind, remapeadas automaticamente no tema claro — ver seção 1.4):
| Uso | Tema escuro | Tema claro (remapeado via CSS) |
|---|---|---|
| Texto principal | `#ffffff` / `#f1f5f9` (slate-100) | `#0f172a` |
| Texto secundário | `#cbd5e1` (slate-300) | `#334155` |
| Texto terciário/labels | `#94a3b8` (slate-400) | `#475569` |
| Texto apagado/metadado | `#64748b` (slate-500) | `#64748b` (mantido) |

**Bordas:** `rgba(255,255,255,0.08)` no escuro (`border-white/8`), remapeada para `rgba(15,23,42,0.10)` no claro.

**Status semânticos (usados em badges, bordas, ícones — iguais nos dois temas):**
| Estado | Cor | Uso |
|---|---|---|
| Sucesso / Concluída | `#10b981` (emerald-500) | Status concluído, barra de progresso ao concluir, valores positivos |
| Erro / Atrasada / Destrutivo | `#ef4444` (red-500) | Status "Passou do Prazo", botão excluir, avisos críticos |
| Aviso / Em andamento | `#f59e0b` (= a cor de destaque) | Status "Em Andamento", alertas de atenção |
| Neutro / Não iniciada | `#94a3b8` (slate-400) | Status "Não iniciada", valores neutros |
| Info (links) | `#60a5fa` (blue-400) | Links de referência dentro de cards |

**Status das "tarefas" especificamente (função `getStatusColor`, `lib/tarefasData.ts`):**
```ts
"Concluída"        → "#10b981"
"Em Andamento"      → "#f59e0b"
"Não iniciada"      → "#94a3b8"
"Passou do Prazo"   → "#ef4444"
```

**Padrão de badge com cor dinâmica** (usado pra status, disciplina, prioridade etc.) — a cor nunca é sólida no fundo, é sempre a mesma cor em opacidade baixa + borda na mesma cor em opacidade média + texto na cor cheia:
```tsx
style={{
  backgroundColor: `${cor}20`,  // ~12% opacidade (hex suffix 20 = 32/255)
  color: cor,                    // cor cheia
  border: `1px solid ${cor}40`,  // ~25% opacidade
}}
```

### 1.2 Variáveis shadcn/ui completas (sistema `oklch`, usado pelos componentes de `components/ui/*`)

O projeto usa **duas camadas** de cor: a "de marca" acima (hex, usada manualmente no JSX) e esta camada shadcn (formato `oklch`, usada pelos componentes genéricos como `Button`, `Input`, `Select`). As duas convivem — a camada shadcn é mais neutra/cinza, a de marca é o âmbar + cores de matéria.

```css
:root {
  --radius: 0.65rem;
  --primary: oklch(0.769 0.188 70.08);              /* = o mesmo âmbar, em oklch */
  --primary-foreground: oklch(0.1 0 0);              /* quase preto */
  --background: oklch(0.965 0.004 264);
  --foreground: oklch(0.15 0.012 264);
  --card: oklch(1 0 0);
  --card-foreground: oklch(0.15 0.012 264);
  --secondary: oklch(0.935 0.006 264);
  --secondary-foreground: oklch(0.3 0.012 264);
  --muted: oklch(0.935 0.006 264);
  --muted-foreground: oklch(0.5 0.015 264);
  --accent: oklch(0.91 0.008 264);
  --destructive: oklch(0.577 0.245 27.325);          /* vermelho */
  --border: oklch(0 0 0 / 9%);
  --input: oklch(0 0 0 / 10%);
  --ring: oklch(0.769 0.188 70.08 / 40%);             /* anel de foco = âmbar 40% */
  --sidebar: oklch(0.94 0.006 264);
  --chart-1: oklch(0.769 0.188 70.08);                /* âmbar */
  --chart-2: oklch(0.696 0.17 162.48);                /* verde */
  --chart-3: oklch(0.577 0.245 27.325);                /* vermelho */
  --chart-4: oklch(0.6 0.2 264);                       /* azul */
  --chart-5: oklch(0.7 0.15 300);                      /* roxo */
}

.dark {
  --primary: oklch(0.769 0.188 70.08);                /* âmbar — igual no claro/escuro */
  --background: oklch(0.11 0.008 264);
  --foreground: oklch(0.92 0.005 264);
  --card: oklch(0.145 0.01 264);
  --secondary: oklch(0.19 0.01 264);
  --muted-foreground: oklch(0.55 0.015 264);
  --accent: oklch(0.22 0.01 264);
  --destructive: oklch(0.577 0.245 27.325);
  --border: oklch(1 0 0 / 8%);
  --input: oklch(1 0 0 / 10%);
  --sidebar: oklch(0.13 0.009 264);
  /* chart-1..5 iguais ao claro */
}
```

### 1.3 Cores de disciplina/categoria (uma cor fixa por "matéria", `MATERIAS_CORES`)

Usado para colorir badges, barra lateral de card, pontos na Agenda etc. — cada categoria tem uma cor própria, consistente em todo o app:

```ts
Português: "#f59e0b"       Artes: "#ec4899"           Filosofia: "#8b5cf6"
Química: "#06b6d4"         "Interfaces Web": "#3b82f6" "Banco de Dados": "#10b981"
Matemática: "#f97316"      Física: "#84cc16"           História: "#a78bfa"
Geografia: "#34d399"       Biologia: "#22d3ee"         "Educação Física": "#f43f5e"
Inglês: "#60a5fa"
```
Fallback para categoria sem cor definida: `#94a3b8` (cinza neutro). **Sugestão pro Projeto de Leitura:** mesma lógica, mas a "categoria" vira gênero/tipo de livro (Ficção, Não-ficção, Poesia, HQ, etc.) — reaproveite essa paleta como está, ela já foi desenhada pra ser distinguível e não "gritar" junto com o âmbar de destaque.

### 1.4 Variáveis CSS? Sim. Modo escuro?

- **Sim, usa variáveis CSS** (`:root` / `.dark`), não hardcode de cor espalhado pelo JSX (exceto as cores de status/matéria, que são constantes JS reaproveitadas via `style={{ color: ... }}`).
- **Dark é o padrão** (`ThemeProvider defaultTheme="dark"`), mas o **claro é 100% suportado e alternável** pelo usuário (switch em Configurações, persistido no Supabase). A troca é feita adicionando/removendo a classe `.dark` no `<html>`.
- Importante: como o app foi construído com classes Tailwind "escuras" direto no JSX (`text-white`, `text-slate-300`, `border-white/10`...) em vez de sempre usar `dark:`, o tema claro funciona via um bloco de **overrides globais** que reescreve essas classes quando `.dark` NÃO está presente (ver seção 9). Pra um projeto novo, é mais limpo já nascer usando variáveis CSS em vez desse truque — mas documentando aqui porque é assim que este projeto resolveu.

---

## 2. Fontes

- **Display (títulos, números, métricas, marca):** `Space Grotesk`, pesos **500/600/700**. Carregada via Google Fonts.
- **Corpo (texto corrido, labels, botões):** `Inter`, pesos **400/500/600**. Carregada via Google Fonts, e é o `font-family` padrão do `<body>`.

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap"
  rel="stylesheet"
/>
```
```css
body {
  font-family: 'Inter', system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}
```
Uso de `Space Grotesk` no JSX é pontual, via classe utilitária: `className="font-['Space_Grotesk']"`.

**Tamanhos/pesos típicos observados no código:**
| Elemento | Tamanho | Peso | Fonte |
|---|---|---|---|
| Título de página (H1) | `text-2xl` (24px) | `font-bold` (700) | Space Grotesk |
| Título de card/seção | `text-lg`/`text-sm font-semibold` | 600–700 | Space Grotesk |
| Número grande (métrica, %) | `text-xl`–`text-2xl` | `font-bold` | Space Grotesk |
| Corpo / label de botão | `text-sm` (14px) | 400–500 | Inter |
| Texto de card (título da tarefa) | `text-sm` | `font-medium` (500) | Inter |
| Badge/pill | `text-xs` (12px) | `font-medium` | Inter |
| Metadado/legenda (datas, contadores) | `text-xs`/`text-[10px]`/`text-[9px]` | 400–500 | Inter |
| Rótulo "uppercase" de seção (ex: "NAVEGAÇÃO") | `text-xs uppercase tracking-wider` | 400 | Space Grotesk |

---

## 3. Emojis e ícones

- **Emoji:** usado bastante, principalmente como "identidade visual" de cada disciplina (um emoji por matéria, `MATERIAS_EMOJIS`, ex: Português 📚, Matemática 📘, Inglês 🇬🇧) e em títulos de página mobile (ex: 🏠 Visão Geral, 📚 Tarefas). Também em badges de prioridade: 🔴 Alta, 🟡 Média, 🟢 Baixa. E em status de card: ✓ ✕ ⟳ ○ como ícone textual dentro do badge de status.
- **Biblioteca de ícones:** **[Lucide React](https://lucide.dev/icons)** (`lucide-react`) — todo ícone "de UI" (menu, calendário, configurações, lixeira, lápis, seta) vem de lá, em `outline`, tamanhos pequenos (`size={11}` a `size={20}` tipicamente), sempre com `aria-hidden="true"` quando é decorativo.

---

## 4. Layout

- **Estrutura geral:** sidebar fixa à esquerda (`w-64` = 256px) + área de conteúdo `flex-1`. Em mobile, a sidebar vira um drawer que desliza (`translate-x-0` / `-translate-x-full`) com overlay escuro atrás (`bg-black/50`).
- **Largura máxima de conteúdo:** o container genérico do Tailwind limita a `max-width: 1280px` (`1024px+`), mas a maioria das páginas do app usa a largura total disponível dentro da área de conteúdo (sem max-width extra) — o layout é "painel", não "documento centralizado".
- **Espaçamento:** paddings de página em `p-4 sm:p-6` (16px → 24px). Gaps entre elementos quase sempre em múltiplos de `0.5rem`/`1rem` (classes `gap-2`, `gap-3`, `gap-4`). Cards internos usam `p-4`/`p-5`.
- **Cantos arredondados:** hierarquia clara por "importância" do elemento —
  - Pílulas/badges: `rounded-full`
  - Botões, inputs, selects: `rounded-md`/`rounded-lg` (~8–10px)
  - Cards menores (mini-card de tarefa): `rounded-lg`/`rounded-xl`
  - Cards grandes/seções (dashboard, modais): `rounded-2xl` (16px)
  - Variável base: `--radius: 0.65rem` (~10.4px), de onde `sm`/`md`/`lg`/`xl` derivam (`calc(var(--radius) ± Npx)`)
- **Sombras:** discretas, só em hover (`hover:shadow-lg`, `hover:shadow-black/30` no escuro, `hover:shadow-red-500/10` em cards de erro). Não há sombra "de repouso" nos cards — eles se diferenciam do fundo por borda sutil (`border-white/8`), não por sombra.
- **Bordas:** `1px solid`, quase sempre em opacidade baixa sobre o fundo (`border-white/8` = 8% branco no escuro). É o principal jeito de separar card do fundo, mais do que cor de fundo diferente.

---

## 5. Cabeçalho da data

Barra no topo da área de conteúdo (não da sidebar), mostrando a data de hoje por extenso, centralizada, atualizando sozinha a cada hora (sem precisar recarregar a página):

```tsx
function useDataDeHoje(): Date {
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setAgora(new Date()), 60 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);
  return agora;
}

function DataDeHoje({ className = "" }) {
  const hoje = useDataDeHoje();
  const { idioma } = useIdioma(); // pt-BR / en / es
  const label = hoje.toLocaleDateString(idioma, {
    weekday: "long", day: "2-digit", month: "long", year: "numeric",
  });
  const labelCapitalizado = label.charAt(0).toUpperCase() + label.slice(1);
  return (
    <span className={`text-sm text-slate-500 font-medium whitespace-nowrap ${className}`}>
      {labelCapitalizado}
    </span>
  );
}
```
- **Formato:** `Intl`/`toLocaleDateString` nativo do navegador, no idioma ativo — em pt-BR vira por exemplo **"Terça-feira, 03 de novembro de 2026"** (primeira letra maiúscula, resto minúsculo, dia com 2 dígitos).
- **Posição desktop:** barra própria logo acima do conteúdo, grid de 3 colunas (`grid-cols-[1fr_auto_1fr]`), data **centralizada**, menu do usuário à direita, coluna esquerda vazia (reservada/simétrica). Fundo `--bg-surface`, borda inferior sutil.
- **Posição mobile:** dentro da topbar mobile (que também tem o botão de abrir o menu e o título da página), a data fica menor (`text-[11px]`), embaixo do título, dentro do mesmo bloco.
- **Estilo:** `text-sm text-slate-500 font-medium` — discreta, não é destaque visual, é só contexto.

---

## 6. Componentes

### 6.1 Botões (via shadcn `Button`, `class-variance-authority`)
```
base: inline-flex items-center justify-center gap-2 rounded-md text-sm font-medium
      transition-all disabled:opacity-50 h-9 px-4 py-2 (tamanho "default")

default (primário):   bg-primary text-primary-foreground hover:bg-primary/90
destructive:           bg-destructive text-white hover:bg-destructive/90
outline (secundário):  border bg-transparent hover:bg-accent
secondary:              bg-secondary text-secondary-foreground hover:bg-secondary/80
ghost:                  hover:bg-accent (sem fundo nem borda em repouso)
link:                   text-primary underline-offset-4 hover:underline
```
Na prática, o botão **primário real** do app usa a cor de marca diretamente, não a variante `default` do shadcn:
```
"bg-amber-500 hover:bg-amber-400 text-black font-semibold"
```
Botão **secundário/outline** típico:
```
"border-white/10 text-slate-300 hover:bg-white/10 hover:text-white bg-transparent"
```
Botão **excluir/destrutivo** típico (com confirmação em 2 cliques — primeiro clique muda o texto pra "Confirmar?" e reverte sozinho em 3s se não clicar de novo):
```
"border border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500/50"
→ ao armar a confirmação: "border-red-500 bg-red-500/10 text-red-400"
```
Tamanhos: `default` (h-9), `sm` (h-8), `lg` (h-10), `icon`/`icon-sm`/`icon-lg` (quadrados, só ícone).
**Feedback ao clicar:** `transform: scale(0.97)` com transição de 160ms em todo `button:active`.

### 6.2 Campos de texto (`Input`)
```
h-9 w-full rounded-md border bg-transparent px-3 py-1 text-base shadow-xs
focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]
```
Estilo manual usado nos formulários reais (mais forte que o default do shadcn):
```
"bg-white/5 border-white/10 text-white placeholder:text-slate-500
 focus:border-amber-500 focus:ring-amber-500/20"
```
→ foco = borda âmbar + anel de foco âmbar translúcido. Esse é o padrão: **toda borda de foco no app é âmbar**, não azul.

### 6.3 Checkboxes
Não usa `<input type="checkbox">` estilizado — usa um botão circular customizado (ex: concluir tarefa): círculo `w-5 h-5 rounded-full border-2`, borda cinza em repouso, vira verde preenchido (`#10b981`) com um ✓ em SVG quando marcado, vira vermelho e desabilitado quando a "tarefa" está com prazo vencido.

### 6.4 Selects
Componente shadcn (`Select`/`SelectTrigger`/`SelectContent`/`SelectItem`, baseado em Radix), estilizado igual ao Input (`bg-white/5 border-white/10`, foco âmbar), menu dropdown com fundo `--bg-card` e borda `border-white/10`.

### 6.5 Cards
Dois "pesos" de card:
- **Card de item de lista** (ex: tarefa): `border rounded-xl` + barra lateral colorida de 4px (`w-1`) na cor da categoria, encostada na borda esquerda arredondada. Fundo `--bg-card`, hover clareia levemente (`--bg-card-hover`) e a borda fica mais visível.
- **Card de seção/painel** (dashboard, formulários): `rounded-2xl border border-white/8 bg-[var(--bg-card)] p-5`, às vezes com animação de entrada (`fadeSlideIn`).

### 6.6 Tabelas
Não há `<table>` tradicional no app — listas são sempre cards empilhados ou grades de cards (`grid grid-cols-2/3`). Onde fazia sentido tabela (ex: grade de boletim), também foi feito com `<table>` HTML simples estilizado em Tailwind, sem um componente de tabela dedicado.

### 6.7 Etiquetas de status (badges/pills)
Padrão único reaproveitado em todo o app (status, disciplina, setor, prioridade):
```tsx
<span className="text-xs px-2 py-0.5 rounded-full font-medium inline-flex items-center gap-1"
  style={{ backgroundColor: `${cor}20`, color: cor, border: `1px solid ${cor}40` }}>
  {emoji} {texto}
</span>
```

### 6.8 Barras de progresso
```tsx
<div className="h-1.5 bg-white/5 rounded-full overflow-hidden" role="progressbar" ...>
  <div className="h-full rounded-full transition-all duration-500"
       style={{ width: `${progresso}%`, backgroundColor: concluida ? "#10b981" : "#f59e0b" }} />
</div>
```
Altura varia por contexto: `h-1.5` (card pequeno) a `h-2` (resumo da sidebar/dashboard). Sempre `rounded-full`, sempre com transição suave na largura.

### 6.9 Modais / caixas de diálogo
Padrão fixo em todo o app (tarefa, avaliação, confirmações):
```tsx
<div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4" role="dialog" aria-modal="true">
  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
  <div className="relative w-full max-w-lg bg-[var(--bg-card)] border border-white/10 rounded-2xl shadow-2xl overflow-hidden max-h-[95vh] flex flex-col">
    {/* header com título + botão X, corpo com scroll, rodapé com ações */}
  </div>
</div>
```
No **mobile** o modal nasce colado embaixo (`items-end`) como um bottom-sheet; no **desktop** fica centralizado (`sm:items-center`). Fundo escurecido com blur (`backdrop-blur-sm`) atrás.

---

## 7. Interações

- **Animação de entrada de card/lista:** `fadeSlideIn` (opacity 0→1 + translateY 8px→0), 0.3s ease-out, com `animationDelay` escalonado por índice (`index * 40ms`) pra criar efeito de "stagger" quando uma lista aparece.
- **Clique em botão:** `scale(0.97)` por 160ms (feedback tátil visual).
- **Hover de card:** borda mais visível + leve clareamento de fundo + sombra sutil, `transition-all duration-200`.
- **Hover-reveal de ações:** botões de editar/excluir dentro de um card ficam ocultos (`opacity-0`) e só aparecem no hover **no desktop** (`group-hover:opacity-100`) — no **mobile ficam sempre visíveis** (`opacity-100 sm:opacity-0`), porque não existe hover em touch.
- **Confirmação de ação destrutiva:** nunca usa `window.confirm()` nem modal extra — o próprio botão "Excluir" muda de texto/cor pro estado "Confirmar?" no primeiro clique, e reverte sozinho se não clicar de novo em 3 segundos.
- **Toasts:** biblioteca **Sonner**, para toda confirmação de sucesso/erro (criar, editar, excluir, erro de rede).
- **Sons:** Web Audio API gera efeitos sonoros curtos (concluir, desmarcar, adicionar, remover) — opcional, configurável.
- **Transição de tema:** `html { transition: background-color 0.25s ease, color 0.15s ease; }` — trocar claro/escuro não é instantâneo, suaviza.
- **`prefers-reduced-motion`:** respeitado globalmente — todas as animações/transições caem pra `0.01ms` se o usuário pediu movimento reduzido no sistema operacional.

---

## 8. Celular (responsividade)

- **Breakpoint principal:** `lg` (1024px) separa "mobile+tablet" de "desktop" pra sidebar e topbar. `sm` (640px) ajusta densidade dentro de telas pequenas.
- **Sidebar:** fixa visível em desktop (`lg:static lg:translate-x-0`); em mobile/tablet vira **drawer** fora da tela, abre por cima do conteúdo com overlay escuro, fechando ao clicar fora ou navegar.
- **Topbar:** duas versões completamente diferentes — uma só pra mobile (com botão de menu hambúrguer + título da página + emoji + data pequena) e uma só pra desktop (grid 3 colunas com data centralizada), cada uma com `hidden`/`lg:hidden` trocando qual aparece.
- **Grids de card:** `grid-cols-1` no mobile → `sm:grid-cols-2` → `lg:grid-cols-3` (ou até 6, em grades de disciplina), sempre crescendo progressivamente, nunca pulando direto pro layout desktop.
- **Formulários:** campos que ficam lado a lado no desktop (`sm:grid-cols-2`) empilham em coluna única no mobile — é o padrão em **todo** formulário do app.
- **Ações de card:** como citado na seção 7, viram sempre-visíveis no mobile em vez de hover-only.
- **Áreas tocáveis:** botões e itens de lista em mobile têm padding generoso (`py-2.5`/`py-3`) pra garantir alvo de toque confortável — não encolhe o espaçamento só porque a tela é menor.
- **PWA:** o app é instalável (manifest + ícones + service worker), com `theme-color` e metatags Apple configuradas pra parecer um app nativo quando instalado.

---

## 9. CSS principal (trecho completo, `client/src/index.css`)

```css
@import "tailwindcss";
@plugin "tailwindcss-animate";

@custom-variant dark (&:is(.dark *));

/* --- TEMA CLARO (padrão) --- */
:root {
  --radius: 0.65rem;
  --bg-base: #f0f3f8;
  --bg-surface: #e6eaf3;
  --bg-card: #ffffff;
  --bg-card-hover: #f5f7fc;
  --primary: oklch(0.769 0.188 70.08);
  /* ...resto das variáveis oklch, ver seção 1.2 */
}

/* --- TEMA ESCURO --- */
.dark {
  --bg-base: #0f1117;
  --bg-surface: #13151f;
  --bg-card: #1a1d27;
  --bg-card-hover: #1e2130;
  --primary: oklch(0.769 0.188 70.08); /* âmbar — igual ao claro */
  /* ...resto das variáveis oklch, ver seção 1.2 */
}

@layer base {
  body {
    @apply bg-background text-foreground;
    font-family: 'Inter', system-ui, sans-serif;
    -webkit-font-smoothing: antialiased;
  }
  ::-webkit-scrollbar { width: 5px; height: 5px; }
  ::-webkit-scrollbar-thumb { background: oklch(1 0 0 / 12%); border-radius: 99px; }
}

@keyframes fadeSlideIn {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0); }
}

button:active:not(:disabled) {
  transform: scale(0.97);
  transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1);
}

@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}

html { transition: background-color 0.25s ease, color 0.15s ease; }

/* Remapeia classes "escuras" (text-white, text-slate-*, border-white/N, bg-white/N)
   para tons corretos quando .dark NÃO está presente no <html> — truque específico
   deste projeto porque o JSX foi escrito com classes fixas de tema escuro em vez
   de sempre usar o prefixo dark:. Num projeto novo, prefira variáveis CSS direto. */
html:not(.dark) .text-white       { color: #0f172a !important; }
html:not(.dark) .text-slate-100   { color: #0f172a !important; }
html:not(.dark) .text-slate-400   { color: #475569 !important; }
html:not(.dark) .border-white\/8,
html:not(.dark) .border-white\/10 { border-color: rgba(15, 23, 42, 0.10) !important; }
html:not(.dark) .bg-white\/5      { background-color: rgba(15, 23, 42, 0.04) !important; }
```

O arquivo completo (279 linhas) está em `client/src/index.css` deste repositório, caso precise copiar tudo exatamente.

---

## 10. Sugestão de barra lateral para o Projeto de Leitura

O Tarefas Escolares **já tem** barra lateral fixa (`client/src/components/Sidebar.tsx`) no mesmo estilo — dá pra copiar a estrutura quase direto. Resumo de como ela é construída, pra replicar:

```tsx
<aside className="fixed top-0 left-0 h-full w-64 bg-[var(--bg-surface)] border-r border-white/8
                   z-30 flex flex-col transition-transform duration-300 ease-out
                   translate-x-0 lg:translate-x-0 lg:static lg:z-auto">

  {/* 1. Cabeçalho da marca — ícone num quadrado âmbar arredondado + nome em 2 linhas */}
  <div className="px-5 py-5 border-b border-white/8">
    <div className="flex items-center gap-2.5">
      <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
        <IconeDoApp size={16} className="text-black" />
      </div>
      <div>
        <p className="text-sm font-bold text-white font-['Space_Grotesk'] leading-none">Projeto</p>
        <p className="text-xs text-slate-500 leading-none mt-0.5">de Leitura</p>
      </div>
    </div>
  </div>

  {/* 2. Resto da sidebar rola internamente (resumo + navegação), cabeçalho fica fixo */}
  <div className="flex-1 overflow-y-auto flex flex-col">

    {/* 2a. Resumo rápido — grid 2x2 de métricas */}
    <div className="px-4 py-4 border-b border-white/8">
      <p className="text-xs text-slate-500 uppercase tracking-wider mb-3 font-['Space_Grotesk']">Resumo</p>
      <div className="grid grid-cols-2 gap-2">
        {/* cada métrica: bg-white/4 rounded-lg p-2.5 border border-white/6,
            ícone + label pequeno em cima, número grande (Space Grotesk bold) embaixo */}
      </div>
    </div>

    {/* 2b. Navegação — lista de botões, item ativo com fundo âmbar translúcido */}
    <nav className="px-3 py-3">
      <p className="text-xs text-slate-500 uppercase tracking-wider mb-2 px-2 font-['Space_Grotesk']">Navegação</p>
      {/* cada item:
        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm mb-0.5
                   {ativo ? 'bg-amber-500/15 text-amber-400 font-medium'
                          : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}"
      */}
    </nav>
  </div>
</aside>
```

**Pontos de atenção que o Tarefas Escolares já aprendeu (vale aplicar desde o início no novo projeto):**
1. **Rolagem interna desde o começo.** Não deixe resumo + navegação fixos fora de um container com `overflow-y-auto` — em telas baixas (notebook com barra de tarefas do Windows visível, por exemplo), itens de baixo da navegação ficam cortados e inacessíveis. Só o cabeçalho da marca deve ficar fixo fora da área rolável.
2. **Não acumule filtros na sidebar.** O Tarefas Escolares chegou a ter "Filtrar por Status"/"Por Disciplina" na sidebar e removeu depois — filtros de uma página específica (ex: filtrar por gênero de livro) devem morar **dentro da página**, não na navegação global, senão a sidebar cresce sem limite conforme o app ganha categorias.
3. **Mobile é drawer, não sidebar encolhida.** Abaixo de `lg` (1024px), a sidebar inteira sai da tela (`-translate-x-full`) e abre por cima do conteúdo com um botão de hambúrguer na topbar — não tente encolher os itens pra caber, é melhor escondê-la.
4. **Item ativo = fundo âmbar translúcido (`bg-amber-500/15`) + texto âmbar (`text-amber-400`)**, nunca uma barra lateral colorida ou sublinhado — esse é o padrão visual de "seleção" em toda a navegação do app (incluindo abas internas de página).
