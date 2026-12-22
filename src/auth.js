import { randomUUID } from 'node:crypto';

const USER = process.env.APP_USER || 'admin';
const PASS = process.env.APP_PASSWORD || 'admin123';
const sessions = new Set(); // in memory: a restart logs everyone out

const token = (req) => req.headers.cookie?.match(/(?:^|; )sid=([^;]+)/)?.[1];
export const isAuthed = (req) => sessions.has(token(req));

export function login(req, res) {
  const { username, password } = req.body ?? {};
  if (username !== USER || password !== PASS)
    return res.status(401).json({ error: 'Wrong username or password' });
  const sid = randomUUID();
  sessions.add(sid);
  res.cookie('sid', sid, { httpOnly: true, sameSite: 'strict' }).sendStatus(204);
}

export function logout(req, res) {
  sessions.delete(token(req));
  res.clearCookie('sid').sendStatus(204);
}

export const requireAuth = (req, res, next) =>
  isAuthed(req) ? next() : res.status(401).json({ error: 'Please log in' });
