// app/dashboard/page.tsx — Versão Pro
// Server Component (Next.js App Router)
import Link from "next/link";
import Image from "next/image";
import { createSupabaseServer } from "@/lib/supabase-server";
import { ArrowUpRight, Plus, Settings, FolderOpen, Search, Upload, Tag, Eye, EyeOff, Users } from "lucide-react";

export const revalidate = 30; // cache leve do lado do servidor

async function getData() {
  const supabase = await createSupabaseServer();

  // utilizador e workspace atual (ajusta se tiveres multi-workspace)
  const [{ data: userData }, { data: ws }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("workspaces").select("id, name").limit(1).single(),
  ]);

  if (!userData?.user || !ws) {
    return { user: null, ws: null, kpis: null, recent: [], drafts: [], tags: [] };
  }

  // KPIs
  const [projectsAll, projectsPublic, projectsUnlisted, projectsPrivate, assetsCount, tagsCount] = await Promise.all([
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("workspace_id", ws.id),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("workspace_id", ws.id).eq("visibility", "public"),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("workspace_id", ws.id).eq("visibility", "unlisted"),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("workspace_id", ws.id).eq("visibility", "private"),
    supabase.from("assets").select("id", { count: "exact", head: true }).eq("workspace_id", ws.id),
    supabase.from("tags").select("id", { count: "exact", head: true }).eq("workspace_id", ws.id),
  ]);

  // Recentes (últimos 6 por updated_at)
  const { data: recent } = await supabase
    .from("projects")
    .select("id, title, slug, subtitle, cover_url, visibility, updated_at")
    .eq("workspace_id", ws.id)
    .order("updated_at", { ascending: false })
    .limit(6);

  // Rascunhos (unlisted + private, últimos 6)
  const { data: drafts } = await supabase
    .from("projects")
    .select("id, title, slug, visibility, updated_at")
    .eq("workspace_id", ws.id)
    .in("visibility", ["unlisted", "private"])
    .order("updated_at", { ascending: false })
    .limit(6);

  // Tags mais usadas (top 10) — opcional: criar uma view no SQL
  const { data: tags } = await supabase
    .from("tags")
    .select("id, name")
    .eq("workspace_id", ws.id)
    .order("name");

  return {
    user: userData.user,
    ws,
    kpis: {
      total: projectsAll.count ?? 0,
      pub: projectsPublic.count ?? 0,
      unlisted: projectsUnlisted.count ?? 0,
      priv: projectsPrivate.count ?? 0,
      assets: assetsCount.count ?? 0,
      tags: tagsCount.count ?? 0,
    },
    recent: recent ?? [],
    drafts: drafts ?? [],
    tags: tags ?? [],
  };
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-xs opacity-90">
      {children}
    </span>
  );
}

function VisibilityPill({ v }: { v: string }) {
  const map: Record<string, { label: string; icon: React.ReactNode }> = {
    public: { label: "Public", icon: <Eye className="h-3.5 w-3.5" /> },
    unlisted: { label: "Unlisted", icon: <Eye className="h-3.5 w-3.5" /> },
    private: { label: "Private", icon: <EyeOff className="h-3.5 w-3.5" /> },
  };
  const item = map[v] ?? map.public;
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] uppercase tracking-wide opacity-80">
      {item.icon}
      {item.label}
    </span>
  );
}

