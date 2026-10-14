import React, { useState } from "react";
import { 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  Globe2, 
  Sparkles, 
  AlertCircle,
  Ship,
  ShieldCheck
} from "lucide-react";
import type { UserSession } from "../types";
import { getTranslation, Language } from "../i18n";

interface LoginPageProps {
  onLogin: (session: UserSession) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState<Language>("pt");
  const [isLoading, setIsLoading] = useState(false);

  const t = getTranslation(selectedLanguage);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    const cleanUser = username.trim().toLowerCase();
    const cleanPass = password.trim();

    setIsLoading(true);

    setTimeout(() => {
      // 1. Perfil Operação Pibernat
      if ((cleanUser === "operação" || cleanUser === "operacao" || cleanUser === "pibernat") && cleanPass === "pibernat26") {
        onLogin({
          login: "operação",
          nome: "Equipe de Operações Pibernat",
          role: "operacao",
          language: "pt",
          filterCacOnly: false,
          email: "operacao.lactalis@pibernat.com.br"
        });
        setIsLoading(false);
        return;
      }

      // 2. Perfil Cliente Lactalis Brasil / Global
      if (cleanUser === "lactalis" && cleanPass === "Lactalis26") {
        onLogin({
          login: "Lactalis",
          nome: "Lactalis Supply Chain & Logística",
          role: "cliente",
          language: "pt",
          filterCacOnly: false,
          email: "supplychain@lactalis.com.br"
        });
        setIsLoading(false);
        return;
      }

      // 3. Perfil Cliente 2 Lactalis Mercosul / CAC (Espanhol + Processos *-CAC)
      if (cleanUser === "lactalises" && cleanPass === "Lactalises26") {
        onLogin({
          login: "Lactalises",
          nome: "Lactalis Latinoamérica - Cono Sur (CAC)",
          role: "cliente",
          language: "es",
          filterCacOnly: true,
          email: "comex.sur@lactalis.com"
        });
        setIsLoading(false);
        return;
      }

      setErrorMessage(t.invalidCredentials);
      setIsLoading(false);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between font-sans relative overflow-hidden selection:bg-blue-600 selection:text-white">
      {/* Luzes de Fundo Decorativas */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 -right-40 w-96 h-96 bg-indigo-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-emerald-600/15 rounded-full blur-[130px] pointer-events-none" />

      {/* Barra de Topo */}
      <header className="relative z-10 max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between border-b border-slate-800/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center font-black text-white text-lg shadow-lg shadow-blue-500/30 border border-blue-400/40">
            P
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-wider text-white">PIBERNAT</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 font-bold">
                LOGÍSTICA
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Torre de Controle & Inteligência de Dados</p>
          </div>
        </div>

        {/* Seletor de Idioma da Interface de Login */}
        <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 rounded-xl p-1 text-xs font-mono">
          <Globe2 className="w-3.5 h-3.5 text-slate-400 ml-1.5" />
          <button
            onClick={() => setSelectedLanguage("pt")}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
              selectedLanguage === "pt"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            PT-BR
          </button>
          <button
            onClick={() => setSelectedLanguage("es")}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all ${
              selectedLanguage === "es"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-slate-400 hover:text-white"
            }`}
          >
            ES (CAC)
          </button>
        </div>
      </header>

      {/* Conteúdo Central */}
      <main className="relative z-10 max-w-7xl mx-auto w-full px-6 py-8 flex-1 flex flex-col lg:flex-row items-center justify-center gap-12">
        {/* Lado Esquerdo: Apresentação e Branding */}
        <div className="flex-1 max-w-xl space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-950/80 border border-blue-800/80 text-blue-300 text-xs font-mono font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Painel Integrado BigQuery + Siscomex FCOMEX</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
            Portal de Performance & SLA <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-300">Lactalis</span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            Monitoramento em tempo real de OTD, DDL, tempos de trânsito internacional, emissão documental e conformidade aduaneira nas exportações globais.
          </p>

          {/* Destaques Técnicos Rápidos */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 backdrop-blur text-left">
              <div className="flex items-center gap-2 text-blue-400 mb-1">
                <Ship className="w-4 h-4" />
                <span className="text-xs font-bold text-slate-200">Multimodal</span>
              </div>
              <p className="text-[11px] text-slate-400">Marítimo, Rodoviário & Aéreo</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 backdrop-blur text-left">
              <div className="flex items-center gap-2 text-emerald-400 mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span className="text-xs font-bold text-slate-200">SLA Rigoroso</span>
              </div>
              <p className="text-[11px] text-slate-400">Metas OTD ≥ 95% & DDL 100%</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 backdrop-blur text-left">
              <div className="flex items-center gap-2 text-indigo-400 mb-1">
                <Globe2 className="w-4 h-4" />
                <span className="text-xs font-bold text-slate-200">Mercosul & CAC</span>
              </div>
              <p className="text-[11px] text-slate-400">Visão bilíngue PT / ES</p>
            </div>
          </div>
        </div>

        {/* Lado Direito: Formulário Seguro de Autenticação */}
        <div className="w-full max-w-md">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative space-y-6">
            <div className="space-y-1">
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-blue-400" />
                <span>Autenticação de Acesso</span>
              </h2>
              <p className="text-xs text-slate-400">
                Insira suas credenciais corporativas para acessar o painel:
              </p>
            </div>

            {/* Mensagem de Erro se houver */}
            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2 animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Formulário de Login */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5">
                  {t.usernameLabel}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Digite seu usuário"
                    required
                    autoFocus
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-100 text-xs font-medium placeholder:text-slate-600 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-300 mb-1.5">
                  {t.passwordLabel}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-700/80 text-slate-100 text-xs font-medium placeholder:text-slate-600 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-600/30 hover:scale-[1.01] active:scale-[0.99] transition-all disabled:opacity-50 mt-2"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>{t.loginButton}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <div className="pt-2 text-center">
              <span className="text-[11px] text-slate-500 font-mono">
                Acesso restrito e criptografado • Pibernat Logística
              </span>
            </div>
          </div>
        </div>
      </main>

      {/* Rodapé Corporativo */}
      <footer className="relative z-10 max-w-7xl mx-auto w-full px-6 py-4 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs font-mono text-slate-500">
        <div>
          © 2026 Pibernat Logística & Lactalis do Brasil — Todos os direitos reservados.
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            BigQuery Connector Ativo
          </span>
          <span>Versão 2.4.0-CAC</span>
        </div>
      </footer>
    </div>
  );
}
