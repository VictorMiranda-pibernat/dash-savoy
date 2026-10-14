import React, { Component, ErrorInfo, ReactNode, createContext, useContext, useEffect, useState } from "react";
import { Dashboard } from "./components/Dashboard";
import { LoginPage } from "./components/LoginPage";
import type { UserSession } from "./types";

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

const THEME_STORAGE_KEY = "lactalis-theme";
const SESSION_STORAGE_KEY = "lactalis-user-session";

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
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as Theme | null;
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
              <h1 className="text-lg font-bold text-white">Ops! Ocorreu um erro na interface do Dashboard Lactalis.</h1>
            </div>
            <p className="text-xs font-mono text-rose-300 bg-slate-950 p-4 rounded border border-slate-800 overflow-x-auto whitespace-pre-wrap">
              {this.state.error?.toString() || "Erro desconhecido na interface React"}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-all shadow-md"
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
// APP ROOT — Autenticação & Roteamento de Sessão
// ============================================================
export default function App() {
  const [currentUser, setCurrentUser] = useState<UserSession | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as UserSession;
      }
    } catch {}
    return null;
  });

  const handleLogin = (session: UserSession) => {
    setCurrentUser(session);
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {}
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {}
  };

  return (
    <ThemeProvider>
      <ErrorBoundary>
        {!currentUser ? (
          <LoginPage onLogin={handleLogin} />
        ) : (
          <Dashboard 
            userRole={currentUser.role}
            userLogin={currentUser.login}
            userName={currentUser.nome}
            userEmail={currentUser.email}
            userLanguage={currentUser.language}
            filterCacOnly={currentUser.filterCacOnly}
            onLogout={handleLogout}
          />
        )}
      </ErrorBoundary>
    </ThemeProvider>
  );
}
