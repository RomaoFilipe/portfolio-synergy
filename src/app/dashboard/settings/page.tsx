// app/dashboard/settings/page.tsx — Gestão de Workspace & Membros
import { createSupabaseServer } from "@/lib/supabase-server";
import { revalidatePath } from "next/cache";

export const revalidate = 0;

async function getBase() {
  const supabase = await createSupabaseServer();
  const [{ data: { user } }, { data: ws }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("workspaces").select("id, name").limit(1).single(),
  ]);
  if (!user || !ws) return { user: null, ws: null, members: [] };

  const { data: members } = await supabase
    .from("workspace_members")
    .select("user_id, role, profiles:profiles(id, display_name)")
    .eq("workspace_id", ws.id)
    .order("role");

  return { user, ws, members: members ?? [] };
}

export default async function SettingsPage() {
  const { ws, members } = await getBase();
  if (!ws) return <main className="p-6">Precisas de iniciar sessão.</main>;

  return (
    <main className="mx-auto max-w-4xl px-6 py-10 text-slate-100">
      <h1 className="text-2xl font-bold">Definições</h1>
      <p className="mt-1 text-sm text-slate-400">Gerir nome do workspace, membros e papéis.</p>

      <section className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
        <h2 className="font-semibold">Workspace</h2>
        <RenameWorkspaceForm wsId={ws.id} currentName={ws.name} />
      </section>

      <section className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-semibold">Membros</h2>
        </div>
        <InviteMemberForm wsId={ws.id} />
        <ul className="mt-4 divide-y divide-white/10 rounded-xl border border-white/10">
          {members.length === 0 && <li className="p-3 text-sm opacity-70">Sem membros.</li>}
          {members.map((m) => (
            <li key={m.user_id} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-medium">{m.profiles?.display_name || m.user_id}</div>
                <div className="text-xs opacity-60">{m.user_id}</div>
              </div>
              <div className="flex gap-2">
                <form action={changeRoleAction} className="flex items-center gap-2">
                  <input type="hidden" name="ws_id" value={ws.id} />
                  <input type="hidden" name="user_id" value={m.user_id} />
                  <select name="role" defaultValue={m.role} className="rounded-xl border border-white/10 bg-white/10 px-3 py-1.5 text-sm">
                    <option>owner</option>
                    <option>admin</option>
                    <option>editor</option>
                    <option>viewer</option>
                  </select>
                  <button className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-sm hover:bg-white/10">Atualizar</button>
                </form>
                <form action={removeMemberAction}>
                  <input type="hidden" name="ws_id" value={ws.id} />
                  <input type="hidden" name="user_id" value={m.user_id} />
                  <button className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-sm hover:bg-white/10">Remover</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

// ---------------- Server Actions ----------------
export async function renameWorkspaceAction(formData: FormData) {
  "use server";
  const wsId = formData.get("ws_id") as string;
  const name = (formData.get("name") as string)?.trim();
  if (!name) return;
  const supabase = await createSupabaseServer();
  await supabase.from("workspaces").update({ name }).eq("id", wsId);
  revalidatePath("/dashboard/settings");
}

export async function inviteMemberAction(formData: FormData) {
  "use server";
  const wsId = formData.get("ws_id") as string;
  const email = (formData.get("email") as string)?.trim();
  const role = (formData.get("role") as string) || "viewer";
  if (!email) return;

  const supabase = await createSupabaseServer();
  // 1) procurar utilizador por email em profiles (ou tens sync com auth.users?)
  const { data: profile } = await supabase.from("profiles").select("id").ilike("display_name", email).limit(1).single();
  // acima é um exemplo — em produção, terás de mapear email -> user_id via serviço backend/admin.
  if (!profile?.id) return;

  await supabase.from("workspace_members").upsert({ workspace_id: wsId, user_id: profile.id, role });
  revalidatePath("/dashboard/settings");
}

export async function changeRoleAction(formData: FormData) {
  "use server";
  const wsId = formData.get("ws_id") as string;
  const userId = formData.get("user_id") as string;
  const role = formData.get("role") as string;
  const supabase = await createSupabaseServer();
  await supabase.from("workspace_members").update({ role }).eq("workspace_id", wsId).eq("user_id", userId);
  revalidatePath("/dashboard/settings");
}

export async function removeMemberAction(formData: FormData) {
  "use server";
  const wsId = formData.get("ws_id") as string;
  const userId = formData.get("user_id") as string;
  const supabase = await createSupabaseServer();
  await supabase.from("workspace_members").delete().eq("workspace_id", wsId).eq("user_id", userId);
  revalidatePath("/dashboard/settings");
}

function RenameWorkspaceForm({ wsId, currentName }: { wsId: string; currentName: string }) {
  return (
    <form action={renameWorkspaceAction} className="mt-3 flex gap-2">
      <input type="hidden" name="ws_id" value={wsId} />
      <input name="name" defaultValue={currentName} className="w-full rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm" />
      <button className="rounded-xl bg-emerald-500 px-4 py-2 font-semibold text-slate-900 hover:bg-emerald-400">Guardar</button>
    </form>
  );
}

function InviteMemberForm({ wsId }: { wsId: string }) {
  return (
    <form action={inviteMemberAction} className="grid gap-2 sm:grid-cols-3">
      <input type="hidden" name="ws_id" value={wsId} />
      <input name="email" placeholder="Email do membro" className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm" />
      <select name="role" className="rounded-xl border border-white/10 bg-white/10 px-3 py-2 text-sm">
        <option value="viewer">viewer</option>
        <option value="editor">editor</option>
        <option value="admin">admin</option>
        <option value="owner">owner</option>
      </select>
      <button className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm hover:bg-white/10">Convidar</button>
    </form>
  );
}
