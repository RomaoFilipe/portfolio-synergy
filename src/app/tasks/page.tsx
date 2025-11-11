import { createSupabaseServer } from "@/lib/supabase-server";

export default async function TasksPage() {
  const supabase = await createSupabaseServer();
  const { data: tasks } = await supabase
    .from("tasks")
    .select("id,title,status,priority,created_at")
    .order("created_at", { ascending: true });

  const cols = ["todo","doing","review","done"] as const;
  const grouped = Object.fromEntries(cols.map(c => [c, (tasks||[]).filter(t => t.status === c)]));

  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Tarefas</h1>
      <Kanban initial={grouped} />
    </section>
  );
}

function Kanban({ initial }:{ initial: Record<string, any[]> }) {
  "use client";
  async function move(id: string, status: string) {
    await fetch("/api/tasks/move", { method: "POST", body: JSON.stringify({ id, status }) });
    window.location.reload();
  }

  return (
    <div className="grid grid-cols-4 gap-4">
      {Object.entries(initial).map(([status, items]) => (
        <div key={status}
             onDragOver={(e)=>e.preventDefault()}
             onDrop={(e)=>{ const id = e.dataTransfer.getData("text/plain"); move(id, status); }}
             className="min-h-80 rounded-2xl border p-3">
          <header className="mb-2 flex items-center justify-between">
            <h3 className="font-medium uppercase text-xs opacity-70">{status}</h3>
            <span className="text-xs opacity-60">{items.length}</span>
          </header>
          <div className="space-y-2">
            {items.map(t => (
              <article key={t.id}
                       draggable
                       onDragStart={(e)=>e.dataTransfer.setData("text/plain", t.id)}
                       className="rounded-xl border p-3 text-sm">
                <p className="font-medium">{t.title}</p>
                <p className="opacity-70 text-xs">{t.priority}</p>
              </article>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
