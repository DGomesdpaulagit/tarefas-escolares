# MEMORY_CORE.md — Cérebro Ativo do Projeto
> Estado operacional atual. Atualizado a cada sessão relevante.
> Complementa o MEMORY.md (fonte de verdade completa) e o cloud.md (histórico sessão a sessão).

---

## Estado atual

**✅ v2.1.0 base** + **✅ v3.0 (Mesada + Tutorial)** + **✅ v4.0 (relatório ao responsável)** + **✅ v4.1 (painel completo do responsável, link sem login)** + **✅ v5.0 (importação por foto e áudio via IA)** + **✅ Avaliações + PWA offline + sidebar reestruturada** (Sessão 037, "Tarefas Escolares 5.0") — todas em produção, na branch **única** `main`.

**📋 v6.0 (integração com Microsoft Teams) — planejada, não implementada.** Especificação completa em `docs/V6_ESPECIFICACAO_INTEGRACAO_TEAMS.md`. Acesso direto ao Teams via Microsoft Graph API depende de consentimento do TI da escola (fora do controle do projeto); caminho recomendado é lembrete diário + importação por foto (já existente). Decisões da seção 5 do documento precisam ser confirmadas com o usuário antes de codar.

Sistema de memória distribuída:
- `cloud.md` → controle de etapas/sessões e continuidade entre conversas (lido primeiro a cada sessão nova)
- `MEMORY.md` → fonte de verdade completa do projeto
- `MEMORY_CORE.md` → este arquivo, resumo operacional enxuto
- `CLAUDE.md` → instruções automáticas de início e fim de sessão
- `CHANGELOG.md`, `BUGS.md`, `PROMPTS.md`, `LINKS.md` → registros temáticos

---

## Próximo passo

**v6.0 — integração com o Microsoft Teams**, quando o usuário abrir a próxima conversa. **Ler `docs/V6_ESPECIFICACAO_INTEGRACAO_TEAMS.md` inteiro antes de codar** e confirmar com o usuário as decisões da seção 5 do documento (caminho 3A vs 3B, horário do lembrete, tipo de notificação, nome do botão). Não presumir escopo.

Pendências conhecidas, não bloqueantes:
- Domínio próprio para o Resend (permitiria cadastrar responsável com e-mail de terceiros) — sem decisão tomada, usuário perguntou sobre opção grátis mas nada foi decidido
- Módulo de Mesada (`docs/V3_ESPECIFICACAO_MODULO_MESADA.md` seção 10): histórico por ano, exportação, cruzamento com Disciplinas
- Melhorias candidatas em `docs/ROADMAP.md`: resumo semanal automático, exportar Agenda para `.ics`, widget de tarefas do dia, compartilhamento de tarefa avulsa, renomear o app (intenção registrada, sem nome definido)
- `docs/CHECKLIST_PUBLICACAO.md`: lista do que fazer **se e quando** o app for publicado publicamente — não é trabalho em andamento

---

## Regra fundamental (revertida em 2026-07-23 — atenção se ler versões antigas deste arquivo)

A regra antiga "Mesada nunca vai para `main`" **não vale mais**. Decisão do usuário (Sessão 029a): mesclar tudo em `main` porque só o pai dele (que banca a mesada) acessa o link, com autorização plena. Ponto de retorno seguro: tag `v2.1.0-publico`. Proteção técnica remanescente: feature flag `VITE_ENABLE_MESADA_MODULE` (ausente/`false` por padrão).

---

## Regras do sistema

- Não quebrar código funcional
- Não alterar arquitetura sem solicitação explícita
- Sempre atualizar `cloud.md` + `MEMORY.md` (e este arquivo, quando o estado geral mudar) após cada sessão relevante
- Sempre fazer commit + push após alterações relevantes (push funciona normalmente neste ambiente desde a Sessão 028, credenciais configuradas)
- Segredos de provedor externo (Resend, Google Gemini, VAPID) nunca em `.env` do cliente nem colados em chat — sempre secret de Edge Function, configurado pelo usuário no painel do Supabase

---

## Última sessão relevante

Ver `cloud.md` para o histórico completo, sessão a sessão. Resumo do estado no momento desta atualização (2026-08-14, Sessão 037b): "Tarefas Escolares 5.0" entregue (PWA offline, módulo Avaliações conectado à Mesada, sidebar reestruturada) na Sessão 037 (2026-08-08); nesta sessão seguinte (037b), diagnosticado o erro de e-mail do responsável (limitação do Resend, não é bug), corrigida a importação de foto pela galeria, e documentada a especificação completa da v6.0 (integração com Microsoft Teams) para a próxima conversa.
