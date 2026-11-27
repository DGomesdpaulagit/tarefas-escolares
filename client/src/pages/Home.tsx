import Sidebar from "@/components/Sidebar";
import Tarefas from "@/pages/Tarefas";
import Avaliacoes from "@/pages/Avaliacoes";
import Metricas from "@/pages/Metricas";
import Arquivos from "@/pages/Arquivos";
import Configuracoes from "@/pages/Configuracoes";
import Agenda from "@/pages/Agenda";
import Disciplinas from "@/pages/Disciplinas";
import VisaoGeral from "@/pages/VisaoGeral";
import Mesada from "@/pages/Mesada";
import UserMenu from "@/components/UserMenu";
import TourOverlay from "@/components/TourOverlay";
import OfertaTourModal, { OFERTA_TOUR_FLAG_KEY } from "@/components/OfertaTourModal";
import { Menu } from "lucide-react";
import { useEffect, useState } from "react";
import { useTarefas } from "@/contexts/TarefasContext";
import { useAvaliacoes } from "@/contexts/AvaliacoesContext";
import { useTour } from "@/contexts/TourContext";
import { useIdioma } from "@/contexts/LanguageContext";
import { MESADA_MODULE_ENABLED } from "@/lib/featureFlags";
import type { DicionarioChave } from "@/lib/i18n";
import type { Avaliacao, Tarefa } from "@/types";
import TarefaForm from "@/components/TarefaForm";
import AvaliacaoForm from "@/components/AvaliacaoForm";

/**
 * Deep link de outros apps (ex: cartão "Hoje" do AproLife): abre direto o
 * modal de edição de uma tarefa/avaliação específica via
 * ?abrirTarefa=<id> ou ?abrirAvaliacao=<id> na URL. Limpa o parâmetro da URL
 * assim que processa, pra não reabrir sozinho num recarregamento.
 */
function DeepLinkHandler() {
  const { tarefas, carregando: carregandoTarefas } = useTarefas();
  const { avaliacoes, carregando: carregandoAvaliacoes } = useAvaliacoes();
  const [tarefaParaAbrir, setTarefaParaAbrir] = useState<Tarefa | null>(null);
  const [avaliacaoParaAbrir, setAvaliacaoParaAbrir] = useState<Avaliacao | null>(null);
  const [processado, setProcessado] = useState(false);

  useEffect(() => {
    if (processado || carregandoTarefas || carregandoAvaliacoes) return;

    const params = new URLSearchParams(window.location.search);
    const idTarefa = params.get("abrirTarefa");
    const idAvaliacao = params.get("abrirAvaliacao");

    if (idTarefa) {
      const encontrada = tarefas.find((t) => t.id === idTarefa);
      if (encontrada) setTarefaParaAbrir(encontrada);
    }
    if (idAvaliacao) {
      const encontrada = avaliacoes.find((a) => a.id === idAvaliacao);
      if (encontrada) setAvaliacaoParaAbrir(encontrada);
    }

    if (idTarefa || idAvaliacao) {
      const url = new URL(window.location.href);
      url.searchParams.delete("abrirTarefa");
      url.searchParams.delete("abrirAvaliacao");
      window.history.replaceState({}, "", url.toString());
    }
    setProcessado(true);
  }, [processado, carregandoTarefas, carregandoAvaliacoes, tarefas, avaliacoes]);

  return (
    <>
      {tarefaParaAbrir && <TarefaForm tarefa={tarefaParaAbrir} onClose={() => setTarefaParaAbrir(null)} />}
      {avaliacaoParaAbrir && (
        <AvaliacaoForm avaliacao={avaliacaoParaAbrir} onClose={() => setAvaliacaoParaAbrir(null)} />
      )}
    </>
  );
}

const PAGINA_CHAVES: Record<string, DicionarioChave> = {
  "visao-geral": "nav.visaoGeral",
  tarefas: "nav.tarefas",
  avaliacoes: "nav.avaliacoes",
  disciplinas: "nav.disciplinas",
  metricas: "nav.metricas",
  arquivos: "nav.arquivos",
  configuracoes: "nav.configuracoes",
  agenda: "nav.agenda",
  mesada: "nav.mesada",
};

