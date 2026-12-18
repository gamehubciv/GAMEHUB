import { openDatabaseSync } from "expo-sqlite";
const db = openDatabaseSync("jet.db");
db.execSync(
  "CREATE TABLE IF NOT EXISTS rounds(id INTEGER PRIMARY KEY, payload TEXT NOT NULL); PRAGMA user_version=1;",
);
export function load() {
  return db
    .getAllSync<{ payload: string }>("SELECT payload FROM rounds ORDER BY id")
    .map((r) => JSON.parse(r.payload));
}
export function save(rows: any[]) {
  db.withTransactionSync(() => {
    db.runSync("DELETE FROM rounds");
    for (const r of rows)
      db.runSync("INSERT INTO rounds(payload) VALUES(?)", JSON.stringify(r));
  });
}
export function append(rows: unknown[]) {
  db.runSync(
    "INSERT INTO rounds(payload) VALUES(?)",
    JSON.stringify(rows.at(-1)),
  );
}
