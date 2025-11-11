"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";


export default function CoverUpload({ projectId, onUploaded }: { projectId: string; onUploaded: (url: string)=>void }) {
const [uploading, setUploading] = useState(false);


async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
const file = e.target.files?.[0];
if (!file) return;
setUploading(true);
const supabase = supabaseBrowser();


// opcional: obter workspace_id do server via endpoint; aqui simplificado
const workspace_id = "default"; // TODO: trocar por real
const path = `${workspace_id}/${projectId}/${Date.now()}-${file.name}`;


const { error } = await supabase.storage.from("covers").upload(path, file, { upsert: false });
if (error) { setUploading(false); return alert(error.message); }


const { data } = supabase.storage.from("covers").getPublicUrl(path);
onUploaded(data.publicUrl);
setUploading(false);
}


return (
<label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border px-3 py-2 text-sm">
<input type="file" accept="image/*" className="hidden" onChange={onFile} />
{uploading ? "A enviar..." : "Carregar capa"}
</label>
);
}