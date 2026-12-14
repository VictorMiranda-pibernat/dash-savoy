import React, { Component, ErrorInfo, ReactNode, createContext, useContext, useEffect, useState } from "react";
import { Dashboard } from "./components/Dashboard";
import { CoverPage, CoverTargetTab } from "./components/CoverPage";

// ============================================================
// THEME CONTEXT — Light / Dark Mode
// ============================================================
type Theme = "dark" | "light";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  toggleTheme: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

const THEME_STORAGE_KEY = "savoy-theme";

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "light") {
    root.classList.add("light");
    root.classList.remove("dark");
  } else {
    root.classList.add("dark");
    root.classList.remove("light");
  }
}

function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = (localStorage.getItem(THEME_STORAGE_KEY) || localStorage.getItem("savoy-theme")) as Theme | null;
      if (saved === "light" || saved === "dark") return saved;
      if (window.matchMedia("(prefers-color-scheme: light)").matches) return "light";
    } catch {}
    return "dark";
  });

  useEffect(() => {
    applyTheme(theme);
    try { localStorage.setItem(THEME_STORAGE_KEY, theme); } catch {}
  }, [theme]);

  const toggleTheme = () => setTheme(prev => (prev === "dark" ? "light" : "dark"));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// ============================================================
// ERROR BOUNDARY
// ============================================================
interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error caught by ErrorBoundary:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6 font-sans">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 max-w-xl w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-400">
              <span className="p-2 bg-rose-500/10 rounded-lg border border-rose-500/20 text-xl font-bold">⚠️</span>
              <h1 className="text-lg font-bold text-white">Ops! Ocorreu um erro na interface do Dashboard Savoy.</h1>
            </div>
            <p className="text-xs font-mono text-rose-300 bg-slate-950 p-4 rounded border border-slate-800 overflow-x-auto whitespace-pre-wrap">
              {this.state.error?.toString() || "Erro desconhecido na interface React"}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg text-xs font-bold transition-all shadow-md"
              >
                🔄 Recarregar Aplicação
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}

// ============================================================
// APP ROOT — Capa Executiva + Acesso Direto ao Dashboard
// ============================================================
export default function App() {
  const [showCover, setShowCover] = useState(true);
  const [initialTab, setInitialTab] = useState<CoverTargetTab>("follow-operacional");

  return (
    <ThemeProvider>
      <ErrorBoundary>
        {showCover ? (
          <CoverPage
            onEnter={(targetTab) => {
              if (targetTab) setInitialTab(targetTab);
              setShowCover(false);
            }}
          />
        ) : (
          <Dashboard
            userRole="operacao"
            userLogin="operacao.savoy"
            userName="Operações Pibernat & Savoy"
            userEmail="operacao@savoy.com.br"
            userLanguage="pt"
            initialTab={initialTab}
            onBackToCover={() => setShowCover(true)}
          />
        )}
      </ErrorBoundary>
    </ThemeProvider>
  );
}
