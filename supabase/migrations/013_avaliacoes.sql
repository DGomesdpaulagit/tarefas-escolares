-- ============================================================
-- Módulo Avaliações (v5.0 geral) — agendamento de provas/avaliações
-- com conceito (mesmo padrão MB/B/R/I da Mesada). Independente da
-- Mesada: funciona com o módulo desabilitado. Quando a disciplina
-- da avaliação também existe como mesada_materia, o app sincroniza
-- o conceito lançado com mesada_notas (feito em código, reusando
-- MesadaContext.lancarNota — não duplicado aqui em SQL).
-- ============================================================

CREATE TABLE IF NOT EXISTS public.avaliacoes (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  titulo       TEXT NOT NULL,
  subject_id   UUID REFERENCES public.subjects(id) ON DELETE SET NULL,
  subject_name TEXT NOT NULL DEFAULT '',
  data         DATE NOT NULL,
  conceito     TEXT CHECK (conceito IN ('MB', 'B', 'R', 'I')),
  observacao   TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_avaliacoes_user_id ON public.avaliacoes(user_id);
CREATE INDEX IF NOT EXISTS idx_avaliacoes_data ON public.avaliacoes(data);
CREATE INDEX IF NOT EXISTS idx_avaliacoes_subject_id ON public.avaliacoes(subject_id);

ALTER TABLE public.avaliacoes ENABLE ROW LEVEL SECURITY;

-- (select auth.uid()) já otimizado desde o início, seguindo a lição da
-- auditoria da Sessão 035 (auth_rls_initplan).
CREATE POLICY "avaliacoes_select_own" ON public.avaliacoes
  FOR SELECT USING ((select auth.uid()) = user_id);

CREATE POLICY "avaliacoes_insert_own" ON public.avaliacoes
  FOR INSERT WITH CHECK ((select auth.uid()) = user_id);

CREATE POLICY "avaliacoes_update_own" ON public.avaliacoes
  FOR UPDATE USING ((select auth.uid()) = user_id);

CREATE POLICY "avaliacoes_delete_own" ON public.avaliacoes
  FOR DELETE USING ((select auth.uid()) = user_id);

CREATE TRIGGER avaliacoes_updated_at
  BEFORE UPDATE ON public.avaliacoes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
