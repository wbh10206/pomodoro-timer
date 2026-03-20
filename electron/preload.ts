import { contextBridge, ipcRenderer } from 'electron'
import { IPC_CHANNELS } from './ipc/channels'

/**
 * 暴露安全的 API 给渲染进程
 * 渲染进程通过 window.electronAPI 调用
 */
const electronAPI = {
  // 窗口控制
  openMainWindow: () => ipcRenderer.send(IPC_CHANNELS.WINDOW_OPEN_MAIN),
  closeWindow: () => ipcRenderer.send(IPC_CHANNELS.WINDOW_CLOSE),
  minimizeWindow: () => ipcRenderer.send(IPC_CHANNELS.WINDOW_MINIMIZE),
  toggleMiniMode: (mode: 'hidden' | 'always-visible') =>
    ipcRenderer.send(IPC_CHANNELS.WINDOW_TOGGLE_MINI_MODE, mode),

  // 小窗口鼠标事件
  miniMouseEnter: () => ipcRenderer.send('mini:mouse-enter'),
  miniMouseLeave: () => ipcRenderer.send('mini:mouse-leave'),

  // 状态同步
  sendStateUpdate: (state: unknown) =>
    ipcRenderer.send(IPC_CHANNELS.SYNC_STATE_UPDATE, state),
  onStateSync: (callback: (state: unknown) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, state: unknown) => callback(state)
    ipcRenderer.on(IPC_CHANNELS.SYNC_STATE, handler)
    return () => ipcRenderer.removeListener(IPC_CHANNELS.SYNC_STATE, handler)
  },

  // 番茄钟状态变更通知
  onTimerStateChanged: (callback: (state: unknown) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, state: unknown) => callback(state)
    ipcRenderer.on(IPC_CHANNELS.TIMER_STATE_CHANGED, handler)
    return () => ipcRenderer.removeListener(IPC_CHANNELS.TIMER_STATE_CHANGED, handler)
  },

  // 数据持久化
  storeGet: (key: string) => ipcRenderer.invoke(IPC_CHANNELS.STORE_GET, key),
  storeSet: (key: string, value: unknown) => ipcRenderer.invoke(IPC_CHANNELS.STORE_SET, key, value),

  // 退出应用
  quitApp: () => ipcRenderer.send(IPC_CHANNELS.APP_QUIT),

  // 通知
  showNotification: (title: string, body: string) =>
    ipcRenderer.send(IPC_CHANNELS.NOTIFICATION_SHOW, { title, body }),
}

contextBridge.exposeInMainWorld('electronAPI', electronAPI)

export type ElectronAPI = typeof electronAPI
