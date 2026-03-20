/**
 * IPC 频道名称常量
 * 主进程与渲染进程通讯的统一频道定义
 */
export const IPC_CHANNELS = {
  // 窗口控制
  WINDOW_OPEN_MAIN: 'window:open-main',
  WINDOW_OPEN_MINI: 'window:open-mini',
  WINDOW_CLOSE: 'window:close',
  WINDOW_MINIMIZE: 'window:minimize',
  WINDOW_TOGGLE_MINI_MODE: 'window:toggle-mini-mode',

  // 双窗口状态同步
  SYNC_STATE: 'sync:state',
  SYNC_STATE_UPDATE: 'sync:state-update',

  // 番茄钟控制（渲染进程 → 主进程命令）
  TIMER_START: 'timer:start',
  TIMER_PAUSE: 'timer:pause',
  TIMER_RESUME: 'timer:resume',
  TIMER_RESET: 'timer:reset',
  TIMER_INTERRUPT: 'timer:interrupt',
  TIMER_CONFIRM_TRANSITION: 'timer:confirm-transition',
  TIMER_GET_STATE: 'timer:get-state',

  // 数据持久化
  STORE_GET: 'store:get',
  STORE_SET: 'store:set',

  // 应用退出
  APP_QUIT: 'app:quit',

  // 通知
  NOTIFICATION_SHOW: 'notification:show',
} as const

export type IPCChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS]
