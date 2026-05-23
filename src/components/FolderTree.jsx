import { ChevronRight, ChevronDown, FolderOpen, Folder, FileText, Plus, MoreHorizontal } from 'lucide-react';

/**
 * Recursive folder tree component that renders folders and their notes.
 * Supports expand/collapse, note selection, and context actions.
 */
export default function FolderTree({
  folders,
  selectedNoteId,
  onSelectNote,
  onToggleFolder,
  onAddNote,
}) {
  return (
    <div className="space-y-0.5">
      {folders.map((folder) => (
        <div key={folder.id}>
          {/* Folder header */}
          <div className="flex items-center group">
            <button
              onClick={() => onToggleFolder(folder.id)}
              className="flex items-center gap-1 flex-1 px-2 py-1 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
            >
              {folder.expanded ? (
                <ChevronDown size={14} className="text-gray-400 shrink-0" />
              ) : (
                <ChevronRight size={14} className="text-gray-400 shrink-0" />
              )}
              {folder.expanded ? (
                <FolderOpen size={14} className="text-yellow-500 shrink-0" />
              ) : (
                <Folder size={14} className="text-yellow-500 shrink-0" />
              )}
              <span className="truncate">{folder.name}</span>
            </button>
            {/* Hover action buttons */}
            <div className="hidden group-hover:flex items-center gap-0.5 pr-1">
              <button
                onClick={() => onAddNote && onAddNote(folder.id)}
                className="p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-400"
                title="新建笔记"
              >
                <Plus size={12} />
              </button>
              <button
                className="p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-400"
                title="更多操作"
              >
                <MoreHorizontal size={12} />
              </button>
            </div>
          </div>

          {/* Notes list (visible when expanded) */}
          {folder.expanded && (
            <div className="ml-5 space-y-0.5">
              {folder.notes.map((note) => (
                <button
                  key={note.id}
                  onClick={() => onSelectNote(note.id)}
                  className={`flex items-center gap-2 w-full px-2 py-1 text-sm rounded-md transition-colors ${
                    selectedNoteId === note.id
                      ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-medium'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <FileText size={13} className="shrink-0" />
                  <span className="truncate">{note.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
