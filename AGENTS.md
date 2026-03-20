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



吸附隐藏: 位于屏幕右上角。支持"QQ式自动隐藏"：鼠标移开隐藏为细条/消失，鼠标移入弹出。



模式切换: 支持"隐藏模式"与"常驻模式"切换。



交互: 双击小窗口可快速呼出/唤醒主窗口。



3.2 待办任务管理 (Task Management)

任务列表: 支持添加待办事项（Task Name）。



交互逻辑:



支持手动拖拽排序。



勾选完成任务后，番茄钟自动指向列表中的下一个任务。



番茄统计: 每个任务完成后，在其右侧显示一个红色番茄图标。若该番茄钟被打断，图标内需显示打断次数数字。



3.3 番茄钟逻辑 (Pomodoro Engine)

默认配置: 25min 工作 / 5min 休息。



自定义: 用户可修改工作/休息时长，设置循环次数 N 后触发"长休息"。



手动确认: 工作或休息结束时，右上角弹出提醒，必须手动点击确认后才扭转至下一状态。



累计统计: 界面顶部显示"总番茄数"，即历史上所有任务完成的番茄总和。



3.4 异常处理 (Interruption \& Note)

打断功能: 小窗口提供"打断"按钮。点击后计时暂停，记录一次 interruption\_count。处理完紧急事后恢复计时。



备忘录: 计时期间提供一个快速输入框，用于记录突发的灵感或杂事。



4\. 视觉与交互设计 (UI/UX)

风格: Apple Design Style (SF Pro 字体、圆角矩形、半透明毛玻璃/Vibrancy 效果)。



参考: 依据目录下的 原型图.jpg 进行布局，但需根据 Win11 屏幕比例优化。



配色: 简洁白/深空灰背景，重点突出番茄红。



5\. 开发路线图 (Roadmap)

### Phase 1: 搭建 Electron 双窗口通讯架构 -- ✅ 已完成

### Phase 2: 实现基础倒计时与状态扭转逻辑 -- ✅ 已完成

### Phase 3: 编写待办列表管理（CRUD + 排序）-- ✅ 已完成

### Phase 4: 细化小窗口吸附隐藏效果及 UI 美化 -- ✅ 已完成

### Phase 5: 计时器引擎迁移至主进程 -- ✅ 已完成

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
├── timerEngine.ts             # 🆕 主进程计时器引擎 (Node.js setInterval，不受 Chromium 后台节流)
├── ipc/
│   ├── channels.ts            # IPC 频道名称常量
│   └── handlers.ts            # IPC 处理器 (窗口控制/计时器命令/状态同步/通知)
└── windows/
    ├── mainWindow.ts           # 主窗口 (无边框、透明、毛玻璃)
    └── miniWindow.ts           # 小窗口 (置顶、可拖拽、QQ 式吸附隐藏)

src/                           # 渲染进程 (React)
├── main.tsx                   # 主窗口 React 入口
├── mini.tsx                   # 小窗口 React 入口
├── types/                     # TypeScript 接口
│   ├── task.ts                # Task 接口
│   ├── timer.ts               # TimerState, TimerConfig, TimerPhase
│   ├── memo.ts                # Memo 接口
│   └── ipc.ts                 # window.electronAPI 类型声明
├── stores/                    # Zustand 状态管理
│   ├── timerStore.ts          # 番茄钟状态 (发 IPC 命令给主进程，接收广播)
│   ├── taskStore.ts           # 任务 CRUD + 番茄计数 + 打断记录
│   ├── memoStore.ts           # 活动备忘
│   └── settingsStore.ts       # 用户配置
├── hooks/
│   ├── useTimer.ts            # [已废弃] 计时已迁移至主进程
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
│       ├── MiniLayout.tsx     # 拖拽 + 双击呼出主窗口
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
- **计时器架构（v2）**: 计时引擎已迁移至主进程 `electron/timerEngine.ts`，使用 Node.js `setInterval`（不受 Chromium 后台页面节流），渲染进程只发命令和接收状态广播

