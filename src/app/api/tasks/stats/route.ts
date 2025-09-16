
// Importa conexão com MongoDB
import clientPromise from "../../../../lib/mongodb";
// Importa utilitário para resposta HTTP
import { NextResponse } from "next/server";
// Importa tipo Document do MongoDB
import type { Document } from "mongodb";

// Handler GET /api/tasks/stats: retorna estatísticas agregadas das tarefas
export async function GET() {
  try {
    // Conecta ao banco
    const client = await clientPromise;
    const db = client.db("banco-next");

    // Pipeline de agregação para gerar estatísticas
    const pipeline: Document[] = [
      {
        $facet: {
          // Totais gerais: total, concluídas, abertas
          totals: [
            { $group: { _id: null, total: { $sum: 1 }, done: { $sum: { $cond: ["$done", 1, 0] } } } },
            { $project: { _id: 0, total: 1, done: 1, open: { $subtract: ["$total", "$done"] } } },
          ],
          // Estatísticas por tag (top 10)
          byTag: [
            { $unwind: { path: "$tags", preserveNullAndEmptyArrays: false } },
            { $group: { _id: "$tags", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 },
          ],
          // Estatísticas por prioridade
          byPriority: [
            { $group: { _id: "$priority", count: { $sum: 1 } } },
            { $sort: { count: -1 } },
          ],
        },
      },
      {
        // Projeta resultado final agrupando os dados
        $project: {
          totals: { $arrayElemAt: ["$totals", 0] },
          byTag: 1,
          byPriority: 1,
        },
      },
    ];

    // Executa agregação e retorna estatísticas
    const [result] = await db.collection("tasks").aggregate(pipeline).toArray();
    return NextResponse.json(result ?? {});
  } catch (error) {
    // Loga erro e retorna status 500
    console.error(error);
    return NextResponse.json({ error: "Erro ao gerar estatísticas" }, { status: 500 });
  }
}
