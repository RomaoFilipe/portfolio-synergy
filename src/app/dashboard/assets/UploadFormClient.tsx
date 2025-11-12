// app/dashboard/assets/UploadFormClient.tsx
"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

export default function UploadFormClient({
  projects,
  wsId,
}: {
  projects: { id: string; title: string }[];
  wsId: string;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [projectId, setProjectId] = useState<string>(projects[0]?.id ?? "");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string>("");

  async function onUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file || !projectId) return;
    setLoading(true);
    setMsg("");
    const supabase = supabaseBrowser();

    const ext = file.name.split(".").pop();
    const fileName = `${crypto.randomUUID()}.${ext}`;
    const objectPath = `assets/${projectId}/${fileName}`; // igual ao path na tabela

    // 1) regista na tabela assets
    const { data: asset, error: e1 } = await supabase
      .from("assets")
      .insert({
        workspace_id: wsId,
        project_id: projectId,
        path: objectPath,
        kind: guessKind(file.type),
      })
      .select("id, path")
      .single();
    if (e1 || !asset) {
      setMsg(e1?.message ?? "Erro ao criar registo de asset.");
      setLoading(false);
      return;
    }

    // 2) upload ao Storage (bucket 'assets' recebe path sem o prefixo)
    const { error: e2 } = await supabase
      .storage
      .from("assets")
      .upload(objectPath.replace(/^assets\//, ""), file, { upsert: false });
    if (e2) {
      setMsg(e2.message);
      setLoading(false);
      return;
    }

    setMsg("Upload concluído!");
    setFile(null);
    // refresh simples
    window.location.reload();
  }

  return (
    <form onSubmit={onUpload} className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="grid gap-3 md:grid-cols-3">
        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm"
        >
          {projects.map((p) => (
            <option key={p.id} value={p.id}>{p.title}</option>
          ))}
        </select>

        <input
          type="file"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-none file:bg-emerald-500 file:px-3 file:py-1.5 file:text-slate-900"
        />

        <button
          disabled={!file || !projectId || loading}
          className="rounded-xl bg-emerald-500 px-4 py-2 font-semibold text-slate-900 hover:bg-emerald-400 disabled:opacity-60"
        >
          {loading ? "A enviar…" : "Upload"}
        </button>
      </div>

      {msg && <p className="mt-2 text-sm text-emerald-300">{msg}</p>}
    </form>
  );
}

function guessKind(mime: string) {
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";
  if (mime.includes("model") || mime.includes("glb") || mime.includes("gltf")) return "model";
  return "other";
}
