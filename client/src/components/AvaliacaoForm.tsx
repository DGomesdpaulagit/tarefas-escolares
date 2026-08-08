import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAvaliacoes } from "@/contexts/AvaliacoesContext";
import { useDisciplinas } from "@/contexts/DisciplinasContext";
import { MesadaContext } from "@/contexts/MesadaContext";
import { MESADA_MODULE_ENABLED } from "@/lib/featureFlags";
import { MATERIAS_PADRAO, getMateriaEmoji } from "@/lib/tarefasData";
import type { Avaliacao, Conceito } from "@/types";
import { Loader2, Trash2, X } from "lucide-react";
import { useContext, useState } from "react";
import { toast } from "sonner";
import { useIdioma } from "@/contexts/LanguageContext";

interface AvaliacaoFormProps {
  avaliacao?: Avaliacao;
  initialData?: string;
  onClose: () => void;
}

const CONCEITO_OPTIONS: Conceito[] = ["MB", "B", "R", "I"];

export default function AvaliacaoForm({ avaliacao, initialData, onClose }: AvaliacaoFormProps) {
  const { adicionarAvaliacao, atualizarAvaliacao, removerAvaliacao } = useAvaliacoes();
  const { disciplinas } = useDisciplinas();
  const { t } = useIdioma();
  const mesadaCtx = useContext(MesadaContext);
  const isEdicao = !!avaliacao;

  const opcoesDisciplina = (() => {
    const nomesCadastradas = new Set(disciplinas.map((d) => d.name));
    const padraoExtras = MATERIAS_PADRAO.filter((m) => m !== "Outra" && !nomesCadastradas.has(m));
    return [
      ...disciplinas.map((d) => ({ nome: d.name, emoji: getMateriaEmoji(d.name, d.emoji) })),
      ...padraoExtras.map((nome) => ({ nome, emoji: getMateriaEmoji(nome) })),
    ];
  })();

  const [form, setForm] = useState({
    titulo: avaliacao?.titulo ?? "",
    subject_name: avaliacao?.subject_name ?? "Português",
    data: avaliacao?.data ?? initialData ?? "",
    conceito: avaliacao?.conceito ?? ("" as Conceito | ""),
    observacao: avaliacao?.observacao ?? "",
  });
  const [salvando, setSalvando] = useState(false);
  const [confirmandoRemocao, setConfirmandoRemocao] = useState(false);
  const [removendo, setRemovendo] = useState(false);

  const set = (field: string, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  // Quando a disciplina da avaliação também é monitorada na Mesada, lançar o
  // conceito aqui reflete lá também — mesmo cálculo de valor (MB/limite de
  // período etc.), só reaproveitando MesadaContext.lancarNota em vez de
  // duplicar essa lógica.
  const sincronizarComMesada = async (subjectId: string | null, conceito: Conceito, dataISO: string) => {
    if (!MESADA_MODULE_ENABLED || !mesadaCtx || !subjectId) return;
    const materia = mesadaCtx.materias.find((m) => m.subject_id === subjectId && m.ativa);
    if (!materia) return;
    const mes = Number(dataISO.slice(5, 7));
    try {
      await mesadaCtx.lancarNota(materia.id, mes, conceito, `Avaliação: ${form.titulo.trim()}`);
      toast.success(t("avaliacaoForm.toastSincronizadoMesada"));
    } catch {
      // Sincronização é um bônus — não deve impedir o salvamento da avaliação.
    }
  };

  const handleRemover = async () => {
    if (!avaliacao) return;
    if (!confirmandoRemocao) {
      setConfirmandoRemocao(true);
      setTimeout(() => setConfirmandoRemocao(false), 3000);
      return;
    }
    setRemovendo(true);
    try {
      await removerAvaliacao(avaliacao.id);
      toast.success(t("avaliacaoForm.toastRemovida"));
      onClose();
    } catch {
      toast.error(t("avaliacaoForm.erroRemover"));
      setRemovendo(false);
      setConfirmandoRemocao(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.titulo.trim() || !form.data) return;

    const disciplina = disciplinas.find((d) => d.name === form.subject_name);
    const payload = {
      titulo: form.titulo.trim(),
      subject_id: disciplina?.id ?? null,
      subject_name: form.subject_name,
      data: form.data,
      conceito: form.conceito === "" ? null : form.conceito,
      observacao: form.observacao.trim() === "" ? null : form.observacao.trim(),
    };

    setSalvando(true);
    try {
      if (isEdicao && avaliacao) {
        await atualizarAvaliacao(avaliacao.id, payload);
        toast.success(t("avaliacaoForm.toastAtualizada"));
      } else {
        await adicionarAvaliacao(payload);
        toast.success(t("avaliacaoForm.toastAdicionada"));
      }
      if (payload.conceito) {
        await sincronizarComMesada(payload.subject_id, payload.conceito, payload.data);
      }
      onClose();
    } catch {
      toast.error(t("avaliacaoForm.erroSalvar"));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEdicao ? t("avaliacaoForm.editarAvaliacao") : t("avaliacaoForm.novaAvaliacao")}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-lg bg-[var(--bg-card)] border border-white/10 rounded-2xl shadow-2xl overflow-hidden max-h-[95vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 flex-shrink-0">
          <h2 className="text-lg font-semibold text-white font-['Space_Grotesk']">
            {isEdicao ? t("avaliacaoForm.editarAvaliacao") : t("avaliacaoForm.novaAvaliacao")}
          </h2>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors p-1 rounded-lg hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-violet-500"
            aria-label={t("avaliacaoForm.fechar")}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          <div className="space-y-1.5">
            <Label htmlFor="titulo" className="text-slate-300 text-sm">{t("avaliacaoForm.titulo")}</Label>
            <Input
              id="titulo"
              value={form.titulo}
              onChange={(e) => set("titulo", e.target.value)}
              placeholder={t("avaliacaoForm.tituloPlaceholder")}
              required
              className="bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:border-violet-500 focus:ring-violet-500/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="subject" className="text-slate-300 text-sm">{t("avaliacaoForm.disciplina")}</Label>
              <Select value={form.subject_name} onValueChange={(v) => set("subject_name", v)}>
                <SelectTrigger id="subject" className="bg-white/5 border-white/10 text-white focus:border-violet-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[var(--bg-card)] border-white/10">
                  {opcoesDisciplina.map(({ nome, emoji }) => (
                    <SelectItem key={nome} value={nome} className="text-slate-200 focus:bg-white/10">
                      <span className="inline-flex items-center gap-2">
                        <span aria-hidden="true">{emoji}</span>
                        {nome}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="data" className="text-slate-300 text-sm">{t("avaliacaoForm.data")}</Label>
              <Input
                id="data"
                type="date"
                value={form.data}
                onChange={(e) => set("data", e.target.value)}
                required
                className="bg-white/5 border-white/10 text-white focus:border-violet-500 [color-scheme:dark]"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="conceito" className="text-slate-300 text-sm">{t("avaliacaoForm.conceito")}</Label>
            <Select value={form.conceito || "__sem_nota__"} onValueChange={(v) => set("conceito", v === "__sem_nota__" ? "" : v)}>
              <SelectTrigger id="conceito" className="bg-white/5 border-white/10 text-white focus:border-violet-500">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[var(--bg-card)] border-white/10">
                <SelectItem value="__sem_nota__" className="text-slate-200 focus:bg-white/10">
                  {t("avaliacaoForm.semNota")}
                </SelectItem>
                {CONCEITO_OPTIONS.map((c) => (
                  <SelectItem key={c} value={c} className="text-slate-200 focus:bg-white/10">
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="observacao" className="text-slate-300 text-sm">{t("avaliacaoForm.observacao")}</Label>
            <Textarea
              id="observacao"
              value={form.observacao}
              onChange={(e) => set("observacao", e.target.value)}
              placeholder={t("avaliacaoForm.observacaoPlaceholder")}
              rows={2}
              className="bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:border-violet-500 resize-none"
            />
          </div>

          <div className="flex gap-2 pt-2">
            {isEdicao && (
              <Button
                type="button"
                onClick={handleRemover}
                disabled={removendo || salvando}
                variant="outline"
                className={`gap-1.5 border bg-transparent transition-all ${
                  confirmandoRemocao
                    ? "border-red-500 bg-red-500/10 text-red-400"
                    : "border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500/50"
                }`}
                aria-label={confirmandoRemocao ? t("avaliacaoForm.confirmar") : t("avaliacaoForm.excluir")}
              >
                {removendo ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                <span className="hidden sm:inline">
                  {confirmandoRemocao ? t("avaliacaoForm.confirmar") : t("avaliacaoForm.excluir")}
                </span>
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white bg-transparent"
              disabled={salvando || removendo}
            >
              {t("avaliacaoForm.cancelar")}
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-violet-500 hover:bg-violet-400 text-white font-semibold"
              disabled={salvando || removendo}
            >
              {salvando ? t("avaliacaoForm.salvando") : isEdicao ? t("avaliacaoForm.salvar") : t("avaliacaoForm.adicionar")}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
