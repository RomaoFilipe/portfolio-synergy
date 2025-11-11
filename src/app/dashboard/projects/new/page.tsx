"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ProjectSchema } from "@/lib/schemas";
import { z } from "zod";
import { useState } from "react";


export default function NewProjectPage() {
const [loading, setLoading] = useState(false);
const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof ProjectSchema>>({
resolver: zodResolver(ProjectSchema),
defaultValues: { type: "art", visibility: "public", tags: [], authors: [] },
});


async function onSubmit(values: z.infer<typeof ProjectSchema>) {
setLoading(true);
const res = await fetch("/api/projects", { method: "POST", body: JSON.stringify(values) });
const data = await res.json();
setLoading(false);
if (!res.ok) return alert(JSON.stringify(data));
window.location.href = `/projects/${data.slug}/edit`;
}


return (
<form onSubmit={handleSubmit(onSubmit)} className="mx-auto max-w-2xl space-y-4">
<h1 className="text-2xl font-semibold">Novo Projeto</h1>
<input className="w-full rounded border px-3 py-2" placeholder="Título" {...register("title")} />
<input className="w-full rounded border px-3 py-2" placeholder="slug (ex: meu-projeto)" {...register("slug")} />
<select className="w-full rounded border px-3 py-2" {...register("type")}>
<option value="art">Arte</option>
<option value="design">Design</option>
<option value="video">Vídeo</option>
<option value="3d">3D</option>
<option value="code">Código</option>
<option value="other">Outro</option>
</select>
<textarea className="w-full rounded border px-3 py-2" placeholder="Resumo" {...register("summary")} />
<textarea className="w-full rounded border px-3 py-2" placeholder="Descrição (Markdown)" rows={8} {...register("content_md")} />
<input className="w-full rounded border px-3 py-2" placeholder="Tags (separadas por vírgula)" onBlur={(e)=>{
const tags = e.currentTarget.value.split(",").map(t=>t.trim()).filter(Boolean);
(e.currentTarget as any).form?.dispatchEvent(new Event("input", { bubbles: true }));
}} />
<button className="rounded-2xl border px-4 py-2" disabled={loading}>{loading ? "A criar..." : "Criar"}</button>
{errors.title && <p className="text-red-600 text-sm">{errors.title.message}</p>}
</form>
);
}