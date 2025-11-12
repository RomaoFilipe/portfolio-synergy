"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";
import Link from "next/link";
import { motion } from "framer-motion";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "error" | "success" | "" }>({ text: "", type: "" });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage({ text: "", type: "" });
    setLoading(true);

    const supabase = supabaseBrowser();
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });

    setLoading(false);
    if (error) {
      setMessage({ text: error.message, type: "error" });
      return;
    }

    setMessage({ text: "Autenticação bem-sucedida! A redirecionar...", type: "success" });
    setTimeout(() => {
      window.location.href = "/dashboard";
    }, 1200);
  }

  return (
    <main className="min-h-dvh flex flex-col items-center justify-center bg-slate-950 text-slate-100 px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm rounded-3xl border border-white/10 bg-white/5 p-8 shadow-[0_20px_60px_-25px_rgba(16,185,129,.25)]"
      >
        <h1 className="mb-2 text-center text-2xl font-bold">
          Bem-vindo ao <span className="text-emerald-400">Synergy</span>
        </h1>
        <p className="mb-6 text-center text-sm text-slate-400">Entra na tua conta para aceder ao Dashboard.</p>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="text-sm opacity-80">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
              placeholder="exemplo@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="pass" className="text-sm opacity-80">
              Palavra-passe
            </label>
            <input
              id="pass"
              type="password"
              required
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm placeholder:text-slate-400 focus:border-emerald-400 focus:outline-none"
              placeholder="••••••••"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
            />
          </div>

          {message.text && (
            <div
              className={`text-sm rounded-xl px-3 py-2 ${
                message.type === "error"
                  ? "bg-rose-950/40 border border-rose-900/40 text-rose-400"
                  : "bg-emerald-950/40 border border-emerald-900/40 text-emerald-400"
              }`}
            >
              {message.text}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-500 px-4 py-2.5 font-semibold text-slate-900 transition hover:bg-emerald-400 disabled:opacity-60"
          >
            {loading ? "A entrar..." : "Entrar"}
          </button>
        </form>

        {/* Links secundários */}
        <div className="mt-6 text-center text-sm text-slate-300 space-y-2">
          <div>
            <Link href="/auth/register" className="underline hover:text-emerald-400">
              Criar conta
            </Link>{" "}
            ·{" "}
            <Link href="/auth/forgot-password" className="underline hover:text-emerald-400">
              Esqueci a senha
            </Link>
          </div>

          {/* Botão Voltar ao Início com efeito luminoso */}
          <div className="relative group inline-block">
            <Link
              href="/inicio"
              className="relative inline-flex items-center gap-2 overflow-hidden rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:text-emerald-400"
            >
              ← Voltar ao Início
            </Link>
            <span className="pointer-events-none absolute inset-0 translate-y-10 bg-[radial-gradient(14rem_14rem_at_var(--x,50%)_var(--y,50%),rgba(16,185,129,0.15),transparent_60%)] opacity-0 transition duration-300 ease-out will-change-transform group-hover:translate-y-0 group-hover:opacity-100" />
          </div>
        </div>
      </motion.div>

      {/* Rodapé */}
      <footer className="mt-6 text-xs text-slate-500 opacity-70">
        © {new Date().getFullYear()} Portfolio Synergy · Desenvolvido por Romão Filipe
      </footer>
    </main>
  );
}
