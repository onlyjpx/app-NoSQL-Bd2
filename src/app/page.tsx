export default function Home() {
  return (
    <div className="min-h-screen p-8 sm:p-16 animate-fade-in">
      <main className="max-w-5xl mx-auto flex flex-col gap-10">
  {/* Cabeçalho (Hero) */}
        <section className="text-center md:text-left">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
            BD2 – Demo NoSQL com MongoDB
          </h1>
          <p className="mt-4 text-base md:text-lg opacity-80">
            Aplicação simples para demonstrar operações CRUD, consultas com filtros e estatísticas usando um banco NoSQL (MongoDB Atlas) em uma aplicação Next.js.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <a
              className="rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-foreground text-background font-medium text-sm sm:text-base h-11 px-6"
              href="/tasks"
            >
              Abrir CRUD de Tarefas
            </a>
            <a
              className="rounded-full border border-solid border-black/[.08] dark:border-white/[.145] transition-colors flex items-center justify-center hover:bg-[#f2f2f2] dark:hover:bg-[#1a1a1a] hover:border-transparent font-medium text-sm sm:text-base h-11 px-6"
              href="/api/tasks"
              target="_blank"
              rel="noopener noreferrer"
            >
              Ver API (JSON)
            </a>
          </div>
        </section>

  {/* Destaques */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card p-4 animate-slide-up">
            <h3 className="font-semibold">CRUD de Tarefas</h3>
            <p className="text-sm opacity-80 mt-1">
              Crie, liste, conclua e exclua tarefas. Campos flexíveis como tags, prioridade e notas mostram a natureza dinâmica do NoSQL.
            </p>
          </div>
          <div className="card p-4 animate-slide-up">
            <h3 className="font-semibold">Consultas e Filtros</h3>
            <p className="text-sm opacity-80 mt-1">
              Busque por título, filtre por status e por tag. Paginação simples com ordenação por data de criação.
            </p>
          </div>
          <div className="card p-4 animate-slide-up">
            <h3 className="font-semibold">Aggregation Pipeline</h3>
            <p className="text-sm opacity-80 mt-1">
              Estatísticas em tempo real por tags e prioridade, além de totais abertos e concluídos, usando agregações do MongoDB.
            </p>
          </div>
        </section>

  {/* Como funciona */}
        <section className="card p-5 animate-slide-up">
          <h2 className="text-xl font-semibold">Como funciona</h2>
          <ul className="list-disc pl-6 mt-2 space-y-1 text-sm opacity-90">
            <li>API REST no App Router: <code className="px-1 py-[1px] rounded bg-black/5 dark:bg-white/10">/api/tasks</code> e <code className="px-1 py-[1px] rounded bg-black/5 dark:bg-white/10">/api/tasks/[id]</code>.</li>
            <li>Conexão com MongoDB Atlas via driver oficial, com cache de client em desenvolvimento.</li>
            <li>Banco <b>banco-next</b>, coleção <b>tasks</b>.</li>
            <li>Campos dinâmicos (NoSQL): <em>tags</em>, <em>priority</em>, <em>notes</em> armazenados conforme enviados.</li>
            <li>Estatísticas com <code className="px-1 py-[1px] rounded bg-black/5 dark:bg:white/10">/api/tasks/stats</code> (facet/aggregate).</li>
          </ul>
        </section>

  {/* Rodapé simples */}
        <footer className="opacity-70 text-sm text-center md:text-right">
          Projeto BD 2 — {new Date().getFullYear()}
        </footer>
      </main>
    </div>
  );
}
