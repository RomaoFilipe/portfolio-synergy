// app/portfolio/page.tsx
import Image from "next/image";
import Link from "next/link";
import { createSupabaseServer } from "@/lib/supabase-server";

export const revalidate = 60; // cache leve

export default async function Portfolio() {
  const supabase = await createSupabaseServer();

  // usa a VIEW preparada na migration (só public)
  const { data: projects, error } = await supabase
    .from("v_public_projects")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <h1 className="mb-6 text-3xl font-bold">Portfólio</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects?.map((p) => (
          <Link
            key={p.id}
            href={`/projects/${p.slug}`}
            className="group overflow-hidden rounded-2xl border border-white/10 bg-white/5"
          >
            <Image
              src={p.cover ?? "/covers/placeholder.jpg"}
              alt={p.title}
              width={800}
              height={560}
              className="h-48 w-full object-cover transition group-hover:scale-[1.03]"
            />
            <div className="p-4">
              <h3 className="font-semibold">{p.title}</h3>
              {p.subtitle ? (
                <p className="mt-1 text-sm opacity-70">{p.subtitle}</p>
              ) : null}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
