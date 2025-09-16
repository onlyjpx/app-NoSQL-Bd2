
// Importa conexão com MongoDB
import clientPromise from "../../../../lib/mongodb";
// Importa utilitário para resposta HTTP
import { NextResponse } from "next/server";
// Importa tipos do MongoDB
import { ObjectId } from "mongodb";
import type { WithId, Document } from "mongodb";

// Handler PUT /api/tasks/[id]: atualiza tarefa pelo id
export async function PUT(_request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id;
    // Valida formato do id
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "id inválido" }, { status: 400 });
    }
    // Conecta ao banco
    const client = await clientPromise;
    const db = client.db("banco-next");

    // Lê campos para atualizar do corpo da requisição
    const updates = (await _request.json().catch(() => ({}))) as Partial<{
      title: string;
      done: boolean;
      tags: unknown;
      priority: unknown;
      notes: string;
    }>;
    // Monta objeto de atualização
    const $set: Partial<{ title: string; done: boolean; tags: string[]; priority: number | string; notes: string }> = {};
    if (typeof updates.title === "string") $set.title = updates.title.trim();
    if (typeof updates.done === "boolean") $set.done = updates.done;
    if (Array.isArray(updates.tags)) {
      $set.tags = updates.tags.filter((t): t is string => typeof t === "string");
    }
    if (updates.priority !== undefined) {
      // Aceita número ou texto
      $set.priority = updates.priority as number | string;
    }
    if (typeof updates.notes === "string") {
      $set.notes = updates.notes.trim();
    }
    // Se nenhum campo válido, retorna erro
    if (Object.keys($set).length === 0) {
      return NextResponse.json({ error: "Nenhum campo para atualizar" }, { status: 400 });
    }

    // Atualiza tarefa e retorna documento atualizado
    const result = await db
      .collection("tasks")
      .findOneAndUpdate({ _id: new ObjectId(id) }, { $set }, { returnDocument: "after" });

    if (!result || !result.value) {
      return NextResponse.json({ error: "Tarefa não encontrada" }, { status: 404 });
    }

    const value = result.value as WithId<Document>;
    return NextResponse.json({ ...value, _id: value._id.toString() });
  } catch (error) {
    // Loga erro e retorna status 500
    console.error(error);
    return NextResponse.json({ error: "Erro ao atualizar tarefa" }, { status: 500 });
  }
}

// Handler DELETE /api/tasks/[id]: exclui tarefa pelo id
export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const id = params.id;
    // Valida formato do id
    if (!ObjectId.isValid(id)) {
      return NextResponse.json({ error: "id inválido" }, { status: 400 });
    }

    // Conecta ao banco
    const client = await clientPromise;
    const db = client.db("banco-next");

    // Exclui tarefa pelo id
    const result = await db.collection("tasks").deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Tarefa não encontrada" }, { status: 404 });
    }

    // Retorna confirmação
    return NextResponse.json({ ok: true });
  } catch (error) {
    // Loga erro e retorna status 500
    console.error(error);
    return NextResponse.json({ error: "Erro ao excluir tarefa" }, { status: 500 });
  }
}
