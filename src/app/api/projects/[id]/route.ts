import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase-server";


export async function PATCH(req: Request, { params }: { params: { id: string } }) {
const supabase = await createSupabaseServer();
const body = await req.json();
const { error } = await supabase.from("projects").update({ ...body, updated_at: new Date().toISOString() }).eq("id", params.id);
if (error) return NextResponse.json({ error: error.message }, { status: 400 });
return NextResponse.json({ ok: true });
}


export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
const supabase = await createSupabaseServer();
const { error } = await supabase.from("projects").delete().eq("id", params.id);
if (error) return NextResponse.json({ error: error.message }, { status: 400 });
return NextResponse.json({ ok: true });
}