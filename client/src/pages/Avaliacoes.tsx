import { useAvaliacoes } from "@/contexts/AvaliacoesContext";
import { useDisciplinas } from "@/contexts/DisciplinasContext";
import { getMateriaColor, getMateriaEmoji, parseDueDateLocal } from "@/lib/tarefasData";
import { useIdioma } from "@/contexts/LanguageContext";
import { CALENDARIO } from "@/lib/i18n";
import { Input } from "@/components/ui/input";
import AvaliacaoForm from "@/components/AvaliacaoForm";
import type { Avaliacao, Conceito } from "@/types";
import { GraduationCap, Loader2, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";

const CONCEITO_COR: Record<Conceito, string> = {
  MB: "#10b981",
  B: "#3b82f6",
  R: "#f59e0b",
  I: "#ef4444",
};

export default function Avaliacoes() {
  const { avaliacoes, carregando } = useAvaliacoes();
  const { disciplinas } = useDisciplinas();
  const { t, idioma } = useIdioma();
  const { mesesCurtos } = CALENDARIO[idioma];

  const [busca, setBusca] = useState("");
  const [criando, setCriando] = useState(false);
  const [editando, setEditando] = useState<Avaliacao | null>(null);

  const disciplinaPorNome = useMemo(() => {
    const m: Record<string, { color: string; emoji: string }> = {};
    for (const d of disciplinas) m[d.name] = { color: d.color, emoji: getMateriaEmoji(d.name, d.emoji) };
    return m;
  }, [disciplinas]);

  const corDe = (nome: string) => disciplinaPorNome[nome]?.color ?? getMateriaColor(nome);
  const emojiDe = (nome: string) => disciplinaPorNome[nome]?.emoji ?? getMateriaEmoji(nome);

  const filtradas = avaliacoes.filter((a) => {
    if (!busca) return true;
    const q = busca.toLowerCase();
    return a.titulo.toLowerCase().includes(q) || a.subject_name.toLowerCase().includes(q);
  });

  const hojeStr = new Date().toISOString().slice(0, 10);
  const proximas = filtradas.filter((a) => a.data >= hojeStr).sort((a, b) => a.data.localeCompare(b.data));
  const passadas = filtradas.filter((a) => a.data < hojeStr).sort((a, b) => b.data.localeCompare(a.data));

  const formatarData = (iso: string) => {
    const d = parseDueDateLocal(iso);
    return `${d.getDate()} ${mesesCurtos[d.getMonth()]}`;
  };

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 sm:px-6 py-4 border-b border-white/8 bg-[var(--bg-base)]/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[140px] max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <Input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder={t("avaliacoes.buscarPlaceholder")}
              className="pl-8 bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:border-violet-500 h-9 text-sm"
              aria-label={t("avaliacoes.buscarPlaceholder")}
            />
          </div>
          <button
            onClick={() => setCriando(true)}
            className="ml-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-violet-500 hover:bg-violet-400 text-white text-sm font-semibold transition-all focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            <Plus size={15} />
            {t("avaliacoes.nova")}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        {carregando ? (
          <div className="flex justify-center py-20">
            <Loader2 size={24} className="text-violet-400 animate-spin" />
          </div>
        ) : filtradas.length === 0 ? (
          <div className="text-center py-16 text-slate-500">
            <GraduationCap size={32} className="mx-auto opacity-40 mb-3" />
            <p className="font-medium text-slate-300 mb-1">{t("avaliacoes.vazioTitulo")}</p>
            <p className="text-sm">{t("avaliacoes.vazioDescricao")}</p>
          </div>
        ) : (
          <div className="space-y-6 max-w-2xl">
            {proximas.length > 0 && (
              <Secao titulo={t("avaliacoes.proximas")} itens={proximas} corDe={corDe} emojiDe={emojiDe} formatarData={formatarData} onClicar={setEditando} t={t} />
            )}
            {passadas.length > 0 && (
              <Secao titulo={t("avaliacoes.passadas")} itens={passadas} corDe={corDe} emojiDe={emojiDe} formatarData={formatarData} onClicar={setEditando} t={t} />
            )}
          </div>
        )}
      </div>

      {criando && <AvaliacaoForm onClose={() => setCriando(false)} />}
      {editando && <AvaliacaoForm avaliacao={editando} onClose={() => setEditando(null)} />}
    </div>
  );
}

function Secao({
  titulo,
  itens,
  corDe,
  emojiDe,
  formatarData,
  onClicar,
  t,
}: {
  titulo: string;
  itens: Avaliacao[];
  corDe: (nome: string) => string;
  emojiDe: (nome: string) => string;
  formatarData: (iso: string) => string;
  onClicar: (a: Avaliacao) => void;
  t: (chave: any) => string;
}) {
  return (
    <div>
      <p className="text-xs text-slate-500 uppercase tracking-wider mb-2 font-['Space_Grotesk']">{titulo}</p>
      <div className="space-y-2">
        {itens.map((a) => {
          const cor = corDe(a.subject_name);
          return (
            <button
              key={a.id}
              onClick={() => onClicar(a)}
              className="w-full text-left rounded-xl p-3 border bg-[var(--bg-card)] border-white/8 hover:border-violet-400/40 transition-all flex items-center gap-3 focus:outline-none focus:ring-2 focus:ring-violet-500"
            >
              <span className="text-xl shrink-0" aria-hidden="true">{emojiDe(a.subject_name)}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-100 truncate">{a.titulo}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: cor }} aria-hidden="true" />
                  <span className="text-xs truncate" style={{ color: cor }}>{a.subject_name}</span>
                  <span className="text-slate-600">·</span>
                  <span className="text-xs text-slate-500">{formatarData(a.data)}</span>
                </div>
              </div>
              {a.conceito ? (
                <span
                  className="text-xs font-bold px-2 py-1 rounded-lg shrink-0"
                  style={{ backgroundColor: `${CONCEITO_COR[a.conceito]}1f`, color: CONCEITO_COR[a.conceito] }}
                >
                  {a.conceito}
                </span>
              ) : (
                <span className="text-[10px] text-slate-500 border border-white/10 px-2 py-1 rounded-lg shrink-0">
                  {t("avaliacoes.semNota")}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
