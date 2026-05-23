import fs from 'fs/promises';
import path from 'path';
import os from 'os';

/** Default workspace root directory */
const DEFAULT_WORKSPACE = path.join(os.homedir(), '.mynotes-workspace');

/** Config file path inside workspace */
const CONFIG_DIR = '.mynotes';
const CONFIG_FILE = 'config.json';

/**
 * Get the current workspace path from config.
 * If no workspace is configured, returns the default path.
 * @returns {Promise<string>} Absolute workspace path
 */
export async function getWorkspacePath() {
  const configPath = getConfigPath();
  try {
    const data = await fs.readFile(configPath, 'utf-8');
    const config = JSON.parse(data);
    return config.workspacePath || DEFAULT_WORKSPACE;
  } catch {
    return DEFAULT_WORKSPACE;
  }
}

/**
 * Set the workspace path in config.
 * @param {string} workspacePath - Absolute path to workspace directory
 */
export async function setWorkspacePath(workspacePath) {
  const workspace = await getWorkspacePath();
  const configDir = path.join(workspace, CONFIG_DIR);
  await fs.mkdir(configDir, { recursive: true });
  const configPath = path.join(configDir, CONFIG_FILE);
  const config = { workspacePath };
  await fs.writeFile(configPath, JSON.stringify(config, null, 2), 'utf-8');
}

/**
 * Initialize the workspace directory structure.
 * Creates the root directory, videos directory, and .mynotes config directory.
 * If the workspace is empty, populates it with initial sample data.
 * @param {string} [customPath] - Optional custom workspace path
 * @returns {Promise<string>} The workspace path
 */
export async function initWorkspace(customPath) {
  const workspacePath = customPath || DEFAULT_WORKSPACE;

  // Create main directories
  await fs.mkdir(workspacePath, { recursive: true });
  await fs.mkdir(path.join(workspacePath, 'videos'), { recursive: true });
  await fs.mkdir(path.join(workspacePath, CONFIG_DIR), { recursive: true });
  await fs.mkdir(path.join(workspacePath, CONFIG_DIR, 'trash'), { recursive: true });

  // Save config
  const configPath = path.join(workspacePath, CONFIG_DIR, CONFIG_FILE);
  await fs.writeFile(configPath, JSON.stringify({ workspacePath }, null, 2), 'utf-8');

  return workspacePath;
}

/**
 * Read the folder tree from the workspace.
 * Returns an array of folder objects with their notes.
 * @returns {Promise<Array>} Folder tree structure
 */
export async function readFolderTree() {
  const workspacePath = await getWorkspacePath();

  try {
    await fs.access(workspacePath);
  } catch {
    return [];
  }

  const entries = await fs.readdir(workspacePath, { withFileTypes: true });
  const folders = [];

  for (const entry of entries) {
    // Skip hidden directories and special dirs
    if (entry.name.startsWith('.') || entry.name === 'videos') continue;

    if (entry.isDirectory()) {
      const folderPath = path.join(workspacePath, entry.name);
      const notes = await readNotesInFolder(folderPath, entry.name);
      folders.push({
        id: entry.name,
        name: entry.name,
        expanded: true,
        notes,
      });
    }
  }

  return folders;
}

/**
 * Read all .md notes in a folder.
 * @param {string} folderPath - Absolute folder path
 * @param {string} folderName - Folder name (used for note ID)
 * @returns {Promise<Array>} Array of note objects
 */
async function readNotesInFolder(folderPath, folderName) {
  const entries = await fs.readdir(folderPath, { withFileTypes: true });
  const notes = [];

  for (const entry of entries) {
    if (entry.isFile() && entry.name.endsWith('.md')) {
      notes.push({
        id: `${folderName}/${entry.name}`,
        name: entry.name,
      });
    }
  }

  return notes;
}

/**
 * Read the content of a note by its relative path (ID).
 * @param {string} noteId - Relative path like "学习笔记/02. 操作系统.md"
 * @returns {Promise<string>} Note content
 */
export async function readNoteContent(noteId) {
  const workspacePath = await getWorkspacePath();
  const notePath = path.join(workspacePath, noteId);

  // Security: prevent path traversal
  const resolved = path.resolve(notePath);
  if (!resolved.startsWith(path.resolve(workspacePath))) {
    throw new Error('Path traversal detected');
  }

  try {
    const content = await fs.readFile(notePath, 'utf-8');
    return content;
  } catch {
    throw new Error(`Note not found: ${noteId}`);
  }
}

/**
 * Create a new note file.
 * @param {string} folderId - Folder name
 * @param {string} name - Note filename (e.g. "新笔记.md")
 * @returns {Promise<object>} Created note object
 */
export async function createNote(folderId, name) {
  const workspacePath = await getWorkspacePath();
  const folderPath = path.join(workspacePath, folderId);

  // Ensure the folder exists
  await fs.mkdir(folderPath, { recursive: true });

  const fileName = name.endsWith('.md') ? name : `${name}.md`;
  const notePath = path.join(folderPath, fileName);
  const content = `# ${fileName.replace('.md', '')}\n\n`;

  // Check if file already exists
  try {
    await fs.access(notePath);
    throw new Error(`Note already exists: ${fileName}`);
  } catch (err) {
    if (err.message.startsWith('Note already exists')) throw err;
    // File doesn't exist, we can create it
  }

  await fs.writeFile(notePath, content, 'utf-8');

  return {
    id: `${folderId}/${fileName}`,
    name: fileName,
  };
}

