import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase-server";

export async function POST(req: Request) {
  const supabase = await createSupabaseServer();
  const { id, status } = await req.json(); // TODO: opcional position
  const { error } = await supabase.from("tasks").update({ status }).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
