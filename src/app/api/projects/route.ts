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


// obter primeiro workspace do utilizador
const { data: m } = await supabase.from("workspace_members").select("workspace_id").eq("user_id", user.id).limit(1).single();
if (!m) return NextResponse.json({ error: "no workspace" }, { status: 400 });


const { data: proj, error } = await supabase
.from("projects")
.insert({ ...parsed.data, workspace_id: m.workspace_id, created_by: user.id })
.select("id, slug")
.single();


if (error) return NextResponse.json({ error: error.message }, { status: 400 });


// tags
if (parsed.data.tags?.length) {
const { data: allTags } = await supabase
.from("tags")
.select("id,name")
.in("name", parsed.data.tags)
.eq("workspace_id", m.workspace_id);


const existing = new Map((allTags||[]).map(t => [t.name, t.id]));
const missing = parsed.data.tags.filter(n => !existing.has(n));


if (missing.length) {
const { data: created } = await supabase
.from("tags").insert(missing.map(name => ({ name, workspace_id: m.workspace_id })))
.select("id,name");
created?.forEach(t => existing.set(t.name, t.id));
}


const links = parsed.data.tags.map(n => ({ project_id: proj.id, tag_id: existing.get(n)! }));
await supabase.from("project_tags").insert(links);
}


// autores
if (parsed.data.authors?.length) {
const { data: allAuthors } = await supabase
.from("authors")
.select("id,display_name")
.in("display_name", parsed.data.authors)
.eq("workspace_id", m.workspace_id);


const existingA = new Map((allAuthors||[]).map(a => [a.display_name, a.id]));
const missingA = parsed.data.authors.filter(n => !existingA.has(n));


if (missingA.length) {
const { data: createdA } = await supabase
.from("authors").insert(missingA.map(display_name => ({ display_name, workspace_id: m.workspace_id })))
.select("id,display_name");
createdA?.forEach(a => existingA.set(a.display_name, a.id));
}


const linksA = parsed.data.authors.map(n => ({ project_id: proj.id, author_id: existingA.get(n)! }));
await supabase.from("project_authors").insert(linksA);
}


return NextResponse.json({ ok: true, id: proj.id, slug: proj.slug });
}