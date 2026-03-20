import { app, ipcMain, Notification } from 'electron'
import { IPC_CHANNELS } from './channels'
import { showMainWindow, getMainWindow, setAppQuitting } from '../windows/mainWindow'
import { getMiniWindow, setMiniWindowMode, triggerMiniHide, triggerMiniShow } from '../windows/miniWindow'
import store from '../store'

/**
 * 注册所有 IPC 事件处理器
 */
export function registerIPCHandlers() {
  // ===== 窗口控制 =====

  // 小窗口唤出主窗口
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

  // ===== 双窗口状态同步 =====
  ipcMain.on(IPC_CHANNELS.SYNC_STATE_UPDATE, (_event, state: unknown) => {
    const mainWin = getMainWindow()
    const miniWin = getMiniWindow()
    if (mainWin && !mainWin.isDestroyed()) {
      mainWin.webContents.send(IPC_CHANNELS.SYNC_STATE, state)
    }
    if (miniWin && !miniWin.isDestroyed()) {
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
