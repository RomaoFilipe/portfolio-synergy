import { createSupabaseServer } from "@/lib/supabase-server";


export default async function ProjectsPage() {
const supabase = await createSupabaseServer();
const { data: items } = await supabase
.from("projects")
.select("id,title,slug,cover_url,type,visibility,created_at")
.order("created_at", { ascending: false })
.limit(50);


return (
<section>
<div className="mb-4 flex items-center justify-between">
<h1 className="text-2xl font-semibold">Projetos</h1>
<a href="/projects/new" className="rounded-2xl border px-3 py-2 text-sm">Novo Projeto</a>
</div>
<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
{(items||[]).map(p => (
<a key={p.id} href={`/projects/${p.slug}/edit`} className="rounded-2xl border p-3">
{p.cover_url ? <img src={p.cover_url} className="h-40 w-full rounded-xl object-cover" /> : <div className="h-40 w-full rounded-xl bg-neutral-100 dark:bg-neutral-900" />}
<div className="mt-2 text-sm opacity-70">{p.type} • {new Date(p.created_at).toLocaleDateString()}</div>
<div className="font-medium">{p.title}</div>
</a>
))}
</div>
</section>
);
}