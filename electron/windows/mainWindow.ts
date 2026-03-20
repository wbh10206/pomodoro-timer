import { BrowserWindow, screen } from 'electron'
import path from 'path'

let mainWindow: BrowserWindow | null = null

export function createMainWindow(): BrowserWindow {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.show()
    mainWindow.focus()
    return mainWindow
  }

  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize

  // 主窗口尺寸 - 适配 Win11 比例
  const winWidth = Math.min(900, Math.round(screenWidth * 0.5))
  const winHeight = Math.min(680, Math.round(screenHeight * 0.75))

  mainWindow = new BrowserWindow({
    width: winWidth,
    height: winHeight,
    minWidth: 780,
    minHeight: 560,
    center: true,
    frame: false,
    // Win11: 不使用 transparent，改用系统级背景色
    // transparent 在 Windows 上与 resizable 组合有 bug
    transparent: false,
    resizable: true,
    show: false,
    backgroundColor: '#f5f5f7',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show()
  })

  // 关闭时隐藏而非销毁，方便小窗口再次唤出
  mainWindow.on('close', (e) => {
    // 如果不是整个应用退出，则隐藏
    if (!isAppQuitting) {
      e.preventDefault()
      mainWindow?.hide()
    }
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })

  return mainWindow
}

let isAppQuitting = false

export function setAppQuitting(quitting: boolean) {
  isAppQuitting = quitting
}

export function getMainWindow(): BrowserWindow | null {
  return mainWindow
}

export function showMainWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.show()
    mainWindow.focus()
  }
}
