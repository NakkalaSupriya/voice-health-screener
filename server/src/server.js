import http from 'http';
import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { setupCallWebSocket } from './websocket/callHandler.js';

const app = express();
app.use(cors({ origin: env.clientOrigin }));
app.get('/health', (_req, res) => res.json({ ok: true }));

const server = http.createServer(app);
setupCallWebSocket(server);

server.listen(env.port, () => {
  console.log(`Voice Health Screener server listening on http://localhost:${env.port}`);
});
