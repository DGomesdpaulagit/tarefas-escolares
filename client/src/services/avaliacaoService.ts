import { supabase } from "@/supabase/client";
import type { Avaliacao } from "@/types";

type AvaliacaoInsert = Omit<Avaliacao, "id" | "created_at" | "updated_at">;
type AvaliacaoUpdate = Partial<Omit<Avaliacao, "id" | "user_id" | "created_at">>;

export const avaliacaoService = {
  async list(userId: string): Promise<Avaliacao[]> {
    const { data, error } = await supabase
      .from("avaliacoes")
      .select("*")
      .eq("user_id", userId)
      .order("data", { ascending: true });

    if (error) throw error;
    return (data ?? []) as Avaliacao[];
  },

  async create(avaliacao: AvaliacaoInsert): Promise<Avaliacao> {
    const { data, error } = await supabase
      .from("avaliacoes")
      .insert(avaliacao)
      .select()
      .single();

    if (error) throw error;
    return data as Avaliacao;
  },

  async update(id: string, updates: AvaliacaoUpdate): Promise<Avaliacao> {
    const { data, error } = await supabase
      .from("avaliacoes")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data as Avaliacao;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from("avaliacoes").delete().eq("id", id);
    if (error) throw error;
  },
};
