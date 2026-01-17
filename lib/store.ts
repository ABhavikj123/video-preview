import fs from "fs";
import path from "path";

export type VideoMeta = {
  id: string;
  name: string;
  duration: number;
  createdAt: number;
};

const dbPath = path.join(process.cwd(), "uploads-db.json");

export function readDB(): VideoMeta[] {
  if (!fs.existsSync(dbPath)) return [];
  return JSON.parse(fs.readFileSync(dbPath, "utf-8") || "[]");
}

export function writeDB(items: VideoMeta[]) {
  fs.writeFileSync(dbPath, JSON.stringify(items, null, 2));
}

export function addVideo(meta: VideoMeta) {
  const db = readDB();
  db.unshift(meta);
  writeDB(db);
}

export function getVideo(id: string) {
  return readDB().find((x) => x.id === id) || null;
}
