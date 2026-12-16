import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, inject, test } from "vitest";

const baseUrl = inject("baseUrl");

function createClient() {
  return new Client({
    host: process.env.POSTGRES_HOST,
    port: process.env.POSTGRES_PORT,
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  });
}

describe("GET /api/v1/status", () => {
  // Conexões diretas ao banco, para comparar com o que a rota informa.
  const clients = [createClient(), createClient()];

  beforeAll(() => Promise.all(clients.map((client) => client.connect())));
  afterAll(() => Promise.all(clients.map((client) => client.end())));

  test("retorna a data e a hora atual", async () => {
    const before = Date.now();
    const response = await fetch(`${baseUrl}/api/v1/status`);
    const after = Date.now();
    const body = await response.json();

    expect(response.status).toBe(200);
    const updatedAt = new Date(body.updated_at);
    expect(updatedAt.toISOString()).toBe(body.updated_at);
    expect(updatedAt.getTime()).toBeGreaterThanOrEqual(before);
    expect(updatedAt.getTime()).toBeLessThanOrEqual(after);
  });

  test("retorna a versão e as conexões do banco de dados", async () => {
    const response = await fetch(`${baseUrl}/api/v1/status`);
    const { database } = (await response.json()).dependencies;

    const {
      rows: [{ max_connections: maxConnections }],
    } = await clients[0].query("SHOW max_connections");

    expect(response.status).toBe(200);
    expect(database.version).toBe("19.0");
    expect(database.max_connections).toBe(Number(maxConnections));
    // As duas conexões deste teste mais a do próprio servidor.
    expect(database.opened_connections).toBeGreaterThanOrEqual(3);
    expect(database.opened_connections).toBeLessThanOrEqual(
      database.max_connections,
    );
  });

  test("responde à requisição", async () => {
    await fetch(`${baseUrl}/api/v1/status`);
  });
});
