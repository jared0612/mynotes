import { Router } from 'express';
import {
  readNoteContent,
  createNote,
  updateNoteContent,
  renameNote,
  deleteNote,
} from '../services/fileService.js';

const router = Router();

/**
 * GET /api/notes/*
 * Read a note's content.
 * ID is the relative path (URL-encoded), e.g. "学习笔记/02. 操作系统.md"
 * Uses wildcard (*) because IDs contain slashes.
 */
router.get('/*', async (req, res) => {
  try {
    const noteId = decodeURIComponent(req.params[0]);
    if (!noteId) {
      return res.status(400).json({ error: 'Note ID is required' });
    }
    const content = await readNoteContent(noteId);
    res.json({ id: noteId, name: noteId.split('/').pop(), content });
  } catch (err) {
    console.error('[Notes] Error reading note:', err.message);
    if (err.message.includes('not found')) {
      return res.status(404).json({ error: err.message });
    }
    res.status(500).json({ error: 'Failed to read note' });
  }
});

/**
 * POST /api/notes
 * Create a new note.
 * Body: { folderId: string, name: string }
 */
router.post('/', async (req, res) => {
  try {
    const { folderId, name } = req.body;
    if (!folderId || !name) {
      return res.status(400).json({ error: 'folderId and name are required' });
    }
    const note = await createNote(folderId, name);
    res.status(201).json(note);
  } catch (err) {
    console.error('[Notes] Error creating note:', err.message);
    if (err.message.includes('already exists')) {
      return res.status(409).json({ error: err.message });
    }
    res.status(500).json({ error: 'Failed to create note' });
  }
});

/**
 * PATCH /api/notes/*
 * Update note content or rename a note.
 * Body: { content?: string, name?: string }
 * Uses wildcard (*) because IDs contain slashes.
 */
router.patch('/*', async (req, res) => {
  try {
    const noteId = decodeURIComponent(req.params[0]);
    if (!noteId) {
      return res.status(400).json({ error: 'Note ID is required' });
    }
    const { content, name } = req.body;

    if (name) {
      // Rename the note
      const result = await renameNote(noteId, name);
      res.json(result);
    } else if (typeof content === 'string') {
      // Update content
      const result = await updateNoteContent(noteId, content);
      res.json(result);
    } else {
      return res.status(400).json({ error: 'Either content or name is required' });
    }
  } catch (err) {
    console.error('[Notes] Error updating note:', err.message);
    res.status(500).json({ error: 'Failed to update note' });
  }
});

/**
 * DELETE /api/notes/*
 * Delete a note (move to trash).
 * Uses wildcard (*) because IDs contain slashes.
 */
router.delete('/*', async (req, res) => {
  try {
    const noteId = decodeURIComponent(req.params[0]);
    if (!noteId) {
      return res.status(400).json({ error: 'Note ID is required' });
    }
    const result = await deleteNote(noteId);
    res.json(result);
  } catch (err) {
    console.error('[Notes] Error deleting note:', err.message);
    res.status(500).json({ error: 'Failed to delete note' });
  }
});

export default router;
