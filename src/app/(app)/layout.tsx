// src/app/(app)/layout.tsx
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase-server";

export default async function AppLayout({ children }: { children: ReactNode }) {
const supabase = await createSupabaseServer();
const { data: { user } } = await supabase.auth.getUser();
if (!user) redirect("/auth/login");


  return (
    <div className="min-h-dvh bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-50">
      <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur dark:bg-neutral-950/80">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <div className="font-semibold">Portfolio Synergy</div>
          <nav className="flex items-center gap-4 text-sm opacity-90">
            <a href="/dashboard">Dashboard</a>
            <a href="/projects">Projetos</a>
            <a href="/tasks">Tarefas</a>
            <a href="/settings">Definições</a>
          </nav>
          <form action="/auth/logout" method="post">
            <button className="text-sm opacity-80" type="submit">Sair</button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      <footer className="border-t py-8 text-center text-sm opacity-70">
        © {new Date().getFullYear()} Portfolio Synergy
      </footer>
    </div>
  );
}
