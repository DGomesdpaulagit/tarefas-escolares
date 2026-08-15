# Tarefas Escolares v6.0 — Especificação: Captura de atividades do Microsoft Teams

**Documento de planejamento para iniciar uma NOVA conversa.**
**Criado em:** 2026-08-14
**Status:** 📋 Planejamento — nenhum código implementado. **Tem uma decisão bloqueante na seção 3 que precisa ser resolvida antes de codar.**
**Ordem de execução:** vem depois do "Tarefas Escolares 5.0" (PWA offline + Avaliações + sidebar, Sessão 037) — ver `docs/ROADMAP.md`.

---

## 1. Pedido original do usuário (registrado literalmente)

> "Quero que já deixe tudo documentado, porque quero que quando chegar uma nova atribuição ou uma nova notificação dentro do Teams, que é a plataforma que a minha escola usa, já fique salvo dentro do aplicativo pra não perder nada. Então tipo se tiver alguma atividade que eu não vi no Teams e passou do prazo, quero que isso fique registrado também. [...] Definir uma hora pra ver lá no sistema, ver lá no Teams, atualizar [...] criar as novas tarefas, as que passaram, as que já foram concluídas. E através dessa automatização ler a tarefa também e deixar claro as observações dela, tipo o que que tem que fazer, os módulos de onde veio, que veio do Teams, a matéria, tudo."

Resumo do pedido:
1. Toda nova atribuição/notificação que aparecer no Microsoft Teams (plataforma da escola) deve **virar uma tarefa no app automaticamente**, sem o usuário ter que digitar manualmente.
2. Isso inclui **atividades que passaram do prazo sem o usuário perceber no Teams** — não é só capturar o que está em dia.
3. A automação roda **numa hora definida** (ex: uma vez por dia), checa o Teams e sincroniza: cria as novas, atualiza status das existentes (concluída/passou do prazo).
4. Cada tarefa importada deve trazer **o máximo de detalhe possível**: o que fazer (observação/descrição), de qual módulo/atividade veio, a disciplina, e a origem marcada como Teams.

---

## 2. O que já existe hoje (reaproveitar, não recriar)

- **Campo `origin` em `tasks`** já tem a opção `"TEAMS"` pronta (`ORIGENS` em `client/src/lib/tarefasData.ts`) — o app já antecipava esse caso, só nunca foi preenchido automaticamente.
- **Campos `description` e `notes`** em `tasks` já existem e cobrem "o que fazer" / observações — não precisa de coluna nova no banco.
- **Pipeline de importação por IA já existe e funciona** (v5.0 interna, Sessão 031-033): `ImportarImagemModal.tsx` → Storage (`task-images`) → Edge Function `analisar-imagem-tarefas` (Gemini) → tela de revisão (`RevisaoCandidatasTarefas.tsx`) → criação em lote. Hoje só extrai `title`, `subject_name`, `due_date`, `priority`, `confidence` — **não** extrai descrição/módulo ainda (ver seção 4).
- **`notificationService.ts` + `sw.js`** já sabem disparar notificação local numa hora específica (usado hoje pros lembretes de prazo) — mesma base pro lembrete "hora de checar o Teams" do caminho recomendado (seção 3B).
- **Sistema de status automático** (`getStatusEfetivo`, expiração às 23:59:59) já marca uma tarefa como "Passou do Prazo" sozinho a partir da `due_date` — se uma atividade atrasada do Teams virar tarefa com a data certa, ela já aparece corretamente marcada sem lógica nova.

---

## 3. Decisão bloqueante — Graph API real vs. caminho semi-automatizado

Pesquisei antes de documentar, porque essa decisão muda a arquitetura inteira.

### 3A. Integração real via Microsoft Graph API (o que o pedido descreve literalmente)

O Microsoft Teams para Educação expõe as atribuições via **Education APIs do Microsoft Graph** (`educationAssignment`, `educationUser/assignments`). Tecnicamente existe o endpoint certo.

**O problema:** segundo a documentação oficial da Microsoft, **para um app se conectar às Education APIs, o administrador de TI da escola precisa conceder consentimento primeiro** — isso vale mesmo para permissões delegadas (por usuário) como `EduAssignments.ReadWriteBasic`. Não existe um caminho onde um estudante, sozinho, autoriza um app terceiro a ler as atribuições dele sem essa aprovação prévia do admin. Muitas escolas, inclusive, desligam completamente o "consentimento de usuário" no tenant do Microsoft 365 Educação por política de segurança — nesse caso nem a tentativa de login OAuth funciona.

**Conclusão prática:** esse caminho só é viável se **a escola do usuário topar liberar isso** — o que não é uma decisão técnica, é uma conversa com a coordenação/TI da escola pedindo o registro de um app e a concessão de consentimento admin. Nada disso posso fazer ou prever sozinho.

