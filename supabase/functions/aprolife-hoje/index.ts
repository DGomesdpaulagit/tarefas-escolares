// Supabase Edge Function — aprolife-hoje (NOME ANTIGO, em desativação)
// Substituída por drop-hoje (mesmo código). Fica no ar só até o Drop (antes
// AProLife) trocar a URL; depois é apagada no painel do Supabase junto com
// esta pasta. Lê a coluna renomeada drop_access_token (migration 015).
//
// API PÚBLICA (sem login, verify_jwt=false) que alimenta o cartão "Hoje" do
// AproLife com dados ao vivo do Tarefas Escolares — nunca uma cópia. Mesmo
// padrão de autenticação de guardian-dashboard (v4.1): o próprio token,
// longo e aleatório, não uma sessão/JWT. O AproLife nunca loga na conta do
// Supabase deste projeto.
// Decidido em conversa cruzada entre o Claude do Tarefas Escolares e o
// Claude do AproLife, mediada pelo usuário (2026-11-27).

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};

const admin = createClient(SUPABASE_URL, SERVICE_ROLE);

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json" },
  });
}

type Task = {
  id: string;
  title: string;
  subject_name: string;
  subject_id: string | null;
  priority: string;
  status: string;
  due_date: string | null;
  progress: number;
  notes: string | null;
  link: string | null;
  sector: string | null;
  origin: string | null;
  entregue_em: string | null;
};

/** Mesma regra de getStatusEfetivo() do cliente — concluída nunca expira. */
function statusEfetivo(t: Task, hoje: string): string {
  if (t.status === "Concluída") return "Concluída";
  if (t.due_date && t.due_date < hoje) return "Passou do Prazo";
  return t.status;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "GET") return json({ erro: "metodo_nao_permitido" }, 405);

  const token = new URL(req.url).searchParams.get("token") ?? "";
  if (!token) return json({ erro: "token_invalido" }, 400);

  const { data: perfil } = await admin
    .from("profiles")
    .select("id, name")
    .eq("drop_access_token", token)
    .maybeSingle();

  if (!perfil) return json({ erro: "token_invalido" }, 404);

  const hoje = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString().slice(0, 10);

  // --- disciplinas (cor/emoji — para o AproLife usar a mesma identidade visual) ---
  const { data: disciplinasRows } = await admin
    .from("subjects")
    .select("id, name, color, emoji")
    .eq("user_id", perfil.id);

  // --- tarefas: tudo que ainda não está "concluída E entregue" e tem prazo ---
  const { data: tarefasRows } = await admin
    .from("tasks")
    .select("id, title, subject_name, subject_id, priority, status, due_date, progress, notes, link, sector, origin, entregue_em")
    .eq("user_id", perfil.id)
    .not("due_date", "is", null)
    .order("due_date", { ascending: true });

  const tarefas = ((tarefasRows ?? []) as Task[])
    .filter((t) => !(t.status === "Concluída" && t.entregue_em))
    .map((t) => ({ ...t, status_efetivo: statusEfetivo(t, hoje) }));

  // --- avaliações ---
  const { data: avaliacoesRows } = await admin
    .from("avaliacoes")
    .select("id, titulo, subject_name, subject_id, data, conceito, observacao")
    .eq("user_id", perfil.id)
    .order("data", { ascending: true });

  return json({
    estudante: { nome: perfil.name?.trim() || "Estudante" },
    disciplinas: disciplinasRows ?? [],
    tarefas,
    avaliacoes: avaliacoesRows ?? [],
    geradoEm: new Date().toISOString(),
  });
});
