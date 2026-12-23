// src/config/db.ts
//
// Creates a single PostgreSQL connection pool that the whole backend shares.
// Uses DATABASE_URL with TLS for Neon/Render, or PG* variables locally/in Docker Compose.

import { Pool } from "pg";

const databaseUrl = process.env.DATABASE_URL?.trim();

if (!databaseUrl && !process.env.PGDATABASE) {
  throw new Error(
    "Neither DATABASE_URL nor PGDATABASE is set. Configure server/.env or cloud environment variables."
  );
}

export const pool = databaseUrl
  ? new Pool({
      connectionString: databaseUrl,
      ssl: { rejectUnauthorized: true },
      max: 10,
      connectionTimeoutMillis: 15000,
      idleTimeoutMillis: 30000,
    })
  : new Pool({
      host: process.env.PGHOST ?? "localhost",
      port: Number(process.env.PGPORT ?? 5432),
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
      database: process.env.PGDATABASE,
      max: 10,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000,
    });

export async function testConnection(): Promise<void> {
  const result = await pool.query<{ now: Date }>("SELECT NOW() AS now");
  console.log("PostgreSQL connected. Server time: " + (result.rows[0]?.now ?? 'unknown'));
}
