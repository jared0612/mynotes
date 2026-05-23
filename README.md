# MyNotes

一款专为**边看视频边记笔记**设计的桌面笔记应用。支持视频播放、Markdown 编写、文件夹管理、深色模式、数据持久化存储。

[中文说明](#中文) | [English](#english)

---

## English

### Overview

MyNotes is a video-note-taking application built with **React + Vite** on the frontend and **Express + WebSocket** on the backend. It is designed for learners who want to take notes while watching video lectures or online courses.

### Key Features

- **📹 Video Player** — Local video (drag & drop / file picker) and online video URL playback; playlist support; playback speed control; volume & progress management
- **📝 Markdown Editor** — Syntax toolbar, line numbers, debounced auto-save (500ms), tab management, word count
- **📁 Folder Tree** — Create / rename / delete folders and notes; search notes by name; persistent expand state
- **🌙 Dark Mode** — One-click toggle, persisted preference
- **🔄 Real-time Sync** — File watcher (chokidar) + WebSocket broadcasts changes to all open tabs instantly
- **🗑️ Trash** — Deleted notes are moved to `.mynotes/trash/` instead of permanent deletion
- **📦 Persistent Storage** — All notes stored as `.md` files on disk (`~/.mynotes-workspace/` by default); server can serve as production backend

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite 5, Tailwind CSS 3, Lucide React |
| Backend | Express 4, WebSocket (ws), chokidar |
| Bundler | Vite |
| Language | JavaScript (ES Modules) |

### Getting Started

```bash
# Install dependencies
npm install

# Start dev server (runs Express + Vite concurrently)
npm run dev

# Production build
npm run build
npm start
```

The backend runs on **http://localhost:3001** by default. The Vite dev server proxies API requests to it.

---

## 中文

### 项目概述

MyNotes 是一款**边看视频边记笔记**的全栈 Web 应用，前端基于 React + Vite 构建，后端基于 Express + WebSocket 构建。适合在学习视频课程时同步做笔记、标注重点。

### 主要功能

- **📹 视频播放器** — 支持拖拽或选择本地视频文件、输入在线视频 URL 播放；支持播放列表、倍速控制、音量与进度条管理
- **📝 Markdown 编辑器** — 语法工具栏、行号显示、500ms 防抖自动保存、标签页管理、字数统计
- **📁 文件夹管理** — 新建 / 重命名 / 删除文件夹与笔记；按名称搜索笔记；展开状态本地持久化
- **🌙 深色模式** — 一键切换，偏好自动保存
- **🔄 实时同步** — 文件监听器（chokidar）+ WebSocket 实时推送，所有打开的标签页即时感知变化
- **🗑️ 回收站** — 删除的笔记移入 `.mynotes/trash/` 目录而非永久删除
- **📦 数据持久化** — 所有笔记以 `.md` 文件存储在本地（默认路径 `~/.mynotes-workspace/`），可自行配置

### 技术栈

| 层次 | 技术选型 |
|------|----------|
| 前端 | React 18, Vite 5, Tailwind CSS 3, Lucide React |
| 后端 | Express 4, WebSocket (ws), chokidar |
| 构建 | Vite |
| 语言 | JavaScript（ES 模块） |

### 快速开始

```bash
# 安装依赖
npm install

# 开发模式（同时启动 Express 后端和 Vite 前端）
npm run dev

# 生产构建
npm run build
npm start
```

后端默认运行在 **http://localhost:3001**，Vite 开发服务器会自动代理 API 请求。

### 目录结构

```
mynotes/
├── server/                  # Express 后端
│   ├── index.js             # 服务器入口（Express + WebSocket）
│   ├── watcher.js           # 文件监听器（chokidar）
│   ├── routes/
│   │   ├── folders.js       # 文件夹 API
│   │   ├── notes.js         # 笔记 API
│   │   └── workspace.js     # 工作区 API
│   └── services/
│       └── fileService.js   # 文件系统操作服务
└── src/                     # React 前端
    ├── App.jsx              # 根组件，状态管理
    ├── components/
    │   ├── Toolbar.jsx      # 顶部工具栏
    │   ├── Sidebar.jsx      # 左侧边栏
    │   ├── FolderTree.jsx   # 文件夹树组件
    │   ├── MarkdownEditor.jsx  # Markdown 编辑器
    │   ├── VideoPlayer.jsx  # 视频播放器
    │   └── StatusBar.jsx    # 底部状态栏
    ├── services/
    │   └── api.js           # 前端 API 封装
    ├── hooks/
    │   ├── useLocalStorage.js
    │   └── useWebSocket.js  # WebSocket hook
    └── data/
        └── initialData.js  # 初始示例数据
```

---

## 🔧 待完成功能 / TODO

以下功能在当前版本中**尚未实现**，为已知待办项：

### 高优先级

- [ ] **截图功能** — Toolbar 中的截图按钮（📷）目前为空操作，需要接入系统截图 API（如 `DesktopCapturer` 或 HTML5 `canvas`）
- [ ] **导入功能** — 导入按钮（Download 图标）为空操作，需要实现批量导入 Markdown 文件
- [ ] **导出功能** — 导出按钮（Upload 图标）为空操作，需要实现单文件/批量导出或 PDF 导出
- [ ] **设置面板** — 设置按钮（⚙️）目前为空操作，需实现工作区路径配置、快捷键设置等面板

### 中优先级

- [ ] **编辑器全屏** — Markdown 编辑器的全屏按钮（Maximize2）点击无响应，需实现全屏切换
- [ ] **更多格式工具** — 编辑器工具栏的"更多"按钮未实现，需添加代码块高亮、表格插入、水平线等
- [ ] **笔记回收站管理界面** — 删除的笔记虽然存入 `.mynotes/trash/`，但缺少 UI 界面来浏览或恢复
- [ ] **文件夹重命名** — 后端实现了 `renameFolder` API，但前端 Toolbar 中缺少对应按钮入口
- [ ] **文件夹删除** — 后端实现了 `deleteFolder` API，但前端缺少删除文件夹的入口

### 低优先级 / 改进项

- [ ] **Markdown 预览模式** — 当前编辑器为纯文本编辑，可增加实时预览模式（分栏或切换视图）
- [ ] **Markdown 语法高亮** — 当前使用普通 `<textarea>`，建议改为 CodeMirror / Monaco Editor 等支持语法高亮的编辑器
- [ ] **视频服务器端上传** — 当前视频使用 `Blob URL` 播放（纯前端），建议增加服务端视频上传与 API 流式播放支持
- [ ] **标签/分类系统** — 笔记目前仅支持文件夹分类，可增加标签功能实现跨文件夹聚合
- [ ] **搜索全文内容** — 当前仅按文件名搜索，可增加笔记正文内容的全文检索
- [ ] **多工作区支持** — 目前仅支持单一工作区路径，可改为多工作区切换

---

## License

MIT