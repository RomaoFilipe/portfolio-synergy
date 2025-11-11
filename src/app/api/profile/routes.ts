import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase-server";


export async function POST() {
const supabase = createSupabaseServer();
const { data: { user } } = await supabase.auth.getUser();
if (!user) return NextResponse.json({ ok: false }, { status: 401 });


const full_name = user.user_metadata?.full_name || user.email?.split("@")[0];
const avatar_url = user.user_metadata?.avatar_url || null;


await supabase.from("profiles").upsert({ id: user.id, full_name, avatar_url });
return NextResponse.json({ ok: true });
}