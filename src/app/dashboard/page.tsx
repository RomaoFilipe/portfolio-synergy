// app/dashboard/page.tsx
import Link from "next/link";

export default function Dashboard() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <div className="mt-6 flex gap-3">
        <Link href="/dashboard/projects" className="rounded-xl border border-white/15 bg-white/5 px-4 py-2">Meus Projetos</Link>
        <Link href="/dashboard/projects/new" className="rounded-xl bg-emerald-500 px-4 py-2 text-slate-900 font-semibold">Criar Projeto</Link>
      </div>
    </div>
  );
}
