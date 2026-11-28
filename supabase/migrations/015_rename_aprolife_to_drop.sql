-- Renomeia os nomes técnicos da integração com o Drop (app pessoal do
-- usuário, antes chamado AProLife — renomeado em 2026-11-28).
--
-- A migration 014_aprolife_integration.sql já foi aplicada em produção e NÃO
-- é renomeada nem editada: é histórico. Esta migration só troca os nomes.
--
-- RENAME preserva os valores: o token de cada usuário continua o mesmo, então
-- o link que o Drop já usa segue válido (só muda o nome da Edge Function).

ALTER TABLE public.profiles
  RENAME COLUMN aprolife_access_token TO drop_access_token;

ALTER INDEX public.idx_profiles_aprolife_token
  RENAME TO idx_profiles_drop_token;
