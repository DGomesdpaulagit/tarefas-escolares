-- Integração AproLife (cartão "Hoje"): leitura ao vivo, sem copiar dados.
-- Decidido em conversa cruzada entre o Claude do Tarefas Escolares e o Claude
-- do AproLife, mediada pelo usuário (2026-11-27).

-- 1) Campo "entregue" nas tarefas — independente de "concluída" (o usuário
--    pode concluir sem ter entregue fisicamente ainda, ex: atividade de
--    caderno/papel que ainda precisa ser levada pra escola). Opcional
--    (nullable): quem não usa o recurso não é afetado em nada.
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS entregue_em timestamptz;

-- 2) Token de acesso somente-leitura por usuário, mesmo padrão já usado em
--    guardians.access_token (migration 012/v4.1): longo, aleatório, não
--    enumerável. Autenticação da Edge Function pública aprolife-hoje é o
--    próprio token, não uma sessão/JWT — o AproLife nunca precisa logar na
--    conta do Supabase deste projeto.
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS aprolife_access_token text NOT NULL DEFAULT encode(gen_random_bytes(24), 'hex');

CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_aprolife_token ON public.profiles(aprolife_access_token);
