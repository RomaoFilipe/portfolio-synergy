import { createSupabaseServer } from "@/lib/supabase-server";
import CoverUpload from "@/components/project/CoverUpload";
import GalleryUpload from "@/components/project/GalleryUpload";

export default async function EditProject({ params }: { params: { slug: string } }) {
  const supabase = await createSupabaseServer();
  const { data: proj } = await supabase
    .from("projects")
    .select("id,title,cover_url,cover_asset_id,workspace_id")
    .eq("slug", params.slug)
    .single();

  const { data: gallery } = await supabase
    .from("assets")
    .select("id,path,metadata,position")
    .eq("project_id", proj!.id)
    .order("position", { ascending: true });

  async function saveCover(url: string) {
    "use server";
    const supabase = await createSupabaseServer();
    await supabase.from("projects").update({ cover_url: url }).eq("id", proj!.id);
  }

  async function addAssets(items: {path:string,url:string}[]) {
    "use server";
    const supabase = await createSupabaseServer();
    // posição após o último
    const { data: last } = await supabase
      .from("assets").select("position").eq("project_id", proj!.id).order("position", { ascending:false }).limit(1).maybeSingle();
    let pos = (last?.position ?? -1) + 1;

    const rows = items.map(it => ({
      workspace_id: proj!.workspace_id,
      project_id: proj!.id,
      path: it.path,
      kind: "image",
      metadata: { url: it.url },
      position: pos++
    }));
    await supabase.from("assets").insert(rows);
  }

  async function reorderAssets(ids: string[]) {
    "use server";
    const supabase = await createSupabaseServer();
    // aplica position pela ordem recebida
    await Promise.all(ids.map((id, i) =>
      supabase.from("assets").update({ position: i }).eq("id", id)
    ));
  }

  async function setCoverFromAsset(assetId: string) {
    "use server";
    const supabase = await createSupabaseServer();
    // obtém URL pública do path
    const { data: a } = await supabase.from("assets").select("path").eq("id", assetId).single();
    if (!a) return;
    const url = (await supabase.storage.from("assets").getPublicUrl(a.path)).data.publicUrl;
    await supabase.from("projects").update({ cover_asset_id: assetId, cover_url: url }).eq("id", proj!.id);
  }

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Editar: {proj?.title}</h1>
        <p className="opacity-70 text-sm">Gerir capa e galeria</p>
      </header>

      <div className="space-y-3">
        <img src={proj?.cover_url || ""} alt="capa" className="max-h-64 w-full rounded-2xl object-cover" />
        <CoverUpload projectId={proj!.id} onUploaded={async (u)=>{ await saveCover(u); }} />
        <GalleryUpload
          projectId={proj!.id}
          workspaceId={proj!.workspace_id}
          onUploaded={async (items)=>{ "use server"; await addAssets(items); }}
        />
      </div>

      <Gallery
        items={(gallery||[]).map(g => ({ id: g.id, url: (g.metadata as any)?.url }))}
        onReorder={async (ids)=>{ "use server"; await reorderAssets(ids); }}
        onSetCover={async (id)=>{ "use server"; await setCoverFromAsset(id); }}
      />
    </section>
  );
}

// Componente server+client “leve” para listar e ordenar (usa HTML5 drag & drop)
function Gallery({ items, onReorder, onSetCover }:{
  items: {id:string,url:string}[];
  onReorder: (ids:string[])=>Promise<void>;
  onSetCover: (id:string)=>Promise<void>;
}) {
  "use client";
  const ids = items.map(i => i.id);

  function onDragStart(e: React.DragEvent<HTMLDivElement>, id: string) {
    e.dataTransfer.setData("text/plain", id);
  }
  async function onDrop(e: React.DragEvent<HTMLDivElement>, targetId: string) {
    const srcId = e.dataTransfer.getData("text/plain");
    if (!srcId || srcId === targetId) return;
    const order = [...ids];
    const from = order.indexOf(srcId);
    const to = order.indexOf(targetId);
    order.splice(to, 0, ...order.splice(from, 1));
    await onReorder(order);
    window.location.reload();
  }

  return (
    <div className="grid grid-cols-3 gap-3">
      {items.map(it => (
        <div key={it.id}
             draggable
             onDragStart={(e)=>onDragStart(e, it.id)}
             onDragOver={(e)=>e.preventDefault()}
             onDrop={(e)=>onDrop(e, it.id)}
             className="group relative overflow-hidden rounded-xl border">
          <img src={it.url} className="h-36 w-full object-cover" />
          <button
            onClick={()=>onSetCover(it.id)}
            className="absolute right-2 top-2 hidden rounded-2xl border bg-white/80 px-2 py-1 text-xs backdrop-blur group-hover:block"
          >
            Usar como capa
          </button>
        </div>
      ))}
    </div>
  );
}