export default async function Dashboard() {
  const data = await getData();

  return (
    <main className="min-h-dvh bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-6 py-10">
        {/* Topbar */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="mt-1 text-sm text-slate-400">Bem-vindo{data.user ? `, ${data.user.email}` : ""}. Gestão rápida de projetos, assets e tags.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/dashboard/projects/new" className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 font-semibold text-slate-900 hover:bg-emerald-400">
              <Plus className="h-4 w-4" /> Criar Projeto
            </Link>
            <Link href="/dashboard/projects" className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 hover:bg-white/10">
              <FolderOpen className="h-4 w-4" /> Todos os Projetos
            </Link>
            <Link href="/dashboard/assets" className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 hover:bg-white/10">
              <Upload className="h-4 w-4" /> Assets
            </Link>
            <Link href="/dashboard/settings" className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 hover:bg-white/10">
              <Settings className="h-4 w-4" /> Definições
            </Link>
          </div>
        </div>

        {/* Barra de pesquisa rápida */}
        <form action="/dashboard/projects" className="mt-6">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60" />
            <input
              name="query"
              placeholder="Procurar por título, slug…"
              className="w-full rounded-2xl border border-white/10 bg-white/5 pl-10 pr-4 py-2.5 outline-none ring-emerald-400/60 placeholder:text-slate-400 focus:border-emerald-400"
            />
          </div>
        </form>

        {/* KPIs */}
        <section className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <KpiCard label="Projetos" value={data.kpis?.total ?? 0} href="/dashboard/projects" />
          <KpiCard label="Públicos" value={data.kpis?.pub ?? 0} href="/dashboard/projects?visibility=public" />
          <KpiCard label="Unlisted" value={data.kpis?.unlisted ?? 0} href="/dashboard/projects?visibility=unlisted" />
          <KpiCard label="Privados" value={data.kpis?.priv ?? 0} href="/dashboard/projects?visibility=private" />
          <KpiCard label="Assets" value={data.kpis?.assets ?? 0} href="/dashboard/assets" />
          <KpiCard label="Tags" value={data.kpis?.tags ?? 0} href="/dashboard/tags" />
        </section>

        {/* Conteúdo principal em 2 colunas */}
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {/* Coluna esquerda: Recentes */}
          <section className="lg:col-span-2">
            <div className="mb-4 flex items-end justify-between">
              <h2 className="text-xl font-semibold">Atualizados recentemente</h2>
              <Link href="/dashboard/projects" className="text-sm text-emerald-400 hover:underline">Ver todos →</Link>
            </div>

            {data.recent.length === 0 ? (
              <EmptyCard
                title="Sem projetos ainda"
                desc="Cria o primeiro projeto e começa a construir o teu portfólio."
                ctaHref="/dashboard/projects/new"
                ctaLabel="Criar Projeto"
              />
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {data.recent.map((p) => (
                  <article key={p.id} className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                    <Link href={`/projects/${p.slug}`} className="block">
                      <div className="aspect-[16/9] w-full overflow-hidden">
                        <Image src={p.cover_url ?? "/covers/placeholder.jpg"} alt={p.title} width={800} height={450} className="h-full w-full object-cover" />
                      </div>
                    </Link>
                    <div className="p-4">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="line-clamp-1 font-semibold">{p.title}</h3>
                        <VisibilityPill v={p.visibility} />
                      </div>
                      {p.subtitle && <p className="mt-1 line-clamp-2 text-sm opacity-70">{p.subtitle}</p>}
                      <div className="mt-4 flex gap-2">
                        <Link href={`/projects/${p.slug}`} className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-sm hover:bg-white/10">
                          Ver público <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link href={`/dashboard/projects/${p.id}/edit`} className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-3 py-1.5 text-sm font-semibold text-slate-900 hover:bg-emerald-400">
                          Editar
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Coluna direita: Rascunhos + Tags */}
          <section className="space-y-6">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold">Rascunhos / Unlisted</h3>
                <Link href="/dashboard/projects?visibility=unlisted" className="text-sm text-emerald-400 hover:underline">ver lista</Link>
              </div>
              {data.drafts.length === 0 ? (
                <p className="text-sm opacity-70">Sem rascunhos no momento.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {data.drafts.map((d) => (
                    <li key={d.id} className="flex items-center justify-between gap-2">
                      <Link href={`/dashboard/projects/${d.id}/edit`} className="line-clamp-1 hover:underline">{d.title}</Link>
                      <VisibilityPill v={d.visibility} />
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-semibold">Tags</h3>
                <Link href="/dashboard/tags" className="text-sm text-emerald-400 hover:underline">gerir</Link>
              </div>
              {data.tags.length === 0 ? (
                <p className="text-sm opacity-70">Sem tags ainda.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {data.tags.slice(0, 12).map((t) => (
                    <Badge key={t.id}><Tag className="h-3.5 w-3.5" /> {t.name}</Badge>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <h3 className="font-semibold">Atalhos</h3>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <Link href="/dashboard/projects/new" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 hover:bg-white/10">Novo projeto</Link>
                <Link href="/dashboard/assets" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 hover:bg-white/10">Uploads</Link>
                <Link href="/tasks" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 hover:bg-white/10">Tasks</Link>
                <Link href="/dashboard/settings" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 hover:bg-white/10">Definições</Link>
              </div>
            </div>
          </section>
        </div>

        {/* Secção Team/Workspace (opcional) */}
        <section className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Users className="h-4 w-4 opacity-80" />
              <div>
                <h3 className="font-semibold">Workspace</h3>
                <p className="text-sm opacity-70">{data.ws?.name ?? "Sem nome"}</p>
              </div>
            </div>
            <Link href="/dashboard/settings" className="text-sm text-emerald-400 hover:underline">Gerir membros →</Link>
          </div>
        </section>
      </div>
    </main>
  );
}

function KpiCard({ label, value, href }: { label: string; value: number; href: string }) {
  return (
    <Link href={href} className="group rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10">
      <div className="text-xs opacity-70">{label}</div>
      <div className="mt-1 text-2xl font-bold text-emerald-400">{value}</div>
      <div className="mt-2 inline-flex items-center gap-1 text-xs text-emerald-300 opacity-0 transition group-hover:opacity-100">
        Ver mais <ArrowUpRight className="h-3.5 w-3.5" />
      </div>
    </Link>
  );
}

function EmptyCard({ title, desc, ctaHref, ctaLabel }: { title: string; desc: string; ctaHref: string; ctaLabel: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm opacity-70">{desc}</p>
      <Link href={ctaHref} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 font-semibold text-slate-900 hover:bg-emerald-400">
        <Plus className="h-4 w-4" /> {ctaLabel}
      </Link>
    </div>
  );
}
