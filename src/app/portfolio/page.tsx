// app/portfolio/page.tsx
import { supabaseServer } from "@/lib/supabase";
import Image from "next/image";
import Link from "next/link";

export const revalidate = 60; // cache leve

export default async function Portfolio() {
  const supabase = supabaseServer();
  const { data: projects } = await supabase
    .from("projects")
    .select("title, subtitle, slug, cover_url, tags")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="text-3xl font-bold mb-6">Portfólio</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects?.map((p) => (
          <Link key={p.slug} href={`/projects/${p.slug}`} className="group rounded-2xl border border-white/10 bg-white/5 overflow-hidden">
            <Image src={p.cover_url ?? "/covers/placeholder.jpg"} alt={p.title} width={800} height={560} className="h-48 w-full object-cover transition group-hover:scale-105" />
            <div className="p-4">
              <h3 className="font-semibold">{p.title}</h3>
              <p className="text-sm opacity-70">{p.subtitle}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
