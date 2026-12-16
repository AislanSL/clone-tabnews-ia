import { query } from "../../../../infra/database";

// O status precisa ser lido a cada request, nunca no build.
export const dynamic = "force-dynamic";

// server_version pode vir com sufixo da distribuição: "19.0 (Debian 19.0-2)".
const DATABASE_STATUS_QUERY = `
  SELECT
    split_part(current_setting('server_version'), ' ', 1) AS version,
    current_setting('max_connections')::int AS max_connections,
    (
      SELECT count(*)::int
      FROM pg_stat_activity
      WHERE datname = current_database()
    ) AS opened_connections
`;

export async function GET() {
  const result = await query(DATABASE_STATUS_QUERY);

  return Response.json({
    updated_at: new Date().toISOString(),
    dependencies: {
      database: result.rows[0],
    },
  });
}
