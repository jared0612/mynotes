import { Search, Plus } from 'lucide-react';
import FolderTree from './FolderTree';

/**
 * Left sidebar panel showing note management with search and folder tree.
 */
export default function Sidebar({
  folders,
  selectedNoteId,
  searchQuery,
  onSearchChange,
  onSelectNote,
  onToggleFolder,
  onCreateFolder,
  onAddNote,
}) {
  return (
    <div className="w-60 flex flex-col bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 shrink-0">
      {/* Header */}
      <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
        笔记管理
      </div>

      {/* Search box */}
      <div className="px-3 pb-2">
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="搜索笔记..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 text-gray-900 dark:text-gray-100 placeholder-gray-400"
          />
        </div>
      </div>

      {/* Folder tree */}
      <div className="flex-1 overflow-y-auto px-1">
        <FolderTree
          folders={folders}
          selectedNoteId={selectedNoteId}
          onSelectNote={onSelectNote}
          onToggleFolder={onToggleFolder}
          onAddNote={onAddNote}
        />
      </div>

      {/* New folder button */}
      <div className="px-3 py-2 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={onCreateFolder}
          className="flex items-center gap-2 w-full px-2 py-1.5 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
        >
          <Plus size={14} />
          <span>新建文件夹</span>
        </button>
      </div>
    </div>
  );
}
