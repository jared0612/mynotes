import path from 'path';
import chokidar from 'chokidar';
import { getWorkspacePath } from './services/fileService.js';
import { broadcastChange } from './index.js';

let watcher = null;

/**
 * Initialize the file system watcher for the workspace directory.
 * Watches for changes to .md files and broadcasts them via WebSocket.
 */
export async function initWatcher() {
  const workspacePath = await getWorkspacePath();

  watcher = chokidar.watch(workspacePath, {
    ignored: [
      /(^|[\/\\])\../,       // Ignore dotfiles/dotdirs
      '**/videos/**',         // Ignore videos directory
      '**/node_modules/**',   // Ignore node_modules
    ],
    persistent: true,
    ignoreInitial: true,       // Don't fire events for existing files on startup
    awaitWriteFinish: {
      stabilityThreshold: 300, // Wait 300ms for file to stabilize
      pollInterval: 100,
    },
  });

  watcher.on('ready', () => {
    console.log('[Watcher] Watching workspace for changes...');
  });

  watcher.on('add', (filePath) => {
    if (!filePath.endsWith('.md')) return;
    const relativePath = path.relative(workspacePath, filePath);
    console.log('[Watcher] File created:', relativePath);
    broadcastChange('create', relativePath);
  });

  watcher.on('change', (filePath) => {
    if (!filePath.endsWith('.md')) return;
    const relativePath = path.relative(workspacePath, filePath);
    console.log('[Watcher] File changed:', relativePath);
    broadcastChange('change', relativePath);
  });

  watcher.on('unlink', (filePath) => {
    if (!filePath.endsWith('.md')) return;
    const relativePath = path.relative(workspacePath, filePath);
    console.log('[Watcher] File deleted:', relativePath);
    broadcastChange('delete', relativePath);
  });

  watcher.on('addDir', (dirPath) => {
    const relativePath = path.relative(workspacePath, dirPath);
    if (relativePath && !relativePath.includes('.mynotes')) {
      console.log('[Watcher] Directory created:', relativePath);
      broadcastChange('createDir', relativePath);
    }
  });

  watcher.on('unlinkDir', (dirPath) => {
    const relativePath = path.relative(workspacePath, dirPath);
    if (relativePath && !relativePath.includes('.mynotes')) {
      console.log('[Watcher] Directory deleted:', relativePath);
      broadcastChange('deleteDir', relativePath);
    }
  });

  watcher.on('error', (error) => {
    console.error('[Watcher] Error:', error.message);
  });
}

/**
 * Close the watcher (for graceful shutdown).
 */
export function closeWatcher() {
  if (watcher) {
    watcher.close();
    console.log('[Watcher] Stopped watching.');
  }
}
