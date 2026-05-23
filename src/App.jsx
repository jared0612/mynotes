import { useState, useCallback, useEffect, useRef } from 'react';
import * as api from './services/api';
import { useWebSocket } from './hooks/useWebSocket';
import Toolbar from './components/Toolbar';
import Sidebar from './components/Sidebar';
import VideoPlayer from './components/VideoPlayer';
import MarkdownEditor from './components/MarkdownEditor';
import StatusBar from './components/StatusBar';

/**
 * Root application component for MyNotes.
 * Manages global state: folders/notes, selection, theme, and editing content.
 * Data is now persisted via Express API + local filesystem instead of localStorage.
 */
export default function App() {
  // UI preferences (still in localStorage, not note data)
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('mynotes-dark') === 'true';
    } catch {
      return false;
    }
  });

  // Persist dark mode preference
  useEffect(() => {
    try {
      localStorage.setItem('mynotes-dark', String(darkMode));
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  // Persist folder expanded state
  const [expandedFolders, setExpandedFolders] = useState(() => {
    try {
      const stored = localStorage.getItem('mynotes-expanded');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('mynotes-expanded', JSON.stringify(expandedFolders));
    } catch {
      // Ignore
    }
  }, [expandedFolders]);

  // Core data state (loaded from API)
  const [folders, setFolders] = useState([]);
  const [noteContents, setNoteContents] = useState({});
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [lastSaved, setLastSaved] = useState('');
  const [showModal, setShowModal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [workspacePath, setWorkspacePath] = useState('');

  // Debounce timer for auto-save
  const saveTimerRef = useRef(null);

  // Track the currently loaded note ID to avoid stale writes
  const loadedNoteIdRef = useRef(null);

  // Resizable panel state: video panel width percentage (default 55%)
  const [videoWidthPercent, setVideoWidthPercent] = useState(() => {
    try {
      const stored = localStorage.getItem('mynotes-video-width');
      return stored ? parseFloat(stored) : 55;
    } catch {
      return 55;
    }
  });
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);

  // Persist video panel width
  useEffect(() => {
    try {
      localStorage.setItem('mynotes-video-width', String(videoWidthPercent));
    } catch {
      // Ignore
    }
  }, [videoWidthPercent]);

  // Drag handlers for resizable divider
  const handleDividerMouseDown = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const sidebarWidth = 240; // Sidebar fixed width
      const availableWidth = rect.width - sidebarWidth;
      const mouseX = e.clientX - rect.left - sidebarWidth;
      const percent = (mouseX / availableWidth) * 100;
      // Clamp between 20% and 80%
      const clamped = Math.max(20, Math.min(80, percent));
      setVideoWidthPercent(clamped);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [isDragging]);

  // Load folders from API on mount
  useEffect(() => {
    async function loadData() {
      try {
        // Initialize workspace first
        const wsInfo = await api.getWorkspace();
        setWorkspacePath(wsInfo.path || '');

        if (!wsInfo.initialized) {
          await api.initWorkspace();
        }

        const foldersData = await api.getFolders();
        setFolders(foldersData);

        // Select the first note if available
        if (foldersData.length > 0 && foldersData[0].notes.length > 0) {
          const firstNoteId = foldersData[0].notes[0].id;
          setSelectedNoteId(firstNoteId);

          // Load first note content
          const noteData = await api.getNote(firstNoteId);
          setNoteContents((prev) => ({ ...prev, [firstNoteId]: noteData.content }));
          loadedNoteIdRef.current = firstNoteId;
        }
      } catch (err) {
        console.error('Failed to load initial data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Load note content when selection changes
  useEffect(() => {
    if (!selectedNoteId) return;

    // If content is already cached, don't re-fetch
    if (noteContents[selectedNoteId] !== undefined) return;

    api.getNote(selectedNoteId).then((data) => {
      setNoteContents((prev) => ({ ...prev, [selectedNoteId]: data.content }));
      loadedNoteIdRef.current = selectedNoteId;
    }).catch((err) => {
      console.error('Failed to load note:', err);
    });
  }, [selectedNoteId]);

  // WebSocket: listen for external file changes
  const handleFileChange = useCallback((event) => {
    const { type, path: filePath } = event;

    if (type === 'change') {
      // A note was modified externally — reload its content
      api.getNote(filePath).then((data) => {
        setNoteContents((prev) => ({ ...prev, [filePath]: data.content }));
      }).catch(() => {});

      // Update lastSaved timestamp
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      setLastSaved(
        `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
      );
    } else if (type === 'create' || type === 'delete' || type === 'createDir' || type === 'deleteDir') {
      // Folder structure changed — reload the tree
      api.getFolders().then(setFolders).catch(() => {});
    }
  }, []);

  useWebSocket(handleFileChange);

  // Derived: find selected note object
  const getSelectedNote = useCallback(() => {
    for (const folder of folders) {
      const note = folder.notes.find((n) => n.id === selectedNoteId);
      if (note) return note;
    }
    return null;
  }, [folders, selectedNoteId]);

  const selectedNote = getSelectedNote();

  // Total counts
  const totalFolders = folders.length;
  const totalNotes = folders.reduce((sum, f) => sum + f.notes.length, 0);

  // Toggle folder expand/collapse
  const toggleFolder = useCallback((folderId) => {
    setExpandedFolders((prev) => ({ ...prev, [folderId]: !prev[folderId] }));
  }, []);

  // Update note content with debounce (500ms auto-save)
  const updateNoteContent = useCallback((noteId, content) => {
    // Update local state immediately
    setNoteContents((prev) => ({ ...prev, [noteId]: content }));

    // Debounced save to API
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = setTimeout(async () => {
      try {
        await api.updateNoteContent(noteId, content);
        const now = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        setLastSaved(
          `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
        );
      } catch (err) {
        console.error('Auto-save failed:', err);
      }
    }, 500);
  }, []);

  // Create new folder
  const createFolder = useCallback(async (name) => {
    try {
      const newFolder = await api.createFolder(name);
      setFolders((prev) => [...prev, { ...newFolder, notes: [] }]);
      setExpandedFolders((prev) => ({ ...prev, [newFolder.id]: true }));
    } catch (err) {
      console.error('Failed to create folder:', err);
    }
    setShowModal(null);
  }, []);

  // Create new note in a folder
  const createNote = useCallback(async (folderId, name) => {
    try {
      const newNote = await api.createNote(folderId, name);
      const content = `# ${name.replace('.md', '')}\n\n`;
      setNoteContents((prev) => ({ ...prev, [newNote.id]: content }));
      setSelectedNoteId(newNote.id);

      // Reload folders to include the new note
      const updatedFolders = await api.getFolders();
      setFolders(updatedFolders);
    } catch (err) {
      console.error('Failed to create note:', err);
    }
    setShowModal(null);
  }, []);

  // Delete selected note
  const deleteNote = useCallback(async (noteId) => {
    try {
      await api.deleteNote(noteId);
      if (selectedNoteId === noteId) {
        setSelectedNoteId(null);
      }
      // Remove from local cache
      setNoteContents((prev) => {
        const copy = { ...prev };
        delete copy[noteId];
        return copy;
      });
      // Reload folders
      const updatedFolders = await api.getFolders();
      setFolders(updatedFolders);
    } catch (err) {
      console.error('Failed to delete note:', err);
    }
    setShowModal(null);
  }, [selectedNoteId]);

  // Rename note
  const renameNote = useCallback(async (noteId, newName) => {
    try {
      const result = await api.renameNote(noteId, newName);
      // Update local cache: move content to new key
      setNoteContents((prev) => {
        const copy = { ...prev };
        const content = copy[noteId];
        if (content !== undefined) {
          delete copy[noteId];
          copy[result.id] = content;
        }
        return copy;
      });
      if (selectedNoteId === noteId) {
        setSelectedNoteId(result.id);
      }
      // Reload folders
      const updatedFolders = await api.getFolders();
      setFolders(updatedFolders);
    } catch (err) {
      console.error('Failed to rename note:', err);
    }
    setShowModal(null);
  }, [selectedNoteId]);

  // Toggle dark mode
  const toggleDarkMode = useCallback(() => {
    setDarkMode((prev) => !prev);
  }, []);

  // Apply expanded state to folders from localStorage
  const foldersWithExpanded = folders.map((f) => ({
    ...f,
    expanded: expandedFolders[f.id] !== false, // default to expanded
  }));

  // Filtered folders based on search
  const filteredFolders = searchQuery
    ? foldersWithExpanded.map((f) => ({
        ...f,
        notes: f.notes.filter((n) =>
          n.name.toLowerCase().includes(searchQuery.toLowerCase())
        ),
        expanded: true,
      })).filter((f) => f.notes.length > 0)
    : foldersWithExpanded;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-400">
        <div className="text-center">
          <div className="text-2xl mb-2">📝</div>
          <p>加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
        {/* Top toolbar */}
        <Toolbar
          darkMode={darkMode}
          toggleDarkMode={toggleDarkMode}
          onNewFolder={() => setShowModal('newFolder')}
          onNewNote={() => setShowModal('newNote')}
          onDelete={() => selectedNoteId && setShowModal('delete')}
          onRename={() => selectedNoteId && setShowModal('rename')}
          onRefresh={async () => {
            const updatedFolders = await api.getFolders();
            setFolders(updatedFolders);
          }}
        />

        {/* Main three-panel area */}
        <div ref={containerRef} className="flex flex-1 overflow-hidden">
          {/* Left panel - Sidebar */}
          <Sidebar
            folders={filteredFolders}
            selectedNoteId={selectedNoteId}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSelectNote={setSelectedNoteId}
            onToggleFolder={toggleFolder}
            onCreateFolder={() => setShowModal('newFolder')}
            onAddNote={(folderId) => setShowModal({ type: 'newNote', folderId })}
          />

          {/* Middle panel - Video Player */}
          <div
            className="flex flex-col bg-gray-50 dark:bg-gray-850 min-w-0"
            style={{ width: `${videoWidthPercent}%` }}
          >
            <VideoPlayer />
          </div>

          {/* Resizable divider */}
          <div
            onMouseDown={handleDividerMouseDown}
            className={`w-1.5 flex-shrink-0 cursor-col-resize relative group ${
              isDragging ? 'bg-blue-400' : 'bg-gray-200 dark:bg-gray-700 hover:bg-blue-300 dark:hover:bg-blue-600'
            } transition-colors`}
          >
            {/* Visual grip indicator */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col gap-[3px]">
              <div className={`w-[3px] h-[3px] rounded-full ${isDragging ? 'bg-white' : 'bg-gray-400 dark:bg-gray-500 group-hover:bg-white'}`} />
              <div className={`w-[3px] h-[3px] rounded-full ${isDragging ? 'bg-white' : 'bg-gray-400 dark:bg-gray-500 group-hover:bg-white'}`} />
              <div className={`w-[3px] h-[3px] rounded-full ${isDragging ? 'bg-white' : 'bg-gray-400 dark:bg-gray-500 group-hover:bg-white'}`} />
            </div>
          </div>

          {/* Right panel - Markdown Editor */}
          <div
            className="flex flex-col bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 min-w-0"
            style={{ width: `${100 - videoWidthPercent - 0.5}%` }}
          >
            <MarkdownEditor
              note={selectedNote}
              content={selectedNoteId ? noteContents[selectedNoteId] || '' : ''}
              onContentChange={updateNoteContent}
              selectedNoteId={selectedNoteId}
            />
          </div>
        </div>

        {/* Bottom status bar */}
        <StatusBar
          totalFolders={totalFolders}
          totalNotes={totalNotes}
          selectedNote={selectedNote}
          lastSaved={lastSaved}
          workspacePath={workspacePath}
        />

        {/* Modal dialogs */}
        {showModal && (
          <ModalDialog
            modal={showModal}
            folders={folders}
            selectedNoteId={selectedNoteId}
            onClose={() => setShowModal(null)}
            onCreateFolder={createFolder}
            onCreateNote={createNote}
            onDeleteNote={deleteNote}
            onRenameNote={renameNote}
          />
        )}
      </div>
    </div>
  );
}

/**
 * Simple modal dialog for create / rename / delete operations.
 */
function ModalDialog({ modal, folders, selectedNoteId, onClose, onCreateFolder, onCreateNote, onDeleteNote, onRenameNote }) {
  const [inputValue, setInputValue] = useState('');

  const modalType = modal?.type || modal;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    if (modalType === 'newFolder') {
      onCreateFolder(inputValue.trim());
    } else if (modalType === 'newNote') {
      const folderId = modal?.folderId || folders[0]?.id;
      if (folderId) {
        onCreateNote(folderId, inputValue.trim().endsWith('.md') ? inputValue.trim() : `${inputValue.trim()}.md`);
      }
    } else if (modalType === 'rename') {
      onRenameNote(selectedNoteId, inputValue.trim().endsWith('.md') ? inputValue.trim() : `${inputValue.trim()}.md`);
    }
    setInputValue('');
  };

  const handleDelete = () => {
    if (selectedNoteId) {
      onDeleteNote(selectedNoteId);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-96 p-6">
        {modalType === 'delete' ? (
          <>
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">确认删除</h3>
            <p className="mb-6 text-gray-600 dark:text-gray-400">确定要删除此笔记吗？文件将被移到废纸篓。</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-md bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
              >
                取消
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 rounded-md bg-red-500 text-white hover:bg-red-600"
              >
                删除
              </button>
            </div>
          </>
        ) : (
          <>
            <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-gray-100">
              {modalType === 'newFolder' ? '新建文件夹' : modalType === 'newNote' ? '新建笔记' : '重命名'}
            </h3>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={modalType === 'newFolder' ? '输入文件夹名称' : '输入笔记名称'}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
                autoFocus
              />
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-md bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-blue-500 text-white hover:bg-blue-600"
                >
                  {modalType === 'rename' ? '确认' : '创建'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
