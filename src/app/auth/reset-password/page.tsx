"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function ResetPasswordPage() {
  const [pass, setPass] = useState("");
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = supabaseBrowser();
    const { error } = await supabase.auth.updateUser({ password: pass });
    setLoading(false);
    if (error) return alert(error.message);
    setOk(true);
  }

  return (
    <main className="mx-auto max-w-sm py-16">
      <h1 className="mb-4 text-2xl font-semibold">Definir nova senha</h1>
      {ok ? (
        <div>
          <p>Senha alterada com sucesso.</p>
          <a className="mt-4 inline-block rounded-2xl border px-3 py-2 text-sm" href="/dashboard">Ir para o dashboard</a>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-3">
          <input className="w-full rounded border px-3 py-2" placeholder="Nova password" type="password" value={pass} onChange={e=>setPass(e.target.value)} />
          <button className="rounded-2xl border px-4 py-2" disabled={loading}>{loading ? "A guardar..." : "Guardar"}</button>
        </form>
      )}
    </main>
  );
}