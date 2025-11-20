import fs from "fs";
import path from "path";

const DB_FILE = path.join(process.cwd(), "db.json");

function readDB() {
  try { return JSON.parse(fs.readFileSync(DB_FILE, "utf8")); }
  catch { return { tokens: {} }; }
}
function writeDB(db) { fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2)); }

export function readTokensFor(userId) {
  const db = readDB();
  return db.tokens[userId] || null;
}
export function writeTokensFor(userId, tok) {
  const db = readDB();
  if (tok === null) delete db.tokens[userId];
  else db.tokens[userId] = tok;
  writeDB(db);
}