/**
 * Update a note's content.
 * @param {string} noteId - Relative path like "学习笔记/02. 操作系统.md"
 * @param {string} content - New markdown content
 * @returns {Promise<object>} Updated note info
 */
export async function updateNoteContent(noteId, content) {
  const workspacePath = await getWorkspacePath();
  const notePath = path.join(workspacePath, noteId);

  // Security: prevent path traversal
  const resolved = path.resolve(notePath);
  if (!resolved.startsWith(path.resolve(workspacePath))) {
    throw new Error('Path traversal detected');
  }

  await fs.writeFile(notePath, content, 'utf-8');

  const stat = await fs.stat(notePath);
  return {
    id: noteId,
    name: path.basename(noteId),
    lastModified: stat.mtime.toISOString(),
  };
}

/**
 * Rename a note file.
 * @param {string} noteId - Current relative path
 * @param {string} newName - New filename
 * @returns {Promise<object>} Updated note info with new ID
 */
export async function renameNote(noteId, newName) {
  const workspacePath = await getWorkspacePath();
  const oldPath = path.join(workspacePath, noteId);
  const folder = path.dirname(noteId);
  const fileName = newName.endsWith('.md') ? newName : `${newName}.md`;
  const newPath = path.join(workspacePath, folder, fileName);

  // Security check
  const resolved = path.resolve(newPath);
  if (!resolved.startsWith(path.resolve(workspacePath))) {
    throw new Error('Path traversal detected');
  }

  await fs.rename(oldPath, newPath);

  return {
    id: `${folder}/${fileName}`,
    name: fileName,
    oldId: noteId,
  };
}

/**
 * Delete a note by moving it to the trash directory.
 * @param {string} noteId - Relative path
 * @returns {Promise<object>} Deletion result
 */
export async function deleteNote(noteId) {
  const workspacePath = await getWorkspacePath();
  const notePath = path.join(workspacePath, noteId);

  // Security check
  const resolved = path.resolve(notePath);
  if (!resolved.startsWith(path.resolve(workspacePath))) {
    throw new Error('Path traversal detected');
  }

  const trashDir = path.join(workspacePath, CONFIG_DIR, 'trash');
  await fs.mkdir(trashDir, { recursive: true });

  // Use timestamp to avoid name conflicts in trash
  const timestamp = Date.now();
  const trashName = `${timestamp}_${path.basename(noteId)}`;
  const trashPath = path.join(trashDir, trashName);

  await fs.rename(notePath, trashPath);

  return { id: noteId, deleted: true };
}

/**
 * Create a new folder.
 * @param {string} name - Folder name
 * @returns {Promise<object>} Created folder object
 */
export async function createFolder(name) {
  const workspacePath = await getWorkspacePath();
  const folderPath = path.join(workspacePath, name);

  // Security check
  const resolved = path.resolve(folderPath);
  if (!resolved.startsWith(path.resolve(workspacePath))) {
    throw new Error('Path traversal detected');
  }

  await fs.mkdir(folderPath, { recursive: true });

  return {
    id: name,
    name: name,
    expanded: true,
    notes: [],
  };
}

/**
 * Rename a folder.
 * @param {string} folderId - Current folder name
 * @param {string} newName - New folder name
 * @returns {Promise<object>} Updated folder info
 */
export async function renameFolder(folderId, newName) {
  const workspacePath = await getWorkspacePath();
  const oldPath = path.join(workspacePath, folderId);
  const newPath = path.join(workspacePath, newName);

  // Security check
  const resolved = path.resolve(newPath);
  if (!resolved.startsWith(path.resolve(workspacePath))) {
    throw new Error('Path traversal detected');
  }

  await fs.rename(oldPath, newPath);

  // Update all note IDs inside the renamed folder
  return {
    id: newName,
    name: newName,
    oldId: folderId,
  };
}

/**
 * Delete a folder by moving it to the trash directory.
 * @param {string} folderId - Folder name
 * @returns {Promise<object>} Deletion result
 */
export async function deleteFolder(folderId) {
  const workspacePath = await getWorkspacePath();
  const folderPath = path.join(workspacePath, folderId);

  // Security check
  const resolved = path.resolve(folderPath);
  if (!resolved.startsWith(path.resolve(workspacePath))) {
    throw new Error('Path traversal detected');
  }

  const trashDir = path.join(workspacePath, CONFIG_DIR, 'trash');
  await fs.mkdir(trashDir, { recursive: true });

  const timestamp = Date.now();
  const trashName = `${timestamp}_${folderId}`;
  const trashPath = path.join(trashDir, trashName);

  await fs.rename(folderPath, trashPath);

  return { id: folderId, deleted: true };
}

/**
 * Get the config file path.
 * @returns {string} Config file path
 */
function getConfigPath() {
  return path.join(DEFAULT_WORKSPACE, CONFIG_DIR, CONFIG_FILE);
}
