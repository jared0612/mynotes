import { Router } from 'express';
import {
  readFolderTree,
  createFolder,
  renameFolder,
  deleteFolder,
} from '../services/fileService.js';

const router = Router();

/**
 * GET /api/folders
 * Read the entire folder tree.
 */
router.get('/', async (req, res) => {
  try {
    const folders = await readFolderTree();
    res.json(folders);
  } catch (err) {
    console.error('[Folders] Error reading folder tree:', err.message);
    res.status(500).json({ error: 'Failed to read folders' });
  }
});

/**
 * POST /api/folders
 * Create a new folder.
 * Body: { name: string }
 */
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'Folder name is required' });
    }
    // Sanitize name: remove slashes and dots
    const sanitizedName = name.replace(/[\/\\\.]/g, '').trim();
    if (!sanitizedName) {
      return res.status(400).json({ error: 'Invalid folder name' });
    }
    const folder = await createFolder(sanitizedName);
    res.status(201).json(folder);
  } catch (err) {
    console.error('[Folders] Error creating folder:', err.message);
    res.status(500).json({ error: 'Failed to create folder' });
  }
});

/**
 * PATCH /api/folders/:id
 * Rename a folder.
 * Body: { name: string }
 */
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'New folder name is required' });
    }
    const sanitizedName = name.replace(/[\/\\\.]/g, '').trim();
    if (!sanitizedName) {
      return res.status(400).json({ error: 'Invalid folder name' });
    }
    const result = await renameFolder(id, sanitizedName);
    res.json(result);
  } catch (err) {
    console.error('[Folders] Error renaming folder:', err.message);
    res.status(500).json({ error: 'Failed to rename folder' });
  }
});

/**
 * DELETE /api/folders/:id
 * Delete a folder (move to trash).
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await deleteFolder(decodeURIComponent(id));
    res.json(result);
  } catch (err) {
    console.error('[Folders] Error deleting folder:', err.message);
    res.status(500).json({ error: 'Failed to delete folder' });
  }
});

export default router;
