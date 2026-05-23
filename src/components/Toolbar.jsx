import {
  FolderPlus,
  FileText,
  Trash2,
  Pencil,
  RefreshCw,
  Camera,
  Download,
  Upload,
  Sun,
  Moon,
  Settings,
} from 'lucide-react';

/**
 * Top toolbar component with app title, action buttons, and theme toggle.
 */
export default function Toolbar({
  darkMode,
  toggleDarkMode,
  onNewFolder,
  onNewNote,
  onDelete,
  onRename,
  onRefresh,
}) {
  return (
    <div className="flex items-center h-12 px-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shrink-0">
      {/* Left section: traffic lights + app icon + title */}
      <div className="flex items-center gap-2 mr-4">
        {/* Traffic light buttons */}
        <div className="flex items-center gap-1.5 mr-2">
          <span className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-600 cursor-pointer" />
          <span className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-600 cursor-pointer" />
          <span className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-600 cursor-pointer" />
        </div>
        {/* App icon */}
        <span className="text-lg">📝</span>
        <span className="font-semibold text-sm text-gray-800 dark:text-gray-200">MyNotes</span>
      </div>

      {/* Center section: function buttons */}
      <div className="flex items-center gap-1 flex-1 justify-center">
        <ToolbarButton icon={<FolderPlus size={16} />} title="新建文件夹" onClick={onNewFolder} />
        <ToolbarButton icon={<FileText size={16} />} title="新建笔记" onClick={onNewNote} />
        <div className="w-px h-5 bg-gray-300 dark:bg-gray-600 mx-1" />
        <ToolbarButton icon={<Trash2 size={16} />} title="删除" onClick={onDelete} />
        <ToolbarButton icon={<Pencil size={16} />} title="重命名" onClick={onRename} />
        <div className="w-px h-5 bg-gray-300 dark:bg-gray-600 mx-1" />
        <ToolbarButton icon={<RefreshCw size={16} />} title="刷新" onClick={onRefresh} />
        <ToolbarButton icon={<Camera size={16} />} title="截图" onClick={() => {}} />
        <ToolbarButton icon={<Download size={16} />} title="导入" onClick={() => {}} />
        <ToolbarButton icon={<Upload size={16} />} title="导出" onClick={() => {}} />
      </div>

      {/* Right section: theme toggle + settings */}
      <div className="flex items-center gap-2">
        <button
          onClick={toggleDarkMode}
          className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
          title={darkMode ? '浅色模式' : '深色模式'}
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button
          className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
          title="设置"
        >
          <Settings size={16} />
        </button>
      </div>
    </div>
  );
}

/**
 * Reusable toolbar button component.
 */
function ToolbarButton({ icon, title, onClick }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400 transition-colors"
    >
      {icon}
    </button>
  );
}
