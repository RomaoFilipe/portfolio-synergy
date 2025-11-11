"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function GalleryUpload({
  projectId, workspaceId, onUploaded
}: { projectId: string; workspaceId: string; onUploaded: (items: {path:string,url:string}[])=>void }) {
  const [busy, setBusy] = useState(false);

  async function onFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setBusy(true);
    const supabase = supabaseBrowser();
    const uploaded: {path:string,url:string}[] = [];

    for (const f of files) {
      const path = `${workspaceId}/${projectId}/${Date.now()}-${f.name}`;
      const { error } = await supabase.storage.from("assets").upload(path, f);
      if (error) { alert(error.message); continue; }
      const { data } = supabase.storage.from("assets").getPublicUrl(path);
      uploaded.push({ path, url: data.publicUrl });
    }

    onUploaded(uploaded);
    setBusy(false);
  }

  return (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border px-3 py-2 text-sm">
      <input multiple type="file" accept="image/*,video/*,model/*" className="hidden" onChange={onFiles}/>
      {busy ? "A enviar..." : "Adicionar à galeria"}
    </label>
  );
}
