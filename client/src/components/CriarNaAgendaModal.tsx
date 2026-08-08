import { useState } from "react";
import { X, ListTodo, Flag } from "lucide-react";
import { useIdioma } from "@/contexts/LanguageContext";
import TarefaForm from "@/components/TarefaForm";
import AvaliacaoForm from "@/components/AvaliacaoForm";

interface CriarNaAgendaModalProps {
  data: string;
  onClose: () => void;
}

type Modo = "escolha" | "tarefa" | "avaliacao";

/**
 * Seletor rápido ao criar algo num dia da Agenda: tarefa comum ou avaliação
 * (prova/trabalho com data e, depois, conceito). Delega para os formulários
 * já existentes de cada um.
 */
export default function CriarNaAgendaModal({ data, onClose }: CriarNaAgendaModalProps) {
  const { t } = useIdioma();
  const [modo, setModo] = useState<Modo>("escolha");

  if (modo === "tarefa") {
    return <TarefaForm initialDueDate={data} onClose={onClose} />;
  }
  if (modo === "avaliacao") {
    return <AvaliacaoForm initialData={data} onClose={onClose} />;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={t("criarAgenda.titulo")}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-sm bg-[var(--bg-card)] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <h2 className="text-lg font-semibold text-white font-['Space_Grotesk']">{t("criarAgenda.titulo")}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-amber-500" aria-label={t("avaliacaoForm.fechar")}>
            <X size={18} />
          </button>
        </div>

        <div className="p-4 space-y-2">
          <OpcaoModo
            icone={<ListTodo size={20} className="text-amber-400" />}
            corHover="hover:border-amber-500/40"
            iconeFundo="bg-amber-500/10"
            titulo={t("criarAgenda.opcaoTarefaTitulo")}
            descricao={t("criarAgenda.opcaoTarefaDesc")}
            onClick={() => setModo("tarefa")}
          />
          <OpcaoModo
            icone={<Flag size={20} className="text-violet-400" />}
            corHover="hover:border-violet-500/40"
            iconeFundo="bg-violet-500/10"
            titulo={t("criarAgenda.opcaoAvaliacaoTitulo")}
            descricao={t("criarAgenda.opcaoAvaliacaoDesc")}
            onClick={() => setModo("avaliacao")}
          />
        </div>
      </div>
    </div>
  );
}

function OpcaoModo({
  icone, corHover, iconeFundo, titulo, descricao, onClick,
}: {
  icone: React.ReactNode;
  corHover: string;
  iconeFundo: string;
  titulo: string;
  descricao: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 ${corHover} transition-colors text-left focus:outline-none focus:ring-2 focus:ring-amber-500`}
    >
      <div className={`w-10 h-10 rounded-lg ${iconeFundo} flex items-center justify-center shrink-0`}>
        {icone}
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-900 dark:text-white">{titulo}</p>
        <p className="text-xs text-slate-500 truncate">{descricao}</p>
      </div>
    </button>
  );
}
