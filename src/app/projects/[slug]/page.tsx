// app/projects/[slug]/page.tsx
import { supabaseServer } from "@/lib/supabase";
import { notFound } from "next/navigation";
import Link from "next/link";
import Markdown from "react-markdown";

export default async function ProjectPage({ params }: { params: { slug: string } }) {
  const supabase = supabaseServer();
  const [{ data: project }, { data: { user } }] = await Promise.all([
    supabase.from("projects").select("*").eq("slug", params.slug).single(),
    supabase.auth.getUser()
  ]);

  if (!project || (!project.is_published && user?.id !== project.user_id)) {
    return notFound();
  }

  const canEdit = user?.id === project.user_id;

  return (
    <article className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold">{project.title}</h1>
      <p className="opacity-70 mt-1">{project.subtitle}</p>
      <div className="prose prose-invert mt-8">
        <Markdown>{project.content_md ?? ""}</Markdown>
      </div>

      {canEdit && (
        <div className="mt-10">
          <Link href={`/dashboard/projects/${project.id}/edit`} className="rounded-xl border border-white/15 bg-white/5 px-4 py-2">
            Editar no Dashboard
          </Link>
        </div>
      )}
    </article>
  );
}
