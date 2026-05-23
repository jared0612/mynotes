/**
 * Bottom status bar showing folder/note counts, selected note, workspace path, and save info.
 */
export default function StatusBar({ totalFolders, totalNotes, selectedNote, lastSaved, workspacePath }) {
  return (
    <div className="flex items-center justify-between h-7 px-3 bg-gray-200 dark:bg-gray-800 border-t border-gray-300 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-400 shrink-0">
      {/* Left: counts */}
      <span>共 {totalFolders} 个文件夹，{totalNotes} 个笔记</span>

      {/* Center: selected note */}
      <span>
        {selectedNote ? `已选择：${selectedNote.name}` : '未选择笔记'}
      </span>

      {/* Right: save info + workspace path */}
      <span className="flex items-center gap-2">
        {lastSaved && (
          <span>最后保存：{lastSaved}</span>
        )}
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          自动保存已开启
        </span>
        {workspacePath && (
          <span className="text-gray-400 dark:text-gray-500 hidden lg:inline" title={workspacePath}>
            · {workspacePath}
          </span>
        )}
      </span>
    </div>
  );
}
