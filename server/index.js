import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs/promises';
import { createServer } from 'http';
import { WebSocketServer } from 'ws';
import foldersRouter from './routes/folders.js';
import notesRouter from './routes/notes.js';
import workspaceRouter from './routes/workspace.js';
import { initWatcher } from './watcher.js';

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });

const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API routes
app.use('/api/workspace', workspaceRouter);
app.use('/api/folders', foldersRouter);
app.use('/api/notes', notesRouter);

// Serve static files from dist in production
if (process.env.NODE_ENV === 'production') {
  const distPath = path.join(process.cwd(), 'dist');
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(path.join(distPath, 'index.html'));
    }
  });
}

// WebSocket connection handling
const clients = new Set();

wss.on('connection', (ws) => {
  clients.add(ws);
  console.log('[WS] Client connected. Total:', clients.size);

  ws.on('close', () => {
    clients.delete(ws);
    console.log('[WS] Client disconnected. Total:', clients.size);
  });

  ws.on('error', (err) => {
    console.error('[WS] Error:', err.message);
    clients.delete(ws);
  });
});

/**
 * Broadcast a file change event to all connected WebSocket clients.
 * @param {string} type - Event type: 'change', 'create', 'delete', 'createDir', 'deleteDir'
 * @param {string} filePath - Relative file path from workspace root
 */
export function broadcastChange(type, filePath) {
  const message = JSON.stringify({ type, path: filePath, timestamp: Date.now() });
  for (const client of clients) {
    try {
      if (client.readyState === 1) {
        client.send(message);
      }
    } catch (err) {
      clients.delete(client);
    }
  }
}

// Start server
server.listen(PORT, () => {
  console.log(`[MyNotes Server] Running on http://localhost:${PORT}`);

  // Initialize workspace and file watcher
  (async () => {
    const { initWorkspace } = await import('./services/fileService.js');
    await initWorkspace();
    initWatcher();
  })();
});
