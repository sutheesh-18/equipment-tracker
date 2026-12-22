import express from 'express';
import { createServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { login, logout, requireAuth, isAuthed } from './auth.js';
import equipmentRoutes from './routes.js';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({
  server,
  path: '/ws',
  verifyClient: ({ req }) => isAuthed(req),
});

// Tell every open tab to refetch the list
const broadcast = () =>
  wss.clients.forEach((c) => c.readyState === 1 && c.send('changed'));

app.use(express.json());
app.use(express.static('public'));
app.post('/api/login', login);
app.post('/api/logout', logout);
app.use('/api/equipment', requireAuth, equipmentRoutes(broadcast));

const port = process.env.PORT || 3000;
server.listen(port, () => console.log(`http://localhost:${port}`));
