🍅 项目需求文档 (PRD): Win11 极简番茄钟 (苹果风格)

1\. 项目定位

一款适配 Win11 系统、参考苹果设计审美（简洁、高质感、磨砂玻璃效果）的桌面番茄钟应用。



2\. 技术选型建议

框架: Electron (用于实现多窗口置顶、系统级交互)



前端: React 或 Vue 3 + Tailwind CSS (用于快速实现苹果审美 UI)



状态管理: Zustand 或 Pinia (处理双窗口数据同步)



3\. 核心功能模块

3.1 双模式显示 (Display Modes)

主窗口 (Main Window):



应用中心，用于设置参数、管理待办事项。



小窗口 (Mini Widget):



置顶显示: 永远处于图层最上方 (alwaysOnTop)。



吸附隐藏: 位于屏幕右上角。支持“QQ式自动隐藏”：鼠标移开隐藏为细条/消失，鼠标移入弹出。



模式切换: 支持“隐藏模式”与“常驻模式”切换。



交互: 双击小窗口可快速呼出/唤醒主窗口。



3.2 待办任务管理 (Task Management)

任务列表: 支持添加待办事项（Task Name）。



交互逻辑:



支持手动拖拽排序。



勾选完成任务后，番茄钟自动指向列表中的下一个任务。



番茄统计: 每个任务完成后，在其右侧显示一个红色番茄图标。若该番茄钟被打断，图标内需显示打断次数数字。



3.3 番茄钟逻辑 (Pomodoro Engine)

默认配置: 25min 工作 / 5min 休息。



自定义: 用户可修改工作/休息时长，设置循环次数 N 后触发“长休息”。



手动确认: 工作或休息结束时，右上角弹出提醒，必须手动点击确认后才扭转至下一状态。



累计统计: 界面顶部显示“总番茄数”，即历史上所有任务完成的番茄总和。



3.4 异常处理 (Interruption \& Note)

打断功能: 小窗口提供“打断”按钮。点击后计时暂停，记录一次 interruption\_count。处理完紧急事后恢复计时。



备忘录: 计时期间提供一个快速输入框，用于记录突发的灵感或杂事。



4\. 视觉与交互设计 (UI/UX)

风格: Apple Design Style (SF Pro 字体、圆角矩形、半透明毛玻璃/Vibrancy 效果)。



参考: 依据目录下的 原型图.jpg 进行布局，但需根据 Win11 屏幕比例优化。



配色: 简洁白/深空灰背景，重点突出番茄红。



5\. 开发路线图 (Roadmap)

### Phase 1: 搭建 Electron 双窗口通讯架构 -- ✅ 已完成

### Phase 2: 实现基础倒计时与状态扭转逻辑 -- ✅ 已完成

### Phase 3: 编写待办列表管理（CRUD + 排序）-- ✅ 已完成

### Phase 4: 细化小窗口吸附隐藏效果及 UI 美化 -- 待优化

### 打包发布 -- ✅ 已完成 (portable exe)

---

6\. 技术栈 (已确定)

- **框架**: Electron 35 + React 19 + TypeScript 5
- **构建**: Vite 6 + vite-plugin-electron
- **样式**: Tailwind CSS 4 (PostCSS)
- **状态管理**: Zustand 5 (跨窗口 IPC 广播同步)
- **拖拽排序**: @dnd-kit
- **持久化**: electron-store@8 (CJS 兼容版本，v10 纯 ESM 与 Electron 主进程不兼容)
- **日期**: dayjs

7\. 项目结构

