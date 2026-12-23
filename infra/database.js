import { Pool } from "pg";

function getConnectionConfig() {
  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      // SSL com verificação do certificado. Um sslmode na URL tem prioridade,
      // então um banco sem SSL pode usar "?sslmode=disable".
      ssl: true,
    };
  }

  return {
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  };
}

const pool = new Pool({
  ...getConnectionConfig(),
  connectionTimeoutMillis: 5000,
});

// Sem este listener, a queda de uma conexão ociosa derrubaria o processo.
pool.on("error", (error) => {
  console.error("Erro em uma conexão ociosa com o banco:", error);
});

export function query(text, params) {
  return pool.query(text, params);
}
