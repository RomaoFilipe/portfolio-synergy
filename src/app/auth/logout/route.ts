import { NextResponse } from "next/server";
import { createSupabaseRoute } from "@/lib/supabase-route";

export async function POST() {
  const supabase = await createSupabaseRoute();
  await supabase.auth.signOut();
  return NextResponse.redirect(new URL("/auth/login", process.env.SITE_URL || "http://localhost:3000"));
}
