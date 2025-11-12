// app/dashboard/assets/page.tsx — Server
import Link from "next/link";
import Image from "next/image";
import UploadFormClient from "./UploadFormClient";
import AssetCardClient from "./AssetCardClient";
import { createSupabaseServer } from "@/lib/supabase-server";

export const revalidate = 0;

async function getBase() {
  const supabase = await createSupabaseServer();
  const [{ data: { user } }, { data: ws }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("workspaces").select("id, name").limit(1).single(),
  ]);
  if (!user || !ws) return { user: null, ws: null, projects: [], assets: [] };

  const [{ data: projects }, { data: assets }] = await Promise.all([
    supabase
      .from("projects")
      .select("id, title, slug, cover_asset_id")
      .eq("workspace_id", ws.id)
      .order("updated_at", { ascending: false }),
    supabase
      .from("assets")
      .select("id, project_id, path, kind, position, created_at")
      .eq("workspace_id", ws.id)
      .order("created_at", { ascending: false })
      .limit(60),
  ]);

  return { user, ws, projects: projects ?? [], assets: assets ?? [] };
}

// helper para URL pública do Storage (bucket public)
function publicUrlFromPath(path: string) {
  // path vem como "assets/<project_id>/<file>"
  const root = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const withoutBucket = path.replace(/^assets\//, ""); // remove prefixo p/ montar a URL
  return `${root}/storage/v1/object/public/assets/${withoutBucket}`;
}

export default async function AssetsPage() {
  const { user, ws, projects, assets } = await getBase();
  if (!user || !ws) return <main className="p-6">Precisas de iniciar sessão.</main>;

  return (
    <main className="mx-auto max-w-6xl px-6 py-10 text-slate-100">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Assets</h1>
          <p className="text-sm text-slate-400">Uploads ligados a projetos. Define capas e ordena.</p>
        </div>
        <Link href="/dashboard/projects" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm hover:bg-white/10">
          Voltar aos projetos
        </Link>
      </div>

      <UploadFormClient projects={projects} wsId={ws.id} />

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {assets.map((a) => (
          <AssetCardClient
            key={a.id}
            asset={a}
            projectTitle={projects.find((p) => p.id === a.project_id)?.title}
            publicUrl={publicUrlFromPath(a.path)}
          />
        ))}
      </section>
    </main>
  );
}