10\. 已修复的 Bug 记录

- **主窗口闪退/白屏**: `transparent: true` 在 Win11 + `resizable: true` 下窗口不可见，改为 `transparent: false` + `backgroundColor: '#f5f5f7'`；CSS 全局 `background: transparent` 导致内容不可见，改为 `#f5f5f7`
- **React 无限渲染循环**: Zustand selector 中使用 `filter()` 每次返回新数组引用导致无限循环。修复：所有派生数据用 `useMemo` 缓存，store 使用单字段 selector `useStore((s) => s.xxx)` 而非解构
- **计时器每秒减2**: 主窗口和小窗口各自运行 `useTimer` hook 的 `setInterval`，导致 tick 被执行两次。修复：**只有主窗口运行 `useTimer`**，小窗口通过 IPC 同步被动接收状态
- **计划外紧急顶掉今日待办**: 紧急区域无高度限制。修复：今日待办 `min-h-[200px]`，紧急区域 `max-h-[35%]` + `overflow-y-auto`
- **累计番茄数为负数**: `todayPomodoros` 只计算了非紧急任务，但 `totalPomodoros` 包含所有任务。修复：`todayPomodoros` 改为计算所有任务
- **番茄计数时机**: 一个完整番茄 = 工作 + 休息都完成。`incrementPomodoro` 从工作结束确认时移到休息结束确认时
- **confirmTransition 重复触发**: 双窗口各显示确认按钮可能被点两次。修复：加 `status !== 'waiting-confirm'` 守卫
- **主窗口关闭即销毁**: 关闭主窗口后无法从小窗口唤回。修复：关闭时隐藏而非销毁 (`e.preventDefault() + hide()`)，通过 `before-quit` 区分关闭与退出
- **计时器约1分钟后自动停止（v1）**: IPC 状态同步回环——主进程将 timer 状态广播回发送者自身，`loadFromSync` 覆盖当前状态导致 `useEffect` 反复销毁/重建 `setInterval`，最终 interval 丢失。修复：`handlers.ts` 中 `SYNC_STATE_UPDATE` 处理器通过 `event.sender.id` 过滤，不回传给发送者
- **主窗口隐藏后计时变慢/停止（v2）**: Chromium 对隐藏页面的 `setInterval` 节流（后台 Tab 节能策略）。**根本修复**：将整个计时引擎从渲染进程迁移到主进程 `electron/timerEngine.ts`，Node.js `setInterval` 不受节流影响，渲染进程只发命令（start/pause/...）和接收广播
- **双击小窗口导致窗口变大**: `frame: false` 窗口上 `-webkit-app-region: drag` 区域双击会触发 Electron 内置的最大化行为。修复：窗口设 `maximizable: false`；拖拽区域限制在顶部标题栏；双击改用 `mousedown` + 300ms 间隔手动检测，不使用 `onDoubleClick`（`MiniLayout.tsx`）
- **小窗口内容渲染偏移**: 高频 `setPosition()` 做逐帧动画导致 `frame: false` 窗口渲染区域累积漂移。修复：去掉所有 `setInterval` 逐帧动画，改为 `setBounds()` 一次性瞬移，同时重设宽高强制渲染区域重置（`miniWindow.ts:moveTo()`）
- **小窗口隐藏后 hover 弹出闪烁**: 渲染进程的 `onMouseLeave` 绕过冷却期直接调用 `snapHide()`，与主进程轮询冲突形成 show/hide 死循环。修复：`triggerMiniShow()` / `triggerMiniHide()` 改为空函数，隐藏/弹出完全由主进程鼠标位置轮询控制；弹出后 500ms 冷却期内不检测离开；鼠标在窗口右侧到屏幕边缘的区域均视为"在窗口内"（`miniWindow.ts`）

11\. 数据存储位置

- electron-store 数据文件: `%APPDATA%\pomodoro-timer\config.json`
- 清空数据: 删除该文件后重启应用即恢复默认值
- 打包产物: `release/番茄钟.exe` (portable 免安装，约 76MB)
