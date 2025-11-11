"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = supabaseBrowser();
    const { error } = await supabase.auth.signInWithPassword({ email, password: pass });
    setLoading(false);
    if (error) return alert(error.message);
    window.location.href = "/dashboard";
  }

  return (
    <main className="mx-auto max-w-sm py-16">
      <h1 className="mb-4 text-2xl font-semibold">Entrar</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input className="w-full rounded border px-3 py-2" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="w-full rounded border px-3 py-2" placeholder="Password" type="password" value={pass} onChange={e=>setPass(e.target.value)} />
        <button className="rounded-2xl border px-4 py-2" disabled={loading}>{loading ? "A entrar..." : "Entrar"}</button>
      </form>
      <div className="mt-4 text-sm">
        <a className="underline" href="/auth/register">Criar conta</a>{" · "}
        <a className="underline" href="/auth/forgot-password">Esqueci a senha</a>
      </div>
    </main>
  );
}
