import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { avaliacaoService } from "@/services/avaliacaoService";
import { useAuth } from "@/contexts/AuthContext";
import type { Avaliacao } from "@/types";

type AvaliacaoInsert = Omit<Avaliacao, "id" | "user_id" | "created_at" | "updated_at">;
type AvaliacaoUpdate = Partial<Omit<Avaliacao, "id" | "user_id" | "created_at">>;

interface AvaliacoesContextValue {
  avaliacoes: Avaliacao[];
  carregando: boolean;
  adicionarAvaliacao: (a: AvaliacaoInsert) => Promise<Avaliacao>;
  atualizarAvaliacao: (id: string, a: AvaliacaoUpdate) => Promise<Avaliacao>;
  removerAvaliacao: (id: string) => Promise<void>;
  recarregar: () => Promise<void>;
  metricas: {
    total: number;
    comNota: number;
    semNota: number;
    proximas: number;
  };
}

const AvaliacoesContext = createContext<AvaliacoesContextValue | null>(null);

export function AvaliacoesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [avaliacoes, setAvaliacoes] = useState<Avaliacao[]>([]);
  const [carregando, setCarregando] = useState(true);

  const recarregar = useCallback(async () => {
    if (!user) return;
    setCarregando(true);
    try {
      const data = await avaliacaoService.list(user.id);
      setAvaliacoes(data);
    } finally {
      setCarregando(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      recarregar();
    } else {
      setAvaliacoes([]);
      setCarregando(false);
    }
  }, [user, recarregar]);

  const adicionarAvaliacao = async (a: AvaliacaoInsert): Promise<Avaliacao> => {
    if (!user) throw new Error("Usuário não autenticado");
    const nova = await avaliacaoService.create({ ...a, user_id: user.id });
    setAvaliacoes((prev) => [...prev, nova].sort((x, y) => x.data.localeCompare(y.data)));
    return nova;
  };

  const atualizarAvaliacao = async (id: string, a: AvaliacaoUpdate): Promise<Avaliacao> => {
    const atualizada = await avaliacaoService.update(id, a);
    setAvaliacoes((prev) =>
      prev.map((x) => (x.id === id ? atualizada : x)).sort((x, y) => x.data.localeCompare(y.data)),
    );
    return atualizada;
  };

  const removerAvaliacao = async (id: string) => {
    await avaliacaoService.delete(id);
    setAvaliacoes((prev) => prev.filter((a) => a.id !== id));
  };

  const hojeStr = new Date().toISOString().slice(0, 10);
  const total = avaliacoes.length;
  const comNota = avaliacoes.filter((a) => a.conceito !== null).length;
  const semNota = total - comNota;
  const proximas = avaliacoes.filter((a) => a.data >= hojeStr).length;

  return (
    <AvaliacoesContext.Provider
      value={{
        avaliacoes,
        carregando,
        adicionarAvaliacao,
        atualizarAvaliacao,
        removerAvaliacao,
        recarregar,
        metricas: { total, comNota, semNota, proximas },
      }}
    >
      {children}
    </AvaliacoesContext.Provider>
  );
}

export function useAvaliacoes() {
  const ctx = useContext(AvaliacoesContext);
  if (!ctx) throw new Error("useAvaliacoes deve ser usado dentro de AvaliacoesProvider");
  return ctx;
}
