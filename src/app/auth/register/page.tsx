"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = supabaseBrowser();
    const { error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: {
        data: { full_name: name }, // guardamos no user_metadata
        emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/reset-password`
      }
    });
    setLoading(false);
    if (error) return alert(error.message);
    // cria/atualiza profile via API (opcional; podes fazer no primeiro acesso ao dashboard)
    await fetch("/api/profile", { method: "POST" }).catch(()=>{});
    window.location.href = "/dashboard";
  }

  return (
    <main className="mx-auto max-w-sm py-16">
      <h1 className="mb-4 text-2xl font-semibold">Criar conta</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input className="w-full rounded border px-3 py-2" placeholder="Nome" value={name} onChange={e=>setName(e.target.value)} />
        <input className="w-full rounded border px-3 py-2" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input className="w-full rounded border px-3 py-2" placeholder="Password" type="password" value={pass} onChange={e=>setPass(e.target.value)} />
        <button className="rounded-2xl border px-4 py-2" disabled={loading}>{loading ? "A criar..." : "Criar conta"}</button>
      </form>
      <div className="mt-4 text-sm">
        Já tens conta? <a className="underline" href="/auth/login">Entrar</a>
      </div>
    </main>
  );
}
