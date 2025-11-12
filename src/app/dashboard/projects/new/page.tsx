"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import slugify from "slugify";
import ReactMarkdown from "react-markdown";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { Toaster, toast } from "react-hot-toast";
import Link from "next/link";

// —— Schema (ajusta se o teu ProjectSchema tiver campos diferentes)
const NewProjectSchema = z.object({
  title: z.string().min(3, "Título demasiado curto"),
  slug: z.string().min(2, "Slug inválido").regex(/^[a-z0-9-]+$/, "Apenas minúsculas, números e hífens"),
  type: z.enum(["art", "design", "video", "3d", "code", "other"]),
  visibility: z.enum(["public", "unlisted", "private"]),
  summary: z.string().max(400).optional().nullable(),
  content_md: z.string().optional().nullable(),
  tags: z.array(z.string()).default([]),
});

type FormValues = z.infer<typeof NewProjectSchema>;

// —— UI helpers
function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label className="text-sm font-medium opacity-90">{label}</label>
        {hint ? <span className="text-xs opacity-60">{hint}</span> : null}
      </div>
      {children}
      {error ? <p className="mt-1 text-xs text-rose-400">{error}</p> : null}
    </div>
  );
}

function RadioGroup<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { label: string; value: T }[];
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={
            "rounded-xl border px-3 py-2 text-sm " +
            (value === o.value
              ? "border-emerald-400 bg-emerald-500/10"
              : "border-white/10 bg-white/5 hover:bg-white/10")
          }
          aria-pressed={value === o.value}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function TagChips({
  value,
  onChange,
  placeholder = "Escreve e carrega Enter…",
}: {
  value: string[];
  onChange: (tags: string[]) => void;
  placeholder?: string;
}) {
  const [input, setInput] = useState("");
  function add(tag: string) {
    const t = tag.trim().toLowerCase();
    if (!t) return;
    if (value.includes(t)) return;
    onChange([...value, t]);
    setInput("");
  }
  function remove(tag: string) {
    onChange(value.filter((t) => t !== tag));
  }
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-2">
      <div className="flex flex-wrap gap-2">
        {value.map((t) => (
          <span
            key={t}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/10 px-2 py-1 text-xs"
          >
            #{t}
            <button
              type="button"
              className="rounded bg-white/10 px-1 text-[11px] opacity-80 hover:bg-white/20"
              onClick={() => remove(t)}
              aria-label={`remover ${t}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(input);
            }
            if (e.key === "," || e.key === "Tab") {
              e.preventDefault();
              add(input);
            }
          }}
          placeholder={placeholder}
          className="min-w-[12ch] flex-1 bg-transparent px-2 py-1 text-sm outline-none placeholder:opacity-50"
        />
      </div>
    </div>
  );
}

// —— Página
export default function NewProjectPage() {
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    control,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(NewProjectSchema),
    defaultValues: {
      title: "",
      slug: "",
      type: "art",
      visibility: "public",
      summary: "",
      content_md: "",
      tags: [],
    },
  });

  const title = watch("title");
  const content = watch("content_md") || "";
  const summary = watch("summary") || "";
  const tags = watch("tags");

  // auto-slug (respeita edição manual: só preenche quando slug vazio)
  useEffect(() => {
    const s = slugify(title || "", { lower: true, strict: true, trim: true });
    if (!watch("slug")) setValue("slug", s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title]);

  // atalhos: Ctrl/Cmd+S para submeter
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const isSave = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s";
      const isSubmit = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "enter";
      if (isSave || isSubmit) {
        e.preventDefault();
        (document.getElementById("submit-new") as HTMLButtonElement)?.click();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function onSubmit(values: FormValues) {
    try {
      setSubmitting(true);
      const res = await fetch("/api/projects", {
        method: "POST",
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(typeof data?.error === "string" ? data.error : JSON.stringify(data));

      const projectId: string = data.id;
      const projectSlug: string = data.slug;

      // se escolheu capa, envia para Storage e atualiza cover_url
      if (coverFile) {
        const sb = supabaseBrowser();

        const ext = coverFile.name.split(".").pop();
        const fileName = `${crypto.randomUUID()}.${ext}`;
        const objectPath = `assets/${projectId}/${fileName}`;
        const { error: upErr } = await sb.storage
          .from("assets")
          .upload(objectPath.replace(/^assets\//, ""), coverFile, { upsert: false });
        if (upErr) {
          toast.error("Upload da capa falhou — podes definir depois nos Assets.");
        } else {
          const publicUrl =
            `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/assets/` +
            objectPath.replace(/^assets\//, "");
          const { error: updErr } = await sb
            .from("projects")
            .update({ cover_url: publicUrl })
            .eq("id", projectId);
          if (updErr) toast.error("Não consegui guardar a capa no projeto.");
        }
      }

      toast.success("Projeto criado!");
      window.location.href = `/dashboard/projects/${projectId}/edit`;
    } catch (err: any) {
      toast.error(err.message || "Erro ao criar projeto");
    } finally {
      setSubmitting(false);
    }
  }

  const coverPreview = useMemo(() => (coverFile ? URL.createObjectURL(coverFile) : null), [coverFile]);

  return (
    <main className="mx-auto max-w-4xl px-6 py-10 text-slate-100">
      <Toaster position="top-center" />
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Novo Projeto</h1>
        <Link
          href="/dashboard/projects"
          className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm hover:bg-white/10"
        >
          ← Voltar
        </Link>
      </div>

      {/* CARTÃO */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-6 rounded-3xl border border-white/10 bg-white/5 p-5 shadow-[0_20px_60px_-25px_rgba(16,185,129,.25)]"
      >
        {/* Linha 1: Título + Slug */}
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Título" error={errors.title?.message as string}>
            <input
              {...register("title")}
              placeholder="Ex.: AgriloT – IoT para Agricultura"
              className="w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 outline-none focus:border-emerald-400"
            />
          </Field>

          <Field label="Slug" hint="minúsculas, números e hífens" error={errors.slug?.message as string}>
            <input
              {...register("slug")}
              placeholder="ex: agrilot-iot"
              className="w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 outline-none focus:border-emerald-400"
            />
          </Field>
        </div>

        {/* Linha 2: Tipo + Visibilidade */}
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Tipo">
            <select
              {...register("type")}
              className="w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 outline-none focus:border-emerald-400"
            >
              <option value="art">Arte</option>
              <option value="design">Design</option>
              <option value="video">Vídeo</option>
              <option value="3d">3D</option>
              <option value="code">Código</option>
              <option value="other">Outro</option>
            </select>
          </Field>

          <Controller
            control={control}
            name="visibility"
            render={({ field }) => (
              <Field label="Visibilidade" hint="público / link secreto / privado">
                <RadioGroup
                  value={field.value}
                  onChange={field.onChange}
                  options={[
                    { label: "Público", value: "public" },
                    { label: "Unlisted", value: "unlisted" },
                    { label: "Privado", value: "private" },
                  ]}
                />
              </Field>
            )}
          />
        </div>

        {/* Linha 3: Resumo + contador */}
        <Field label="Resumo" hint={`${summary.length}/400`}>
          <textarea
            {...register("summary")}
            maxLength={400}
            rows={3}
            placeholder="Uma descrição curta para cards e meta descrição."
            className="w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 outline-none focus:border-emerald-400"
          />
        </Field>

        {/* Linha 4: Conteúdo Markdown com pré-visualização */}
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Descrição (Markdown)">
            <textarea
              {...register("content_md")}
              rows={12}
              placeholder="# Título\nConteúdo em **Markdown**…"
              className="h-full w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 outline-none focus:border-emerald-400"
            />
          </Field>
          <div>
            <div className="mb-1 flex items-center justify-between">
              <span className="text-sm font-medium opacity-90">Pré-visualização</span>
              <button
                type="button"
                onClick={() => setPreview((v) => !v)}
                className="text-xs underline opacity-80 hover:opacity-100"
              >
                {preview ? "Esconder" : "Mostrar"}
              </button>
            </div>
            <div className="h-full min-h-[9rem] rounded-xl border border-white/10 bg-slate-900/40 p-3">
              {preview ? (
                <article className="prose prose-invert max-w-none">
                  <ReactMarkdown>{content}</ReactMarkdown>
                </article>
              ) : (
                <p className="text-sm opacity-60">Ativa a pré-visualização para ver o Markdown formatado.</p>
              )}
            </div>
          </div>
        </div>

        {/* Linha 5: Tags (chips) */}
        <Controller
          control={control}
          name="tags"
          render={({ field }) => (
            <Field label="Tags" hint="Enter ou vírgula para adicionar">
              <TagChips value={field.value} onChange={field.onChange} />
            </Field>
          )}
        />

        {/* Linha 6: Capa (opcional) */}
        <Field label="Capa (opcional)" hint="podes mudar depois nos Assets">
          <div className="grid gap-4 md:grid-cols-[1fr,160px]">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
              className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-none file:bg-emerald-500 file:px-3 file:py-1.5 file:text-slate-900"
            />
            <div className="aspect-[16/9] overflow-hidden rounded-xl border border-white/10 bg-black/20">
              {coverPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img alt="preview" src={coverPreview} className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full place-items-center text-xs opacity-60">sem preview</div>
              )}
            </div>
          </div>
        </Field>

        {/* Ações */}
        <div className="flex items-center gap-3 pt-2">
          <button
            id="submit-new"
            type="submit"
            disabled={submitting}
            className="rounded-2xl bg-emerald-500 px-5 py-2.5 font-semibold text-slate-900 transition hover:bg-emerald-400 disabled:opacity-60"
            title="⌘/Ctrl + S para criar"
          >
            {submitting ? "A criar…" : "Criar projeto"}
          </button>
          <Link
            href="/dashboard/projects"
            className="rounded-2xl border border-white/15 bg-white/5 px-5 py-2.5 transition hover:bg-white/10"
          >
            Cancelar
          </Link>
          {isDirty ? <span className="text-xs opacity-60">alterações por guardar</span> : null}
        </div>
      </form>

      {/* Dicas rápidas */}
      <ul className="mt-6 text-xs opacity-70">
        <li>• Atalhos: <kbd>⌘/Ctrl</kbd> + <kbd>S</kbd> para criar · <kbd>⌘/Ctrl</kbd> + <kbd>Enter</kbd> também submete</li>
        <li>• A capa é carregada após criar o projeto e guardada em <code>storage/assets/&lt;projectId&gt;/…</code></li>
        <li>• Podes gerir a galeria completa em <Link href="/dashboard/assets" className="underline">Assets</Link>.</li>
      </ul>
    </main>
  );
}
