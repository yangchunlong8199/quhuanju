import pg from "pg";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { config } from "../config.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function runMigrations() {
  const client = new pg.Client({ connectionString: config.databaseUrl });
  await client.connect();

  const migrationsDir = path.join(__dirname, "migrations");
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), "utf-8");
    await client.query(sql);
    console.log(`Migration: ${file}`);
  }

  await client.end();
}

runMigrations().catch((err) => {
  console.error(err);
  process.exit(1);
});
