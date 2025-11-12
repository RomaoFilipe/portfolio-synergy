// app/dashboard/projects/new/server-actions.ts
"use server";
import { createSupabaseServer } from "@/lib/supabase-server";
import { redirect } from "next/navigation";

export async function createProjectAction(formData: FormData) {
  const supabase = supabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const payload = {
    user_id: user.id,
    title: formData.get("title"),
    subtitle: formData.get("subtitle"),
    slug: formData.get("slug"),
    cover_url: formData.get("cover_url"),
    content_md: formData.get("content_md"),
    featured: !!formData.get("featured"),
    is_published: !!formData.get("is_published"),
  };

  const { data, error } = await supabase.from("projects").insert(payload).select("slug").single();
  if (error) throw new Error(error.message);

  redirect(`/projects/${data.slug}`);
}
