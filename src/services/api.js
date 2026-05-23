/**
 * API service module for MyNotes.
 * Encapsulates all HTTP calls to the Express backend.
 */

const API_BASE = '/api';

/**
 * Fetch the current workspace configuration.
 * @returns {Promise<{path: string, initialized: boolean}>}
 */
export async function getWorkspace() {
  const res = await fetch(`${API_BASE}/workspace`);
  if (!res.ok) throw new Error('Failed to fetch workspace');
  return res.json();
}

/**
 * Initialize the workspace.
 * @param {string} [customPath] - Optional custom workspace path
 * @returns {Promise<{path: string, initialized: boolean, message: string}>}
 */
export async function initWorkspace(customPath) {
  const res = await fetch(`${API_BASE}/workspace/init`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: customPath || undefined }),
  });
  if (!res.ok) throw new Error('Failed to initialize workspace');
  return res.json();
}

/**
 * Fetch the entire folder tree.
 * @returns {Promise<Array>} Array of folder objects with notes
 */
export async function getFolders() {
  const res = await fetch(`${API_BASE}/folders`);
  if (!res.ok) throw new Error('Failed to fetch folders');
  return res.json();
}

/**
 * Create a new folder.
 * @param {string} name - Folder name
 * @returns {Promise<{id: string, name: string, expanded: boolean, notes: Array}>}
 */
export async function createFolder(name) {
  const res = await fetch(`${API_BASE}/folders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  if (!res.ok) throw new Error('Failed to create folder');
  return res.json();
}

/**
 * Rename a folder.
 * @param {string} folderId - Current folder name (ID)
 * @param {string} newName - New folder name
 * @returns {Promise<{id: string, name: string, oldId: string}>}
 */
export async function renameFolder(folderId, newName) {
  const res = await fetch(`${API_BASE}/folders/${encodeURIComponent(folderId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: newName }),
  });
  if (!res.ok) throw new Error('Failed to rename folder');
  return res.json();
}

/**
 * Delete a folder (moves to trash).
 * @param {string} folderId - Folder name (ID)
 * @returns {Promise<{id: string, deleted: boolean}>}
 */
export async function deleteFolder(folderId) {
  const res = await fetch(`${API_BASE}/folders/${encodeURIComponent(folderId)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete folder');
  return res.json();
}

/**
 * Fetch a note's content.
 * @param {string} noteId - Note relative path (e.g. "学习笔记/02. 操作系统.md")
 * @returns {Promise<{id: string, name: string, content: string}>}
 */
export async function getNote(noteId) {
  const res = await fetch(`${API_BASE}/notes/${encodeURIComponent(noteId)}`);
  if (!res.ok) throw new Error('Failed to fetch note');
  return res.json();
}

/**
 * Create a new note in a folder.
 * @param {string} folderId - Folder name
 * @param {string} name - Note filename
 * @returns {Promise<{id: string, name: string}>}
 */
export async function createNote(folderId, name) {
  const res = await fetch(`${API_BASE}/notes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ folderId, name }),
  });
  if (!res.ok) throw new Error('Failed to create note');
  return res.json();
}

/**
 * Update a note's content.
 * @param {string} noteId - Note relative path
 * @param {string} content - New markdown content
 * @returns {Promise<{id: string, name: string, lastModified: string}>}
 */
export async function updateNoteContent(noteId, content) {
  const res = await fetch(`${API_BASE}/notes/${encodeURIComponent(noteId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  });
  if (!res.ok) throw new Error('Failed to update note');
  return res.json();
}

/**
 * Rename a note.
 * @param {string} noteId - Current note relative path
 * @param {string} newName - New filename
 * @returns {Promise<{id: string, name: string, oldId: string}>}
 */
export async function renameNote(noteId, newName) {
  const res = await fetch(`${API_BASE}/notes/${encodeURIComponent(noteId)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: newName }),
  });
  if (!res.ok) throw new Error('Failed to rename note');
  return res.json();
}

/**
 * Delete a note (moves to trash).
 * @param {string} noteId - Note relative path
 * @returns {Promise<{id: string, deleted: boolean}>}
 */
export async function deleteNote(noteId) {
  const res = await fetch(`${API_BASE}/notes/${encodeURIComponent(noteId)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Failed to delete note');
  return res.json();
}

