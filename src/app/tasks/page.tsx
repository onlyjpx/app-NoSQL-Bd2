"use client";
import { useEffect, useMemo, useState } from "react";

type Task = {
  _id: string;
  title: string;
  done: boolean;
  createdAt?: string;
  tags?: string[];
  priority?: number | string;
  notes?: string;
};

type Stats = {
  totals?: { total: number; done: number; open: number };
  byTag?: { _id: string; count: number }[];
  byPriority?: { _id: string | number | null; count: number }[];
};

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [tags, setTags] = useState("");
  const [priority, setPriority] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [q, setQ] = useState("");
  const [done, setDone] = useState<string>("");
  const [tagFilter, setTagFilter] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{
    title: string;
    tags: string;
    priority: string;
    notes: string;
  }>({ title: "", tags: "", priority: "", notes: "" });

  const queryString = useMemo(() => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (done) sp.set("done", done);
    if (tagFilter) sp.set("tag", tagFilter);
    return sp.toString();
  }, [q, done, tagFilter]);

  async function fetchTasks() {
    setLoading(true);
    try {
      const res = await fetch(`/api/tasks${queryString ? `?${queryString}` : ""}`, { cache: "no-store" });
      const data = await res.json();
      setTasks(data);
    } finally {
      setLoading(false);
    }
  }

  async function fetchStats() {
    const res = await fetch("/api/tasks/stats", { cache: "no-store" });
    const data = await res.json();
    setStats(data);
  }

  useEffect(() => {
    (async () => {
      // Buscar tarefas
      setLoading(true);
      try {
        const res = await fetch(`/api/tasks${queryString ? `?${queryString}` : ""}`, { cache: "no-store" });
        const data = await res.json();
        setTasks(data);
      } finally {
        setLoading(false);
      }
      // Buscar estatísticas
      const resStats = await fetch("/api/tasks/stats", { cache: "no-store" });
      const dataStats = await resStats.json();
      setStats(dataStats);
    })();
  }, [queryString]);

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    const preparedTags = tags
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const preparedPriority = priority === "" ? undefined : isNaN(Number(priority)) ? priority : Number(priority);
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, tags: preparedTags, priority: preparedPriority, notes }),
    });
    if (res.ok) {
      setTitle("");
      setTags("");
      setPriority("");
      setNotes("");
      fetchTasks();
      fetchStats();
    }
  }

  async function toggleTask(id: string, doneFlag: boolean) {
    await fetch(`/api/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: !doneFlag }),
    });
    fetchTasks();
    fetchStats();
  }

  async function deleteTask(id: string) {
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    fetchTasks();
    fetchStats();
  }

  function startEdit(t: Task) {
    setEditingId(t._id);
    setEditForm({
      title: t.title ?? "",
      tags: (t.tags ?? []).join(", "),
      priority: t.priority === undefined ? "" : String(t.priority),
      notes: t.notes ?? "",
    });
  }

  function cancelEdit() {
    setEditingId(null);
  }

  async function saveEdit(id: string) {
    const preparedTags = editForm.tags
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const preparedPriority = editForm.priority === "" ? undefined : isNaN(Number(editForm.priority)) ? editForm.priority : Number(editForm.priority);
    await fetch(`/api/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editForm.title,
        tags: preparedTags,
        priority: preparedPriority,
        notes: editForm.notes,
      }),
    });
    setEditingId(null);
    fetchTasks();
    fetchStats();
  }

  return (
    <div className="max-w-5xl mx-auto py-8 sm:py-12 px-2 sm:px-4 flex flex-col gap-6 animate-fade-in">
      <h1 className="text-2xl md:text-3xl font-semibold">Tarefas (MongoDB - NoSQL)</h1>

      {/* Painel de criação com campos flexíveis (NoSQL) */}
      <form
        onSubmit={addTask}
        className="grid grid-cols-1 md:grid-cols-5 gap-2 items-start card p-3 animate-slide-up"
      >
        <input
          className="md:col-span-2 border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-foreground/30 transition"
          placeholder="Título da tarefa"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <input
          className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-foreground/30 transition"
          placeholder="Tags (vírgula separadas)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />
        <input
          className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-foreground/30 transition"
          placeholder="Prioridade (número ou texto)"
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        />
        <input
          className="md:col-span-5 border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-foreground/30 transition"
          placeholder="Notas (opcional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <button
          className="bg-foreground text-background rounded px-4 py-2 md:col-span-1 hover:opacity-90 active:opacity-80 transition"
          type="submit"
        >
          Adicionar
        </button>
      </form>

      {/* Filtros e busca */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 items-end">
        <input
          className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-foreground/30 transition"
          placeholder="Buscar por título (q)"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select
          className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-foreground/30 transition"
          value={done}
          onChange={(e) => setDone(e.target.value)}
        >
          <option value="">Todas</option>
          <option value="true">Concluídas</option>
          <option value="false">Abertas</option>
        </select>
        <input
          className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-foreground/30 transition"
          placeholder="Filtrar por tag"
          value={tagFilter}
          onChange={(e) => setTagFilter(e.target.value)}
        />
        <button
          className="border rounded px-3 py-2 hover:bg-black/5 dark:hover:bg-white/10 transition"
          onClick={() => {
            setQ("");
            setDone("");
            setTagFilter("");
          }}
        >
          Limpar filtros
        </button>
      </div>

      {/* Estatísticas (Aggregation Pipeline) */}
      <div className="card p-3 animate-slide-up">
        <h2 className="font-semibold mb-2">Estatísticas</h2>
        {!stats ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <div className="h-20 rounded skeleton" />
            <div className="h-20 rounded skeleton" />
            <div className="h-20 rounded skeleton" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
            <div className="border rounded p-2">
              <div>Total: {stats.totals?.total ?? 0}</div>
              <div>Concluídas: {stats.totals?.done ?? 0}</div>
              <div>Abertas: {stats.totals?.open ?? 0}</div>
            </div>
            <div className="border rounded p-2">
              <div className="font-medium">Top Tags</div>
              <ul className="list-disc pl-5">
                {stats.byTag?.map((t) => (
                  <li key={t._id} className="flex items-center justify-between">
                    <span className="chip">{t._id}</span>
                    <span className="opacity-70">{t.count}</span>
                  </li>
                )) || <li>Nenhuma</li>}
              </ul>
            </div>
            <div className="border rounded p-2">
              <div className="font-medium">Por Prioridade</div>
              <ul className="list-disc pl-5">
                {stats.byPriority?.map((p, idx) => (
                  <li key={`${p._id}-${idx}`} className="flex items-center justify-between">
                    <span className="chip">{String(p._id)}</span>
                    <span className="opacity-70">{p.count}</span>
                  </li>
                )) || <li>Nenhuma</li>}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Lista de tarefas */}
      {loading ? (
        <p>Carregando...</p>
      ) : tasks.length === 0 ? (
        <p>Nenhuma tarefa encontrada.</p>
      ) : (
        <ul className="space-y-2">
          {tasks.map((t) => {
            const isEditing = editingId === t._id;
            return (
              <li key={t._id} className="card p-3 animate-slide-up">
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center justify-between">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={t.done}
                        onChange={() => toggleTask(t._id, t.done)}
                        className="size-4"
                      />
                      {!isEditing ? (
                        <span className={t.done ? "line-through opacity-60" : ""}>{t.title}</span>
                      ) : (
                        <input
                          className="border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-foreground/30 transition"
                          value={editForm.title}
                          onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                        />
                      )}
                    </label>
                    <div className="flex gap-3">
                      {!isEditing ? (
                        <>
                          <button
                            className="text-blue-600 hover:underline hover:opacity-80 active:opacity-60 transition"
                            onClick={() => startEdit(t)}
                          >
                            Editar
                          </button>
                          <button
                            className="text-red-600 hover:underline hover:opacity-80 active:opacity-60 transition"
                            onClick={() => deleteTask(t._id)}
                          >
                            Excluir
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className="bg-foreground text-background rounded px-3 py-1 hover:opacity-90 active:opacity-80 transition"
                            onClick={() => saveEdit(t._id)}
                          >
                            Salvar
                          </button>
                          <button
                            className="border rounded px-3 py-1 hover:bg-black/5 dark:hover:bg-white/10 transition"
                            onClick={cancelEdit}
                          >
                            Cancelar
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Campos adicionais */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <div>
                      <div className="text-xs opacity-70 mb-1">Tags</div>
                      {!isEditing ? (
                        <div className="flex flex-wrap gap-1">
                          {(t.tags ?? []).length === 0 ? (
                            <span className="opacity-50">—</span>
                          ) : (
                            t.tags!.map((tag, idx) => (
                              <span key={idx} className="chip">{tag}</span>
                            ))
                          )}
                        </div>
                      ) : (
                        <input
                          className="border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-foreground/30 transition"
                          value={editForm.tags}
                          onChange={(e) => setEditForm((f) => ({ ...f, tags: e.target.value }))}
                          placeholder="Ex.: estudo, urgente"
                        />
                      )}
                    </div>
                    <div>
                      <div className="text-xs opacity-70 mb-1">Prioridade</div>
                      {!isEditing ? (
                        <span className="chip">{t.priority === undefined ? "—" : String(t.priority)}</span>
                      ) : (
                        <input
                          className="border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-foreground/30 transition"
                          value={editForm.priority}
                          onChange={(e) => setEditForm((f) => ({ ...f, priority: e.target.value }))}
                          placeholder="Ex.: 1, alta"
                        />
                      )}
                    </div>
                    <div>
                      <div className="text-xs opacity-70 mb-1">Notas</div>
                      {!isEditing ? (
                        <span className="opacity-80">{t.notes ?? "—"}</span>
                      ) : (
                        <input
                          className="border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-foreground/30 transition w-full"
                          value={editForm.notes}
                          onChange={(e) => setEditForm((f) => ({ ...f, notes: e.target.value }))}
                          placeholder="Observações"
                        />
                      )}
                    </div>
                  </div>

                  {/* Inspector do documento para demonstrar NoSQL (campos flexíveis) */}
                  <pre className="mt-2 text-xs bg-black/5 dark:bg-white/10 p-2 rounded overflow-auto">
                    {JSON.stringify(t, null, 2)}
                  </pre>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
