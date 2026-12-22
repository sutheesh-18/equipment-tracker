import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';

mkdirSync('data', { recursive: true });
const db = new DatabaseSync('data/equipment.db');
db.exec(`CREATE TABLE IF NOT EXISTS equipment (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('available','in_use','maintenance','retired')),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
)`);

export const list = () => db.prepare('SELECT * FROM equipment ORDER BY id DESC').all();
export const create = ({ name, type, status }) =>
  db.prepare('INSERT INTO equipment (name,type,status) VALUES (?,?,?) RETURNING *').get(name, type, status);
export const update = (id, { name, type, status }) =>
  db.prepare(`UPDATE equipment SET name=?, type=?, status=?, updated_at=CURRENT_TIMESTAMP
              WHERE id=? RETURNING *`).get(name, type, status, id);
export const remove = (id) => db.prepare('DELETE FROM equipment WHERE id=?').run(id).changes > 0;
