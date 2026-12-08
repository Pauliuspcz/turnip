import { DatabaseSync } from "node:sqlite";

export const db = new DatabaseSync("turnip.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS incidents (
    id          TEXT PRIMARY KEY,
    description TEXT NOT NULL DEFAULT '',
    category    TEXT,
    cause       TEXT,
    status      TEXT NOT NULL DEFAULT 'draft',
    anonymous   INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS experiences (
    id          TEXT PRIMARY KEY,
    description TEXT NOT NULL DEFAULT '',
    category    TEXT,
    status      TEXT NOT NULL DEFAULT 'draft',
    anonymous   INTEGER NOT NULL DEFAULT 0,
    created_at  TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

function addColumnIfMissing(table: string, column: string, type: string) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!columns.some((c) => c.name === column))
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
}

addColumnIfMissing("incidents", "project", "TEXT");
addColumnIfMissing("experiences", "project", "TEXT");
addColumnIfMissing("experiences", "reporter_name", "TEXT");
addColumnIfMissing("incidents", "reporter_name", "TEXT");
addColumnIfMissing("incidents", "image", "TEXT");
addColumnIfMissing("experiences", "image", "TEXT");
