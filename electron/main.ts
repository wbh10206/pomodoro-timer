import { app, BrowserWindow } from 'electron'
import path from 'path'
import { createMainWindow, setAppQuitting } from './windows/mainWindow'
import { createMiniWindow } from './windows/miniWindow'
import { registerIPCHandlers } from './ipc/handlers'

// Electron 入口文件
const isDev = !app.isPackaged

function loadWindow(win: BrowserWindow, route: string) {
  if (isDev) {
    const devServerUrl = process.env.VITE_DEV_SERVER_URL
    if (devServerUrl) {
      win.loadURL(`${devServerUrl}${route}`)
    }
  } else {
    win.loadFile(path.join(__dirname, `../dist/${route}`))
  }
}

// 导出供 IPC handler 使用
export { loadWindow }

app.whenReady().then(() => {
  // 注册 IPC 处理器
  registerIPCHandlers()

  // 创建双窗口
  const mainWin = createMainWindow()
  const miniWin = createMiniWindow()

  loadWindow(mainWin, 'index.html')
  loadWindow(miniWin, 'mini.html')

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      const newMainWin = createMainWindow()
      loadWindow(newMainWin, 'index.html')
    }
  })
})

// 标记应用正在退出，让主窗口 close 事件不再 preventDefault
app.on('before-quit', () => {
  setAppQuitting(true)
})

app.on('window-all-closed', () => {
  app.quit()
})
