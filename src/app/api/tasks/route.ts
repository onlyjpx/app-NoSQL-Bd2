
// Importa conexão com MongoDB
import clientPromise from "@/lib/mongodb";
// Importa utilitário para resposta HTTP
import { NextResponse } from "next/server";
// Importa tipos do MongoDB
import type { WithId, Document, Filter } from "mongodb";

// Handler GET /api/tasks: lista tarefas com filtros, paginação e busca
export async function GET(request: Request) {
  try {
    // Conecta ao banco
    const client = await clientPromise;
    const db = client.db("banco-next");
    // Extrai parâmetros da URL
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q"); // busca por título
    const doneParam = searchParams.get("done"); // filtra por concluído
    const tag = searchParams.get("tag"); // filtra por tag
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10)); // página
    const pageSize = Math.min(50, Math.max(1, parseInt(searchParams.get("pageSize") || "20", 10))); // tamanho da página

    // Monta filtro de busca
    const filter: Filter<Document> = {};
    if (q) {
      filter.title = { $regex: q, $options: "i" }; // busca parcial no título
    }
    if (doneParam === "true" || doneParam === "false") {
      filter.done = doneParam === "true";
    }
    if (tag) {
      filter.tags = tag; // tarefas que contenham essa tag
    }

    // Executa busca paginada e ordenada por data de criação
    const cursor = db
      .collection("tasks")
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize);
    const tasks = await cursor.toArray();

    // Serializa ObjectId para string para evitar problemas de JSON
    const serialized = (tasks as WithId<Document>[])?.map((t) => ({
      ...t,
      _id: t._id?.toString?.() ?? t._id,
    }));
    // Retorna lista de tarefas
    return NextResponse.json(serialized);
  } catch (error) {
    // Loga erro e retorna status 500
    console.error(error);
    return NextResponse.json({ error: "Erro ao buscar tarefas" }, { status: 500 });
  }
}

// Handler POST /api/tasks: cria nova tarefa
export async function POST(request: Request) {
  try {
    // Lê corpo da requisição
    const body = await request.json();
    const { title, tags, priority, notes } = body ?? {};
    // Valida campo obrigatório
    if (!title || typeof title !== "string") {
      return NextResponse.json({ error: "'title' é obrigatório" }, { status: 400 });
    }
    // Conecta ao banco
    const client = await clientPromise;
    const db = client.db("banco-next");
    // Monta documento da tarefa
    const doc: Document = {
      title: title.trim(),
      done: false,
      createdAt: new Date(),
      ...(Array.isArray(tags) ? { tags: tags.filter((t: unknown) => typeof t === "string") } : {}),
      ...(priority !== undefined ? { priority } : {}),
      ...(typeof notes === "string" && notes.trim() ? { notes: notes.trim() } : {}),
    };
    // Insere tarefa no banco
    const result = await db.collection("tasks").insertOne(doc);
    // Retorna tarefa criada
    return NextResponse.json({ _id: result.insertedId.toString(), ...doc }, { status: 201 });
  } catch (error) {
    // Loga erro e retorna status 500
    console.error(error);
    return NextResponse.json({ error: "Erro ao criar tarefa" }, { status: 500 });
  }
}
