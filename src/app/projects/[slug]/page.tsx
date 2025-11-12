// app/projects/[slug]/page.tsx
import { notFound } from "next/navigation";
import Link from "next/link";
import Markdown from "react-markdown";
import { createSupabaseServer } from "@/lib/supabase-server";

export default async function ProjectPage({ params }: { params: { slug: string } }) {
  const supabase = await createSupabaseServer();

  // obtém também unlisted (ou private se fores membro)
  // precisa do workspace -> se tens multi-workspace escolhe o atual, aqui assumo 1 workspace
  // Se guardas o workspace no cookie/param, passa aqui; em fallback, pego o 1º
  const { data: ws } = await supabase.from("workspaces").select("id").limit(1).single();
  if (!ws) return notFound();

  const { data: project } = await supabase
    .rpc("get_project_by_slug_unlisted", { ws: ws.id, s: params.slug });

  if (!project) return notFound();

  // és membro?
  const { data: member } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", project.workspace_id)
    .limit(1)
    .single();

  const canEdit = Boolean(member);

  return (
    <article className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold">{project.title}</h1>
      {project.subtitle ? <p className="mt-1 opacity-70">{project.subtitle}</p> : null}

      <div className="prose prose-invert mt-8">
        <Markdown>{project.content_md ?? ""}</Markdown>
      </div>

      {canEdit && (
        <div className="mt-10">
          <Link
            href={`/dashboard/projects/${project.id}/edit`}
            className="rounded-xl border border-white/15 bg-white/5 px-4 py-2"
          >
            Editar no Dashboard
          </Link>
        </div>
      )}
    </article>
  );
}
