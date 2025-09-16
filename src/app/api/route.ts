
// Importa a conexão com o MongoDB
import clientPromise from "@/lib/mongodb";
// Importa utilitário para resposta HTTP
import { NextResponse } from "next/server";

// Handler para requisições GET na rota /api (listar usuários)
export async function GET() {
  try {
    // Aguarda conexão com o banco
    const client = await clientPromise;
    // Seleciona o banco de dados
    const db = client.db("banco-next");
    // Busca todos os documentos da coleção 'users'
    const users = await db.collection("users").find({}).toArray();
    // Retorna os usuários em formato JSON
    return NextResponse.json(users);
  } catch (error) {
    // Em caso de erro, loga e retorna erro 500
    console.error(error);
    return NextResponse.json({ error: "Erro ao conectar no banco" }, { status: 500 });
  }
}
