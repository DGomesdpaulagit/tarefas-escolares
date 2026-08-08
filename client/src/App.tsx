import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider, useTheme } from "./contexts/ThemeContext";
import { LanguageProvider, useIdioma } from "./contexts/LanguageContext";
import { ehIdiomaValido } from "@/lib/i18n";
import { TarefasProvider } from "./contexts/TarefasContext";
import { AvaliacoesProvider } from "./contexts/AvaliacoesContext";
import { DisciplinasProvider, useDisciplinas } from "./contexts/DisciplinasContext";
import { ArquivosProvider } from "./contexts/ArquivosContext";
import { MesadaProvider } from "./contexts/MesadaContext";
import { MESADA_MODULE_ENABLED } from "@/lib/featureFlags";
import MesadaNotificationChecker from "@/components/MesadaNotificationChecker";
import { TourProvider } from "./contexts/TourContext";
import { OFERTA_TOUR_FLAG_KEY } from "@/components/OfertaTourModal";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Onboarding from "./pages/Onboarding";
import ResetPassword from "./pages/ResetPassword";
import Welcome, { welcomeJaVisto } from "./pages/Welcome";
import Descadastrar from "./pages/Descadastrar";
import PainelResponsavel from "./pages/PainelResponsavel";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { profileService } from "@/services/profileService";
import { notificationService } from "@/services/notificationService";
import { settingsService } from "@/services/settingsService";

function Router() {
  const { estaAutenticado, carregando } = useAuth();
  const [local] = useLocation();

  // Rotas públicas do responsável — quem abre não tem conta, então precisam
  // passar por fora do gate de autenticação e do Welcome.
  if (local === "/descadastrar") {
    return <Descadastrar />;
  }
  if (local === "/responsavel") {
    return <PainelResponsavel />;
  }

  if (carregando) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--bg-base)]">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={24} className="text-amber-400 animate-spin" />
          <p className="text-slate-400 text-sm">Carregando...</p>
        </div>
      </div>
    );
  }

  if (estaAutenticado) {
    const conteudo = (
      <OnboardingGate>
        <Switch>
          {/* Rota de reset acessível mesmo quando já autenticado */}
          <Route path="/reset-password" component={ResetPassword} />
          <Route path="" component={Home} />
          <Route path="/404" component={NotFound} />
          <Route component={NotFound} />
        </Switch>
      </OnboardingGate>
    );

    return (
      <TourProvider>
        <ArquivosProvider>
          <DisciplinasProvider>
            <TarefasProvider>
              <AvaliacoesProvider>
                {MESADA_MODULE_ENABLED ? (
                  <MesadaProvider>
                    <MesadaNotificationChecker />
                    {conteudo}
                  </MesadaProvider>
                ) : (
                  conteudo
                )}
              </AvaliacoesProvider>
            </TarefasProvider>
          </DisciplinasProvider>
        </ArquivosProvider>
      </TourProvider>
    );
  }

  return <PublicRoutes />;
}

function PublicRoutes() {
  const [welcomeOk, setWelcomeOk] = useState<boolean>(() => welcomeJaVisto());

  if (!welcomeOk) {
    return <Welcome onConcluir={() => setWelcomeOk(true)} />;
  }

  return (
    <Switch>
      {/* Rota pública — não exige autenticação */}
      <Route path="/reset-password" component={ResetPassword} />
      <Route path="" component={Login} />
      <Route component={Login} />
    </Switch>
  );
}

function OnboardingGate({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { recarregar } = useDisciplinas();
  const [estado, setEstado] = useState<"carregando" | "onboarding" | "ok">("carregando");

  useEffect(() => {
    if (!user) return;
    profileService.get(user.id).then((p) => {
      setEstado(p?.onboarding_completed ? "ok" : "onboarding");
    }).catch(() => setEstado("ok")); // fail-open
  }, [user?.id]);

  if (estado === "carregando") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[var(--bg-base)]">
        <Loader2 size={24} className="text-amber-400 animate-spin" />
      </div>
    );
  }

  if (estado === "onboarding") {
    return (
      <Onboarding
        onConcluir={() => {
          recarregar();
          localStorage.setItem(OFERTA_TOUR_FLAG_KEY, "1");
          setEstado("ok");
        }}
      />
    );
  }

  return <>{children}</>;
}

function ThemeLoader() {
  const { user } = useAuth();
  const { setTheme } = useTheme();
  useEffect(() => {
    if (!user || !setTheme) return;
    profileService.get(user.id).then((p) => {
      if (p?.theme === "light" || p?.theme === "dark") setTheme(p.theme);
    });
  }, [user?.id]);
  return null;
}

function LanguageLoader() {
  const { user } = useAuth();
  const { setIdioma } = useIdioma();
  useEffect(() => {
    if (!user) return;
    profileService.get(user.id).then((p) => {
      if (ehIdiomaValido(p?.language)) setIdioma(p.language);
    });
  }, [user?.id]);
  return null;
}

function NotificationChecker() {
  const { user } = useAuth();
  useEffect(() => {
    if (!user || !notificationService.isSupported()) return;
    if (notificationService.getPermission() !== "granted") return;
    // Verifica tarefas próximas ao abrir o app (uma vez por dia)
    Promise.all([
      import("@/services/taskService").then(m => m.taskService.list(user.id)),
      settingsService.getNotifications(user.id),
    ]).then(([tasks, settings]) => {
      if (settings) notificationService.checkAndNotify(tasks, settings);
    }).catch(() => {});
  }, [user?.id]);
  return null;
}

function ThemedApp() {
  const { theme } = useTheme();
  return (
    <AuthProvider>
      <TooltipProvider>
        <ThemeLoader />
        <LanguageLoader />
        <NotificationChecker />
        <Toaster
          theme={theme}
          toastOptions={{
            style:
              theme === "dark"
                ? { background: "#1a1d27", border: "1px solid rgba(255,255,255,0.1)", color: "#f1f5f9" }
                : { background: "#ffffff", border: "1px solid rgba(0,0,0,0.1)", color: "#0f172a" },
          }}
        />
        <Router />
      </TooltipProvider>
    </AuthProvider>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark" switchable>
        <LanguageProvider>
          <ThemedApp />
        </LanguageProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