```
electron/                      # Electron 主进程 (CJS 输出)
├── main.ts                    # 入口：创建双窗口、加载页面
├── preload.ts                 # 安全桥接 API → window.electronAPI
├── store.ts                   # electron-store 本地持久化
├── ipc/
│   ├── channels.ts            # IPC 频道名称常量
│   └── handlers.ts            # IPC 处理器 (窗口控制/状态同步/通知)
└── windows/
    ├── mainWindow.ts           # 主窗口 (无边框、透明、毛玻璃)
    └── miniWindow.ts           # 小窗口 (置顶、QQ 式吸附隐藏动画)

src/                           # 渲染进程 (React)
├── main.tsx                   # 主窗口 React 入口
├── mini.tsx                   # 小窗口 React 入口
├── types/                     # TypeScript 接口
│   ├── task.ts                # Task 接口
│   ├── timer.ts               # TimerState, TimerConfig, TimerPhase
│   ├── memo.ts                # Memo 接口
│   └── ipc.ts                 # window.electronAPI 类型声明
├── stores/                    # Zustand 状态管理
│   ├── timerStore.ts          # 番茄钟引擎 (idle→work→break→long-break 状态机)
│   ├── taskStore.ts           # 任务 CRUD + 番茄计数 + 打断记录
│   ├── memoStore.ts           # 活动备忘
│   └── settingsStore.ts       # 用户配置
├── hooks/
│   ├── useTimer.ts            # setInterval 倒计时生命周期管理
│   └── useIPC.ts              # IPC 状态同步 + 数据初始加载
├── components/
│   ├── ui/                    # Button, Input, Card, GlassPanel
│   ├── TitleBar.tsx           # 苹果风格交通灯标题栏
│   └── TomatoIcon.tsx         # 番茄图标 (带打断次数角标)
├── pages/
│   ├── main-window/           # 主窗口页面
│   │   ├── MainLayout.tsx     # 两栏布局
│   │   ├── StatsBar.tsx       # 顶部：日期 + 累计番茄 + 计时器控制
│   │   ├── PomodoroPanel.tsx  # 左栏容器
│   │   ├── TaskList.tsx       # 待办列表 (dnd-kit 拖拽排序)
│   │   ├── UrgentTasks.tsx    # 计划外紧急区域
│   │   ├── MemoPanel.tsx      # 右栏：活动备忘
│   │   └── SettingsModal.tsx  # 设置弹窗
│   └── mini-window/           # 小窗口页面
│       ├── MiniLayout.tsx     # 鼠标事件 + 双击呼出主窗口
│       ├── MiniTimer.tsx      # 迷你计时器显示
│       └── MiniControls.tsx   # 打断/暂停/继续按钮
├── utils/
│   ├── formatTime.ts          # MM:SS 格式化
│   └── date.ts                # dayjs 日期工具
└── styles/
    └── index.css              # Tailwind 入口 + 毛玻璃 + 苹果风格滚动条

index.html                     # 主窗口 HTML 入口
mini.html                      # 小窗口 HTML 入口
```

8\. 命令

- `npm run dev` -- 启动开发模式 (Vite + Electron HMR)
- `npm run build` -- 构建生产版本
- `npm run lint` -- ESLint 检查

9\. 已知注意事项

- **不要**在 package.json 加 `"type": "module"`，Electron 主进程需要 CJS 格式
- electron-store 使用 **v8** 而非 v10，因为 v10 是纯 ESM 与 Electron CJS 主进程不兼容
- Windows 开发模式下 `cache_util_win.cc` 缓存权限警告是 Chromium 层面的日志，不影响功能
- postcss 配置使用 `.mjs` 扩展名 (`postcss.config.mjs`)
- 双窗口状态同步通过 IPC 广播 + Zustand 实现：渲染进程 → `sendStateUpdate` → 主进程 → 广播到所有窗口 → `onStateSync` 回调更新 Store

10\. 已修复的 Bug 记录

- **主窗口闪退/白屏**: `transparent: true` 在 Win11 + `resizable: true` 下窗口不可见，改为 `transparent: false` + `backgroundColor: '#f5f5f7'`；CSS 全局 `background: transparent` 导致内容不可见，改为 `#f5f5f7`
- **React 无限渲染循环**: Zustand selector 中使用 `filter()` 每次返回新数组引用导致无限循环。修复：所有派生数据用 `useMemo` 缓存，store 使用单字段 selector `useStore((s) => s.xxx)` 而非解构
- **计时器每秒减2**: 主窗口和小窗口各自运行 `useTimer` hook 的 `setInterval`，导致 tick 被执行两次。修复：**只有主窗口运行 `useTimer`**，小窗口通过 IPC 同步被动接收状态
- **计划外紧急顶掉今日待办**: 紧急区域无高度限制。修复：今日待办 `min-h-[200px]`，紧急区域 `max-h-[35%]` + `overflow-y-auto`
- **累计番茄数为负数**: `todayPomodoros` 只计算了非紧急任务，但 `totalPomodoros` 包含所有任务。修复：`todayPomodoros` 改为计算所有任务
- **番茄计数时机**: 一个完整番茄 = 工作 + 休息都完成。`incrementPomodoro` 从工作结束确认时移到休息结束确认时
- **confirmTransition 重复触发**: 双窗口各显示确认按钮可能被点两次。修复：加 `status !== 'waiting-confirm'` 守卫
- **主窗口关闭即销毁**: 关闭主窗口后无法从小窗口唤回。修复：关闭时隐藏而非销毁 (`e.preventDefault() + hide()`)，通过 `before-quit` 区分关闭与退出

11\. 数据存储位置

- electron-store 数据文件: `%APPDATA%\pomodoro-timer\config.json`
- 清空数据: 删除该文件后重启应用即恢复默认值
- 打包产物: `release/番茄钟.exe` (portable 免安装，约 76MB)