Fontes: [Overview of Microsoft Graph permissions](https://learn.microsoft.com/en-us/graph/permissions-overview), [EduAssignments.Read.All](https://graphpermissions.merill.net/permission/EduAssignments.Read.All), [Integrate your Teams app with education assignments](https://learn.microsoft.com/en-us/graph/msgraph-customer-teamsapps).

### 3B. Caminho recomendado — semi-automatizado, sem depender da escola

Em vez de ler o Teams diretamente, reaproveitar o que **já funciona hoje sem pedir permissão a ninguém**:

1. **Lembrete diário numa hora fixa** (usuário escolhe, ex: 20h) — notificação local: *"Hora de checar o Teams"*.
2. Toque na notificação abre o app já no fluxo de **importar por foto** (o mesmo que já existe).
3. Usuário tira um print da tela de atribuições do Teams (a lista inteira, incluindo o que já passou do prazo — o Teams mostra isso normalmente).
4. A IA (Gemini, já integrado) lê o print e cria as tarefas candidatas — com o prompt melhorado (seção 4) pra também capturar observação/módulo e já marcar `origin: "TEAMS"`.
5. Datas que já passaram do prazo, viradas em tarefa, já nascem corretas — o app já marca "Passou do Prazo" sozinho pela data.

Isso não é 100% automático (o usuário ainda tira o print), mas é **"automático o suficiente"**: um lembrete + um toque, sem precisar de aprovação de TI da escola, sem risco de ficar bloqueado por política do tenant, e sem custo (Gemini free tier já em uso). É essencialmente o que o próprio usuário descreveu ("definir uma hora pra ver lá o Teams, atualizar") — só formalizado com lembrete + import já pronto.

**Recomendação: seguir 3B agora.** Se um dia a escola liberar acesso via TI, 3A vira um upgrade posterior sem quebrar nada do que foi feito em 3B (a Edge Function de análise continua a mesma, só ganharia uma fonte de dados adicional).

---

## 4. O que precisa mudar no código (caminho 3B)

- **Prompt da Edge Function `analisar-imagem-tarefas`** (`supabase/functions/analisar-imagem-tarefas/index.ts`): hoje só extrai `title`/`subject_name`/`due_date`/`priority`/`confidence`. Adicionar extração de **`description`** (o que precisa ser feito, módulo/unidade de onde veio a atividade) e o array de retorno passa a incluir isso. Ajustar `normalizarCandidata` e o tipo `CandidataFinal` de acordo.
- **`origin`**: quando a importação vier desse fluxo específico (botão "Importar do Teams", não o genérico), pré-preencher `origin: "TEAMS"` nas tarefas candidatas antes de criar — hoje `origin` nem é tocado pelo pipeline de imagem.
- **Novo ponto de entrada** — ou um botão dedicado "Importar do Teams" (visualmente igual ao de foto, mas já some `origin: TEAMS` e ajusta o texto/prompt pro contexto Teams), ou reaproveitar o seletor existente (`NovaTarefaModal`/`CriarNaAgendaModal`) com uma opção a mais.
- **Lembrete diário configurável** — precisa de: (a) um horário escolhido nas Configurações (reaproveita o padrão de `notification_settings`), (b) agendamento local via `notificationService`/`sw.js` (já existe o mecanismo, falta o gatilho horário fixo — hoje os lembretes são por proximidade de prazo, não por hora do dia) ou um `pg_cron` + push real (mesmo padrão do relatório mensal da v4.0) se quiser que funcione mesmo com o app fechado.
- **"Atualizar as que já foram concluídas"**: o print do Teams normalmente mostra o que está "entregue"/"concluído" — vale a IA também sinalizar isso no JSON (`status_sugerido`) pra já marcar como concluída na revisão, em vez do usuário fazer manualmente.

---

## 5. Decisões pendentes — resolver no início da próxima conversa

1. **Confirmar o caminho 3B** (recomendado) ou levar a conversa com a escola primeiro sobre 3A — sem essa resposta não dá pra desenhar a tela.
2. **Horário do lembrete**: fixo (ex: sempre 20h) ou configurável pelo usuário nas Configurações?
3. **Lembrete só quando o app está aberto** (notificação local, mais simples) **ou mesmo com o app fechado** (push real via `pg_cron`, mesmo padrão da v4.0, mais robusto mas dá mais trabalho)?
4. Nome do botão/entrada — "Importar do Teams" como opção própria, ou só uma variação da importação por foto já existente?

---

## 6. Fora de escopo (por enquanto)

- Leitura automática via Graph API sem intervenção do usuário (depende de 3A, fora do controle do projeto).
- Ler o conteúdo de mensagens/chat do Teams (só atribuições/atividades, que é o que o pedido original menciona).
- Sincronização bidirecional (marcar como concluída no app e refletir de volta no Teams) — não pedido, e o Teams não expõe isso a apps sem a mesma barreira de admin consent da seção 3A.