const PAGINA_EMOJIS: Record<string, string> = {
  "visao-geral": "🏠",
  tarefas: "📚",
  avaliacoes: "📝",
  disciplinas: "🎯",
  metricas: "📊",
  arquivos: "📁",
  configuracoes: "⚙️",
  agenda: "📅",
  mesada: "💰",
};

// Atualiza sozinha à meia-noite (e a cada hora, como rede de segurança) — sem precisar recarregar a página
function useDataDeHoje(): Date {
  const [agora, setAgora] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setAgora(new Date()), 60 * 60 * 1000); // checa a cada hora
    return () => clearInterval(timer);
  }, []);

  return agora;
}

function DataDeHoje({ className = "" }: { className?: string }) {
  const hoje = useDataDeHoje();
  const { idioma } = useIdioma();
  const label = hoje.toLocaleDateString(idioma, {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
  const labelCapitalizado = label.charAt(0).toUpperCase() + label.slice(1);

  return (
    <span className={`text-sm text-slate-500 font-medium whitespace-nowrap ${className}`}>
      {labelCapitalizado}
    </span>
  );
}

export default function Home() {
  const [pagina, setPagina] = useState("visao-geral");
  const [sidebarAberta, setSidebarAberta] = useState(false);
  const { setFiltros } = useTarefas();
  const { registrarNavegacao, registrarSidebar } = useTour();
  const { t } = useIdioma();
  const [mostrarOfertaTour, setMostrarOfertaTour] = useState(
    () => localStorage.getItem(OFERTA_TOUR_FLAG_KEY) === "1",
  );

  useEffect(() => {
    registrarNavegacao(setPagina);
    registrarSidebar(
      () => setSidebarAberta(true),
      () => setSidebarAberta(false),
    );
  }, [registrarNavegacao, registrarSidebar]);

  const navegarComFiltro = (nomeDisciplina: string) => {
    setFiltros({ materia: nomeDisciplina });
    setPagina("tarefas");
  };

  return (
    <div className="flex h-screen bg-[var(--bg-base)] overflow-hidden">
      <Sidebar
        paginaAtual={pagina}
        onNavegar={setPagina}
        aberta={sidebarAberta}
        onFechar={() => setSidebarAberta(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar mobile */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-white/8 bg-[var(--bg-surface)]">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarAberta(true)}
              className="text-slate-400 hover:text-white transition-colors p-1 focus:outline-none focus:ring-2 focus:ring-amber-500 rounded flex-shrink-0"
              aria-label={t("sidebar.abrirMenu")}
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm font-semibold text-white font-['Space_Grotesk'] truncate">
                {PAGINA_EMOJIS[pagina] ?? ""} {PAGINA_CHAVES[pagina] ? t(PAGINA_CHAVES[pagina]) : pagina}
              </h1>
              <DataDeHoje className="text-[11px] block truncate" />
            </div>
          </div>
          <UserMenu onNavegar={setPagina} />
        </div>

        {/* Topbar desktop */}
        <div className="hidden lg:grid grid-cols-[1fr_auto_1fr] items-center px-6 py-3 border-b border-white/8 bg-[var(--bg-surface)]">
          <div />
          <DataDeHoje className="justify-self-center" />
          <div className="justify-self-end">
            <UserMenu onNavegar={setPagina} />
          </div>
        </div>

        <main className="flex-1 overflow-hidden" id="main-content">
          {pagina === "visao-geral" && (
            <VisaoGeral onNavegar={setPagina} onAbrirTarefasFiltradas={navegarComFiltro} />
          )}
          {pagina === "tarefas" && <Tarefas />}
          {pagina === "avaliacoes" && <Avaliacoes />}
          {pagina === "disciplinas" && <Disciplinas onAbrirTarefasFiltradas={navegarComFiltro} />}
          {pagina === "metricas" && <Metricas />}
          {pagina === "arquivos" && <Arquivos />}
          {pagina === "configuracoes" && <Configuracoes />}
          {pagina === "agenda" && <Agenda />}
          {pagina === "mesada" && MESADA_MODULE_ENABLED && <Mesada />}
        </main>
      </div>

      <TourOverlay />
      {mostrarOfertaTour && <OfertaTourModal onFechar={() => setMostrarOfertaTour(false)} />}
      <DeepLinkHandler />
    </div>
  );
}
