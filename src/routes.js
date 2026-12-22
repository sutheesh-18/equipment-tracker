import { Router } from 'express';
import * as db from './db.js';

const STATUSES = ['available', 'in_use', 'maintenance', 'retired'];
const clean = (v) => (typeof v === 'string' ? v.trim() : '');

function validate(req, res, next) {
  const item = { name: clean(req.body?.name), type: clean(req.body?.type), status: req.body?.status };
  if (!item.name || !item.type || !STATUSES.includes(item.status))
    return res.status(400).json({ error: 'Name, type and a valid status are required' });
  req.item = item;
  next();
}

export default function equipmentRoutes(broadcast) {
  const router = Router();
  const notFound = (res) => res.status(404).json({ error: 'Item not found' });

  router.get('/', (req, res) => res.json(db.list()));
  router.post('/', validate, (req, res) => {
    const item = db.create(req.item);
    broadcast();
    res.status(201).json(item);
  });
  router.put('/:id', validate, (req, res) => {
    const item = db.update(Number(req.params.id), req.item);
    if (!item) return notFound(res);
    broadcast();
    res.json(item);
  });
  router.delete('/:id', (req, res) => {
    if (!db.remove(Number(req.params.id))) return notFound(res);
    broadcast();
    res.sendStatus(204);
  });
  return router;
}
