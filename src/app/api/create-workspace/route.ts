import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase-server";

export async function POST(req: Request) {
  const supabase = await createSupabaseServer(); // ⬅️ await
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/auth/login", process.env.SITE_URL || "http://localhost:3000"));
  }

  const form = await req.formData();
  const name = String(form.get("name") || "").trim();
  const slug = String(form.get("slug") || "").trim().toLowerCase();

  if (!name || !slug) return NextResponse.json({ error: "name/slug obrigatórios" }, { status: 400 });

  const { error: wErr, data: ws } = await supabase
    .from("workspaces")
    .insert({ name, slug })
    .select("id")
    .single();
  if (wErr) return NextResponse.json({ error: wErr.message }, { status: 400 });

  const { error: mErr } = await supabase
    .from("workspace_members")
    .insert({ workspace_id: ws.id, user_id: user.id, role: "owner" });
  if (mErr) return NextResponse.json({ error: mErr.message }, { status: 400 });

  return NextResponse.redirect(new URL("/dashboard", process.env.SITE_URL || "http://localhost:3000"));
}
