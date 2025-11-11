"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = supabaseBrowser();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/auth/reset-password`
    });
    if (error) alert(error.message);
    else setSent(true);
  }

  return (
    <main className="mx-auto max-w-sm py-16">
      <h1 className="mb-4 text-2xl font-semibold">Recuperar senha</h1>
      {sent ? (
        <p>Se o email existir, enviámos um link para redefinir a senha.</p>
      ) : (
        <form onSubmit={onSubmit} className="space-y-3">
          <input className="w-full rounded border px-3 py-2" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <button className="rounded-2xl border px-4 py-2">Enviar link</button>
        </form>
      )}
    </main>
  );
}
