// app/dashboard/tags/page.tsx — Gestão de Tags (CRUD com Server Actions)
import { createSupabaseServer } from "@/lib/supabase-server";
import { revalidatePath } from "next/cache";

export const revalidate = 0;

async function getTags() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: ws } = await supabase.from("workspaces").select("id, name").limit(1).single();
  if (!user || !ws) return { ws: null, tags: [] };
  const { data: tags } = await supabase
    .from("tags")
    .select("id, name, slug, color")
    .eq("workspace_id", ws.id)
    .order("name");
  return { ws, tags: tags ?? [] };
}

export default async function TagsPage() {
  const { ws, tags } = await getTags();
  if (!ws) return <main className="p-6">Precisas de iniciar sessão.</main>;

  return (
    <main className="mx-auto max-w-4xl px-6 py-10 text-slate-100">
      <h1 className="text-2xl font-bold">Tags</h1>
      <p className="mt-1 text-sm text-slate-400">Cria, renomeia e elimina tags do workspace.</p>

      <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
        <CreateTagForm wsId={ws.id} />
      </div>

      <section className="mt-6 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10">
        {tags.length === 0 && <div className="p-4 text-sm opacity-70">Sem tags.</div>}
        {tags.map((t) => (
          <div key={t.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-semibold">{t.name}</div>
              <div className="text-xs opacity-60">slug: {t.slug} {t.color ? `• ${t.color}` : ""}</div>
            </div>
            <div className="flex gap-2">
              <form action={renameTagAction} className="flex gap-2">
                <input type="hidden" name="tag_id" value={t.id} />
                <input name="new_name" placeholder="Novo nome" className="rounded-xl border border-white/10 bg-white/10 px-3 py-1.5 text-sm" />
                <input name="new_color" placeholder="#00ffaa" className="w-28 rounded-xl border border-white/10 bg-white/10 px-3 py-1.5 text-sm" />
                <button className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-sm hover:bg-white/10">Renomear</button>
              </form>
              <form action={deleteTagAction}>
                <input type="hidden" name="tag_id" value={t.id} />
                <button className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-sm hover:bg-white/10">Eliminar</button>
              </form>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}

// ---------------- Server Actions ----------------
export async function createTagAction(formData: FormData) {
  "use server";
  const wsId = formData.get("ws_id") as string;
  const name = (formData.get("name") as string)?.trim();
  const color = (formData.get("color") as string)?.trim() || null;
  if (!name) return;
  const supabase = await createSupabaseServer();
  // usa RPC upsert_tag(ws, name, slug, color)
  await supabase.rpc("upsert_tag", { ws: wsId, tag_name: name, tag_slug: name, tag_color: color });
  revalidatePath("/dashboard/tags");
}

export async function renameTagAction(formData: FormData) {
  "use server";
  const tagId = formData.get("tag_id") as string;
  const name = (formData.get("new_name") as string)?.trim();
  const color = (formData.get("new_color") as string)?.trim();
  const supabase = await createSupabaseServer();
  if (name) await supabase.from("tags").update({ name, slug: name.toLowerCase(), color: color || null }).eq("id", tagId);
  else if (color) await supabase.from("tags").update({ color }).eq("id", tagId);
  revalidatePath("/dashboard/tags");
}

export async function deleteTagAction(formData: FormData) {
  "use server";
  const tagId = formData.get("tag_id") as string;
  const supabase = await createSupabaseServer();
  await supabase.from("tags").delete().eq("id", tagId);
  revalidatePath("/dashboard/tags");
}

function CreateTagForm({ wsId }: { wsId: string }) {
  return (
    <form action={createTagAction} className="grid gap-3 sm:grid-cols-3">
      <input type="hidden" name="ws_id" value={wsId} />
      <input name="name" placeholder="Nome da tag" className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm" />
      <input name="color" placeholder="#34d399" className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm" />
      <button className="rounded-xl bg-emerald-500 px-4 py-2 font-semibold text-slate-900 hover:bg-emerald-400">Criar Tag</button>
    </form>
  );
}
