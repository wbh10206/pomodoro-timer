"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const electron = require("electron");
const path = require("path");
const Store = require("electron-store");
let mainWindow = null;
function createMainWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.show();
    mainWindow.focus();
    return mainWindow;
  }
  const { width: screenWidth, height: screenHeight } = electron.screen.getPrimaryDisplay().workAreaSize;
  const winWidth = Math.min(900, Math.round(screenWidth * 0.5));
  const winHeight = Math.min(680, Math.round(screenHeight * 0.75));
  mainWindow = new electron.BrowserWindow({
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
    backgroundColor: "#f5f5f7",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  mainWindow.once("ready-to-show", () => {
    mainWindow == null ? void 0 : mainWindow.show();
  });
  mainWindow.on("close", (e) => {
    if (!isAppQuitting) {
      e.preventDefault();
      mainWindow == null ? void 0 : mainWindow.hide();
    }
  });
  mainWindow.on("closed", () => {
    mainWindow = null;
  });
  return mainWindow;
}
let isAppQuitting = false;
function setAppQuitting(quitting) {
  isAppQuitting = quitting;
}
function getMainWindow() {
  return mainWindow;
}
function showMainWindow() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.show();
    mainWindow.focus();
  }
}
let miniWindow = null;
const MINI_WIDTH = 280;
const MINI_HEIGHT = 130;
const SNAP_PEEK_WIDTH = 4;
const ANIMATION_INTERVAL = 16;
let isHiddenMode = false;
let isSnappedHidden = false;
let animationTimer = null;
function createMiniWindow() {
  if (miniWindow && !miniWindow.isDestroyed()) {
    miniWindow.show();
    return miniWindow;
  }
  const { width: screenWidth } = electron.screen.getPrimaryDisplay().workAreaSize;
  miniWindow = new electron.BrowserWindow({
    width: MINI_WIDTH,
    height: MINI_HEIGHT,
    x: screenWidth - MINI_WIDTH - 16,
    y: 16,
    frame: false,
    transparent: false,
    resizable: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    backgroundColor: "#f5f5f7",
    roundedCorners: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  miniWindow.once("ready-to-show", () => {
    miniWindow == null ? void 0 : miniWindow.show();
  });
  setupSnapBehavior();
  miniWindow.on("closed", () => {
    miniWindow = null;
    if (animationTimer) {
      clearInterval(animationTimer);
      animationTimer = null;
    }
  });
  return miniWindow;
}
function setupSnapBehavior() {
  if (!miniWindow) return;
  miniWindow.on("focus", () => {
    if (isHiddenMode && isSnappedHidden) {
      animateShow();
    }
  });
}
function animateShow() {
  if (!miniWindow || !isSnappedHidden) return;
  const { width: screenWidth } = electron.screen.getPrimaryDisplay().workAreaSize;
  const targetX = screenWidth - MINI_WIDTH - 16;
  isSnappedHidden = false;
  if (animationTimer) clearInterval(animationTimer);
  animationTimer = setInterval(() => {
    if (!miniWindow) {
      if (animationTimer) clearInterval(animationTimer);
      return;
    }
    const [currentX] = miniWindow.getPosition();
    if (currentX <= targetX) {
      miniWindow.setPosition(targetX, 16);
      if (animationTimer) clearInterval(animationTimer);
      return;
    }
    miniWindow.setPosition(currentX - 20, 16);
  }, ANIMATION_INTERVAL);
}
function animateHide() {
  if (!miniWindow || isSnappedHidden) return;
  const { width: screenWidth } = electron.screen.getPrimaryDisplay().workAreaSize;
  const targetX = screenWidth - SNAP_PEEK_WIDTH;
  isSnappedHidden = true;
  if (animationTimer) clearInterval(animationTimer);
  animationTimer = setInterval(() => {
    if (!miniWindow) {
      if (animationTimer) clearInterval(animationTimer);
      return;
    }
    const [currentX] = miniWindow.getPosition();
    if (currentX >= targetX) {
      miniWindow.setPosition(targetX, 16);
      if (animationTimer) clearInterval(animationTimer);
      return;
    }
    miniWindow.setPosition(currentX + 20, 16);
  }, ANIMATION_INTERVAL);
}
function setMiniWindowMode(mode) {
  isHiddenMode = mode === "hidden";
  if (!isHiddenMode && isSnappedHidden) {
    animateShow();
  }
}
function triggerMiniHide() {
  if (isHiddenMode && !isSnappedHidden) {
    animateHide();
  }
}
function triggerMiniShow() {
  if (isHiddenMode && isSnappedHidden) {
    animateShow();
  }
}
function getMiniWindow() {
  return miniWindow;
}
const IPC_CHANNELS = {
  // 窗口控制
  WINDOW_OPEN_MAIN: "window:open-main",
  WINDOW_CLOSE: "window:close",
  WINDOW_MINIMIZE: "window:minimize",
  WINDOW_TOGGLE_MINI_MODE: "window:toggle-mini-mode",
  // 双窗口状态同步
  SYNC_STATE: "sync:state",
  SYNC_STATE_UPDATE: "sync:state-update",
  // 数据持久化
  STORE_GET: "store:get",
  STORE_SET: "store:set",
  // 应用退出
  APP_QUIT: "app:quit",
  // 通知
  NOTIFICATION_SHOW: "notification:show"
};
const store = new Store({
  defaults: {
    settings: {
      workDuration: 25,
      breakDuration: 5,
      longBreakDuration: 15,
      longBreakInterval: 4
    },
    totalPomodoros: 0,
    tasks: [],
    memos: [],
    miniWindowMode: "always-visible"
  }
});
function registerIPCHandlers() {
  electron.ipcMain.on(IPC_CHANNELS.WINDOW_OPEN_MAIN, () => {
    showMainWindow();
  });
  electron.ipcMain.on(IPC_CHANNELS.WINDOW_CLOSE, (event) => {
    const win = getWindowFromEvent(event);
    win == null ? void 0 : win.close();
  });
  electron.ipcMain.on(IPC_CHANNELS.WINDOW_MINIMIZE, (event) => {
    const win = getWindowFromEvent(event);
    win == null ? void 0 : win.minimize();
  });
  electron.ipcMain.on(IPC_CHANNELS.WINDOW_TOGGLE_MINI_MODE, (_event, mode) => {
    setMiniWindowMode(mode);
    store.set("miniWindowMode", mode);
  });
  electron.ipcMain.on("mini:mouse-enter", () => {
    triggerMiniShow();
  });
  electron.ipcMain.on("mini:mouse-leave", () => {
    triggerMiniHide();
  });
  electron.ipcMain.on(IPC_CHANNELS.SYNC_STATE_UPDATE, (_event, state) => {
    const mainWin = getMainWindow();
    const miniWin = getMiniWindow();
    if (mainWin && !mainWin.isDestroyed()) {
      mainWin.webContents.send(IPC_CHANNELS.SYNC_STATE, state);
    }
    if (miniWin && !miniWin.isDestroyed()) {
      miniWin.webContents.send(IPC_CHANNELS.SYNC_STATE, state);
    }
  });
  electron.ipcMain.handle(IPC_CHANNELS.STORE_GET, (_event, key) => {
    return store.get(key);
  });
  electron.ipcMain.handle(IPC_CHANNELS.STORE_SET, (_event, key, value) => {
    store.set(key, value);
  });
  electron.ipcMain.on(IPC_CHANNELS.APP_QUIT, () => {
    setAppQuitting(true);
    electron.app.quit();
  });
  electron.ipcMain.on(IPC_CHANNELS.NOTIFICATION_SHOW, (_event, options) => {
    new electron.Notification({
      title: options.title,
      body: options.body
    }).show();
  });
}
function getWindowFromEvent(event) {
  const webContents = event.sender;
  const mainWin = getMainWindow();
  const miniWin = getMiniWindow();
  if (mainWin && mainWin.webContents.id === webContents.id) return mainWin;
  if (miniWin && miniWin.webContents.id === webContents.id) return miniWin;
  return null;
}
const isDev = !electron.app.isPackaged;
function loadWindow(win, route) {
  if (isDev) {
    const devServerUrl = process.env.VITE_DEV_SERVER_URL;
    if (devServerUrl) {
      win.loadURL(`${devServerUrl}${route}`);
    }
  } else {
    win.loadFile(path.join(__dirname, `../dist/${route}`));
  }
}
electron.app.whenReady().then(() => {
  registerIPCHandlers();
  const mainWin = createMainWindow();
  const miniWin = createMiniWindow();
  loadWindow(mainWin, "index.html");
  loadWindow(miniWin, "mini.html");
  electron.app.on("activate", () => {
    if (electron.BrowserWindow.getAllWindows().length === 0) {
      const newMainWin = createMainWindow();
      loadWindow(newMainWin, "index.html");
    }
  });
});
electron.app.on("before-quit", () => {
  setAppQuitting(true);
});
electron.app.on("window-all-closed", () => {
  electron.app.quit();
});
exports.loadWindow = loadWindow;
