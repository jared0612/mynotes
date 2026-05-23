import { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import {
  Heading,
  Bold,
  Italic,
  Code,
  Link,
  Image,
  List,
  ListOrdered,
  MoreHorizontal,
  Maximize2,
  Save,
  X,
  Plus,
} from 'lucide-react';

/**
 * Right panel: Markdown editor with syntax highlighting, line numbers,
 * toolbar, and tab management.
 * Now uses debounced API save instead of localStorage.
 */
export default function MarkdownEditor({ note, content, onContentChange, selectedNoteId }) {
  const textareaRef = useRef(null);
  const [cursorLine, setCursorLine] = useState(1);
  const [cursorCol, setCursorCol] = useState(1);
  const [openTabs, setOpenTabs] = useState([]);

  // Update tabs when a new note is selected
  useEffect(() => {
    if (selectedNoteId && note) {
      setOpenTabs((prev) => {
        const exists = prev.find((t) => t.id === selectedNoteId);
        if (!exists) {
          return [...prev, { id: selectedNoteId, name: note.name }];
        }
        return prev;
      });
    }
  }, [selectedNoteId, note]);

  // Calculate word count (Chinese characters + English words)
  const wordCount = useMemo(() => {
    if (!content) return 0;
    const chineseChars = (content.match(/[\u4e00-\u9fff]/g) || []).length;
    const englishWords = content
      .replace(/[\u4e00-\u9fff]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 0).length;
    return chineseChars + englishWords;
  }, [content]);

  // Track cursor position
  const handleCursorChange = useCallback(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const text = textarea.value.substring(0, textarea.selectionStart);
    const lines = text.split('\n');
    setCursorLine(lines.length);
    setCursorCol(lines[lines.length - 1].length + 1);
  }, []);

  // Insert markdown syntax at cursor position
  const insertMarkdown = useCallback((prefix, suffix = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    const newText = content.substring(0, start) + prefix + selectedText + suffix + content.substring(end);
    onContentChange(selectedNoteId, newText);
    // Restore cursor position after React re-renders
    requestAnimationFrame(() => {
      textarea.selectionStart = start + prefix.length;
      textarea.selectionEnd = start + prefix.length + selectedText.length;
      textarea.focus();
    });
  }, [content, onContentChange, selectedNoteId]);

  // Close a tab
  const closeTab = useCallback((tabId, e) => {
    e.stopPropagation();
    setOpenTabs((prev) => prev.filter((t) => t.id !== tabId));
  }, []);

  // Manual save (also triggers the debounced API save via onContentChange)
  const handleManualSave = useCallback(() => {
    onContentChange(selectedNoteId, content);
  }, [onContentChange, selectedNoteId, content]);

  // Toolbar actions
  const toolbarActions = [
    { icon: <Heading size={14} />, title: '标题', action: () => insertMarkdown('## ', '') },
    { icon: <Bold size={14} />, title: '粗体', action: () => insertMarkdown('**', '**') },
    { icon: <Italic size={14} />, title: '斜体', action: () => insertMarkdown('*', '*') },
    { icon: <Code size={14} />, title: '代码', action: () => insertMarkdown('`', '`') },
    { icon: <Link size={14} />, title: '链接', action: () => insertMarkdown('[', '](url)') },
    { icon: <Image size={14} />, title: '图片', action: () => insertMarkdown('![alt](', ')') },
    { icon: <List size={14} />, title: '无序列表', action: () => insertMarkdown('- ', '') },
    { icon: <ListOrdered size={14} />, title: '有序列表', action: () => insertMarkdown('1. ', '') },
    { icon: <MoreHorizontal size={14} />, title: '更多', action: () => {} },
    { icon: <Maximize2 size={14} />, title: '全屏', action: () => {} },
  ];

  // Split content into lines for line numbers
  const lines = content ? content.split('\n') : [''];

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-800">
      {/* Tab bar */}
      <div className="flex items-center bg-gray-50 dark:bg-gray-850 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
        {openTabs.map((tab) => (
          <div
            key={tab.id}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border-r border-gray-200 dark:border-gray-700 cursor-pointer whitespace-nowrap ${
              tab.id === selectedNoteId
                ? 'bg-white dark:bg-gray-800 text-blue-600 dark:text-blue-400 font-medium'
                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            <span className="truncate max-w-[120px]">{tab.name}</span>
            <button
              onClick={(e) => closeTab(tab.id, e)}
              className="p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600"
            >
              <X size={10} />
            </button>
          </div>
        ))}
        <button className="p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700">
          <Plus size={14} />
        </button>
      </div>

      {/* Formatting toolbar */}
      <div className="flex items-center gap-0.5 px-2 py-1 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-850">
        {toolbarActions.map((item, i) => (
          <button
            key={i}
            onClick={item.action}
            title={item.title}
            className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-400 transition-colors"
          >
            {item.icon}
          </button>
        ))}
      </div>

      {/* Editor area with line numbers */}
      <div className="flex-1 overflow-hidden relative">
        <div className="flex h-full">
          {/* Line numbers gutter */}
          <div className="py-2 px-2 text-right select-none bg-gray-50 dark:bg-gray-850 border-r border-gray-100 dark:border-gray-700 overflow-hidden">
            {lines.map((_, i) => (
              <div key={i} className="text-xs leading-5 text-gray-400 dark:text-gray-600 font-mono">
                {i + 1}
              </div>
            ))}
          </div>

          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => {
              onContentChange(selectedNoteId, e.target.value);
              handleCursorChange();
            }}
            onClick={handleCursorChange}
            onKeyUp={handleCursorChange}
            className="flex-1 p-2 text-sm font-mono leading-5 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 resize-none focus:outline-none overflow-auto"
            spellCheck={false}
          />
        </div>

        {/* Save button */}
        <button
          onClick={handleManualSave}
          className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 bg-blue-500 text-white text-sm rounded-md hover:bg-blue-600 transition-colors shadow-md"
        >
          <Save size={14} />
          保存
        </button>
      </div>

      {/* Editor status bar */}
      <div className="flex items-center justify-between px-3 py-1 text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-850">
        <span>行 {cursorLine}, 列 {cursorCol}</span>
        <span>{wordCount} 字</span>
      </div>
    </div>
  );
}
