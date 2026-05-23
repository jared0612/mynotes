/**
 * Initial mock data for MyNotes application.
 * Contains folder structure, notes, and sample markdown content.
 */

export const initialFolders = [
  {
    id: 'folder-1',
    name: '学习笔记',
    expanded: true,
    notes: [
      { id: 'note-1-1', name: '01. 计算机基础.md', content: '' },
      { id: 'note-1-2', name: '02. 操作系统.md', content: '' },
      { id: 'note-1-3', name: '03. 数据结构.md', content: '' },
    ],
  },
  {
    id: 'folder-2',
    name: '项目笔记',
    expanded: true,
    notes: [
      { id: 'note-2-1', name: '需求分析.md', content: '' },
      { id: 'note-2-2', name: '技术选型.md', content: '' },
      { id: 'note-2-3', name: '项目计划.md', content: '' },
    ],
  },
  {
    id: 'folder-3',
    name: '生活记录',
    expanded: true,
    notes: [
      { id: 'note-3-1', name: '旅行计划.md', content: '' },
      { id: 'note-3-2', name: '读书笔记.md', content: '' },
      { id: 'note-3-3', name: '健身记录.md', content: '' },
    ],
  },
  {
    id: 'folder-4',
    name: '工作文档',
    expanded: true,
    notes: [
      { id: 'note-4-1', name: '会议记录.md', content: '' },
      { id: 'note-4-2', name: '周报模板.md', content: '' },
    ],
  },
];

export const defaultMarkdownContent = `# 操作系统学习笔记

## 一、操作系统概述

操作系统（Operating System, OS）是管理计算机硬件与软件资源的系统软件，
同时也是计算机系统的内核与基石。

### 1.1 操作系统的定义

> 操作系统是控制和管理整个计算机系统的硬件和软件资源，
> 合理地组织、调度计算机的工作与资源的分配，
> 进而为用户和其他软件提供方便接口与环境的程序集合。

### 1.2 操作系统的特征

- **并发性**：指计算机系统中同时存在多个运行中的程序
- **共享性**：系统中的资源可供多个并发进程共同使用
- **虚拟性**：把物理上的一个实体变为逻辑上的多个对应物
- **异步性**：进程以不可预知的速度向前推进

## 二、进程管理

### 2.1 进程的概念

进程是**资源分配的基本单位**，也是**调度的基本单位**。

\`\`\`c
struct process {
    int pid;
    enum state state;
    int priority;
    struct context *ctx;
};
\`\`\`

### 2.2 进程状态转换

1. 就绪态 → 运行态（调度）
2. 运行态 → 就绪态（时间片到）
3. 运行态 → 阻塞态（等待资源）
4. 阻塞态 → 就绪态（资源可用）

### 2.3 进程间通信

常见方式包括：
- 管道（Pipe）
- 消息队列（Message Queue）
- 共享内存（Shared Memory）
- 信号量（Semaphore）
- 套接字（Socket）

## 三、内存管理

### 3.1 内存分配策略

| 策略 | 说明 | 优缺点 |
|------|------|--------|
| 首次适应 | 从低地址开始查找 | 速度快，外部碎片多 |
| 最佳适应 | 找最小的足够块 | 碎片小，速度慢 |
| 最坏适应 | 找最大的空闲块 | 减少小碎片 |

### 3.2 虚拟内存

虚拟内存技术使得进程可以使用比物理内存更大的地址空间。

核心概念：[页面置换算法](https://example.com/page-replacement)

> 局部性原理：程序在执行时呈现出空间局部性和时间局部性

## 四、文件系统

### 4.1 文件的组织方式

1. 顺序文件
2. 链接文件
3. 索引文件

### 4.2 目录结构

- 单级目录
- 两级目录
- 树形目录
- 无环图目录

---

*最后更新时间：2024-05-20 14:30*`;
