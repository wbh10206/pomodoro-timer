import { app, ipcMain, Notification } from 'electron'
import { IPC_CHANNELS } from './channels'
import { showMainWindow, getMainWindow, setAppQuitting } from '../windows/mainWindow'
import { getMiniWindow, setMiniWindowMode, triggerMiniHide, triggerMiniShow } from '../windows/miniWindow'
import {
  timerStart, timerPause, timerResume, timerReset,
  timerInterrupt, timerConfirmTransition, getTimerState,
} from '../timerEngine'
import store from '../store'

/**
 * 注册所有 IPC 事件处理器
 */
export function registerIPCHandlers() {
  // ===== 窗口控制 =====

  ipcMain.on(IPC_CHANNELS.WINDOW_OPEN_MAIN, () => {
    showMainWindow()
  })

  ipcMain.on(IPC_CHANNELS.WINDOW_CLOSE, (event) => {
    const win = getWindowFromEvent(event)
    win?.close()
  })

  ipcMain.on(IPC_CHANNELS.WINDOW_MINIMIZE, (event) => {
    const win = getWindowFromEvent(event)
    win?.minimize()
  })

  ipcMain.on(IPC_CHANNELS.WINDOW_TOGGLE_MINI_MODE, (_event, mode: 'hidden' | 'always-visible') => {
    setMiniWindowMode(mode)
    store.set('miniWindowMode', mode)
  })

  // 小窗口鼠标移入/移出
  ipcMain.on('mini:mouse-enter', () => {
    triggerMiniShow()
  })

  ipcMain.on('mini:mouse-leave', () => {
    triggerMiniHide()
  })

  // ===== 番茄钟控制（主进程引擎）=====

  ipcMain.on(IPC_CHANNELS.TIMER_START, (_event, taskId?: string) => {
    timerStart(taskId)
  })

  ipcMain.on(IPC_CHANNELS.TIMER_PAUSE, () => {
    timerPause()
  })

  ipcMain.on(IPC_CHANNELS.TIMER_RESUME, () => {
    timerResume()
  })

  ipcMain.on(IPC_CHANNELS.TIMER_RESET, () => {
    timerReset()
  })

  ipcMain.on(IPC_CHANNELS.TIMER_INTERRUPT, () => {
    timerInterrupt()
  })

  ipcMain.on(IPC_CHANNELS.TIMER_CONFIRM_TRANSITION, () => {
    timerConfirmTransition()
  })

  // 渲染进程请求当前计时器状态（初始加载时）
  ipcMain.handle(IPC_CHANNELS.TIMER_GET_STATE, () => {
    return getTimerState()
  })

  // ===== 双窗口状态同步（非 timer 的数据：tasks, memos, settings）=====
  ipcMain.on(IPC_CHANNELS.SYNC_STATE_UPDATE, (event, state: unknown) => {
    const mainWin = getMainWindow()
    const miniWin = getMiniWindow()
    const senderId = event.sender.id
    if (mainWin && !mainWin.isDestroyed() && mainWin.webContents.id !== senderId) {
      mainWin.webContents.send(IPC_CHANNELS.SYNC_STATE, state)
    }
    if (miniWin && !miniWin.isDestroyed() && miniWin.webContents.id !== senderId) {
      miniWin.webContents.send(IPC_CHANNELS.SYNC_STATE, state)
    }
  })

  // ===== 数据持久化 =====
  ipcMain.handle(IPC_CHANNELS.STORE_GET, (_event, key: string) => {
    return store.get(key)
  })

  ipcMain.handle(IPC_CHANNELS.STORE_SET, (_event, key: string, value: unknown) => {
    store.set(key, value)
  })

  // ===== 退出应用 =====
  ipcMain.on(IPC_CHANNELS.APP_QUIT, () => {
    setAppQuitting(true)
    app.quit()
  })

  // ===== 通知 =====
  ipcMain.on(IPC_CHANNELS.NOTIFICATION_SHOW, (_event, options: { title: string; body: string }) => {
    new Notification({
      title: options.title,
      body: options.body,
    }).show()
  })
}

function getWindowFromEvent(event: Electron.IpcMainEvent) {
  const webContents = event.sender
  const mainWin = getMainWindow()
  const miniWin = getMiniWindow()

  if (mainWin && mainWin.webContents.id === webContents.id) return mainWin
  if (miniWin && miniWin.webContents.id === webContents.id) return miniWin
  return null
}
