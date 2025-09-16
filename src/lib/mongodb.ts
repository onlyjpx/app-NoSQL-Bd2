
// Importa o cliente do MongoDB e tipos de opções
import { MongoClient, MongoClientOptions } from "mongodb";
import process from "process";

// Recupera a URI de conexão do banco do arquivo .env
const uri = process.env.MONGO_URI as string;
// Opções de configuração do cliente (vazio por padrão)
const options: MongoClientOptions = {};

let cliente: MongoClient;
let clientPromise: Promise<MongoClient>;

// Garante que a URI está definida
if(!uri) {
    throw new Error("MONGO_URI não declarada no .env");
}

// Declaração global para cache do cliente em ambiente de desenvolvimento
declare global {
    var _mongoClientPromise: Promise<MongoClient> | undefined;
}

// No desenvolvimento, reutiliza a conexão para evitar múltiplas instâncias
if(process.env.NODE_ENV === "development") {
    if(!globalThis._mongoClientPromise) {
        // Cria novo cliente e salva a promessa globalmente
        cliente = new MongoClient(uri, options);
        globalThis._mongoClientPromise = cliente.connect();
    }
    // Usa a promessa global
    clientPromise = globalThis._mongoClientPromise!;
}else {
    // Em produção, cria nova conexão a cada execução
    cliente = new MongoClient(uri, options);
    clientPromise = cliente.connect();
}

// Exporta a promessa de conexão para uso nos handlers das rotas
export default clientPromise;
