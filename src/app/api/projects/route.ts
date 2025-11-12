import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase-server";
import { ProjectSchema } from "@/lib/schemas";

export async function POST(req: Request) {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const payload = await req.json();
  const parsed = ProjectSchema.safeParse(payload);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  // workspace atual (ajusta à tua lógica)
  const { data: ws } = await supabase.from("workspaces").select("id").limit(1).single();
  if (!ws) return NextResponse.json({ error: "workspace missing" }, { status: 400 });

  // cria projeto
  const base = {
    workspace_id: ws.id,
    title: parsed.data.title,
    slug: parsed.data.slug,
    subtitle: parsed.data.subtitle ?? null,
    excerpt: parsed.data.excerpt ?? null,
    content_md: parsed.data.content_md ?? null,
    visibility: parsed.data.visibility ?? "public",
    cover_url: parsed.data.cover_url ?? null,
    created_by: user.id, // se o teu profiles.id == auth.users.id
  };

  const { data: proj, error } = await supabase.from("projects").insert(base).select("id, slug").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  // TAGS (M:N) – usa RPCs criadas na migration
  if (parsed.data.tags?.length) {
    for (const name of parsed.data.tags) {
      const { data: tag } = await supabase.rpc("upsert_tag", { ws: ws.id, tag_name: name, tag_slug: name, tag_color: null });
      if (tag) await supabase.rpc("link_project_tag", { proj: proj.id, tag: tag.id });
    }
  }

  return NextResponse.json({ id: proj.id, slug: proj.slug });
}
