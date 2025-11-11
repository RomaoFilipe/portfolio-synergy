#!/usr/bin/env bash
set -euo pipefail

# 0) Verificações básicas
if [ ! -f package.json ]; then
  echo "⚠️  Corre este script na raiz do projeto (onde está o package.json)."
  exit 1
fi

mkdir -p src/app src/components/ui src/lib src/styles

# 1) ROOT LAYOUT (obrigatório) — src/app/layout.tsx
# backup se existir
[ -f src/app/layout.tsx ] && cp src/app/layout.tsx src/app/layout.tsx.bak

cat > src/app/layout.tsx <<'TSX'
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Portfolio Synergy",
  description: "Portfólio multi-área com gestão de projetos (Next.js + Supabase).",
};

export const viewport: Viewport = { colorScheme: "light dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt" suppressHydrationWarning>
      <body
        className={[
          "min-h-dvh bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-50 antialiased",
          geistSans.variable,
          geistMono.variable,
        ].join(" ")}
      >
        {children}
      </body>
    </html>
  );
}
TSX

# 2) HOME PÚBLICA — src/app/page.tsx
[ -f src/app/page.tsx ] && cp src/app/page.tsx src/app/page.tsx.bak
cat > src/app/page.tsx <<'TSX'
import Image from "next/image";

export default function Home() {
  return (
    <main className="min-h-dvh grid place-items-center">
      <div className="text-center px-6">
        <Image
          src="/next.svg"
          alt="Next.js logo"
          width={120}
          height={24}
          priority
          className="mx-auto dark:invert"
        />
        <h1 className="mt-6 text-3xl font-semibold tracking-tight">Portfolio Synergy</h1>
        <p className="mt-2 text-sm opacity-70">
          Next.js + Supabase • edita <code>src/app/page.tsx</code> para começar.
        </p>
        <a
          href="/dashboard"
          className="mt-6 inline-flex rounded-2xl border px-4 py-2 text-sm"
        >
          Ir para Dashboard
        </a>
      </div>
    </main>
  );
}
TSX

# 3) AGRUPAMENTO PRIVADO (app) — layouts e páginas base
mkdir -p "src/app/(app)/dashboard" "src/app/(app)/projects" "src/app/(app)/tasks" "src/app/(app)/settings"

# layout interno com header/footer
cat > "src/app/(app)/layout.tsx" <<'TSX'
import type { ReactNode } from "react";

export default function AppLayout({ children }: { children: ReactNode }) {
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
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>

      <footer className="border-t py-8 text-center text-sm opacity-70">
        © {new Date().getFullYear()} Portfolio Synergy
      </footer>
    </div>
  );
}
TSX

# páginas placeholder
cat > "src/app/(app)/dashboard/page.tsx" <<'TSX'
export default function DashboardPage() {
  return (
    <section>
      <h1 className="mb-2 text-2xl font-semibold tracking-tight">Dashboard</h1>
      <p className="mb-6 opacity-70">Resumo geral do teu workspace.</p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border p-4">Projetos: 0</div>
        <div className="rounded-2xl border p-4">Tarefas: 0</div>
        <div className="rounded-2xl border p-4">Autores: 0</div>
      </div>
    </section>
  );
}
TSX

cat > "src/app/(app)/projects/page.tsx" <<'TSX'
export default function ProjectsPage() {
  return (
    <section>
      <h1 className="mb-2 text-2xl font-semibold tracking-tight">Projetos</h1>
      <p className="opacity-70">Galeria com filtros (em breve).</p>
    </section>
  );
}
TSX

cat > "src/app/(app)/tasks/page.tsx" <<'TSX'
export default function TasksPage() {
  return (
    <section>
      <h1 className="mb-2 text-2xl font-semibold tracking-tight">Tarefas</h1>
      <p className="opacity-70">Kanban (em breve).</p>
    </section>
  );
}
TSX

cat > "src/app/(app)/settings/page.tsx" <<'TSX'
export default function SettingsPage() {
  return (
    <section>
      <h1 className="mb-2 text-2xl font-semibold tracking-tight">Definições</h1>
      <p className="opacity-70">Geral • Tema • Domínio • Membros • Integrações • Billing.</p>
    </section>
  );
}
TSX

# 4) Cliente Supabase — src/lib/supabase.ts
[ -f src/lib/supabase.ts ] && cp src/lib/supabase.ts src/lib/supabase.ts.bak
cat > src/lib/supabase.ts <<'TS'
import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
TS

# 5) CSS global — garante único import
# se existir app/globals.css fora de src/styles, mantemos como está
if [ ! -f src/app/globals.css ]; then
  cat > src/app/globals.css <<'CSS'
@tailwind base;
@tailwind components;
@tailwind utilities;

:root { --radius: 1rem; }
html { scroll-behavior: smooth; }
CSS
fi

# 6) .env.example — guia de variáveis
cat > .env.example <<'ENV'
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
# Chaves de servidor (NÃO expor no cliente) — usar em rotas/edge quando necessário:
# SUPABASE_SERVICE_ROLE_KEY=
ENV

echo "✅ Estrutura criada/ajustada com sucesso."
echo "👉 Corre: npm run dev  (e abre http://localhost:3000)"
