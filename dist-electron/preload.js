"use strict";
const electron = require("electron");
const IPC_CHANNELS = {
  // 窗口控制
  WINDOW_OPEN_MAIN: "window:open-main",
  WINDOW_CLOSE: "window:close",
  WINDOW_MINIMIZE: "window:minimize",
  WINDOW_TOGGLE_MINI_MODE: "window:toggle-mini-mode",
  // 双窗口状态同步
  SYNC_STATE: "sync:state",
  SYNC_STATE_UPDATE: "sync:state-update",
  TIMER_STATE_CHANGED: "timer:state-changed",
  // 数据持久化
  STORE_GET: "store:get",
  STORE_SET: "store:set",
  // 应用退出
  APP_QUIT: "app:quit",
  // 通知
  NOTIFICATION_SHOW: "notification:show"
};
const electronAPI = {
  // 窗口控制
  openMainWindow: () => electron.ipcRenderer.send(IPC_CHANNELS.WINDOW_OPEN_MAIN),
  closeWindow: () => electron.ipcRenderer.send(IPC_CHANNELS.WINDOW_CLOSE),
  minimizeWindow: () => electron.ipcRenderer.send(IPC_CHANNELS.WINDOW_MINIMIZE),
  toggleMiniMode: (mode) => electron.ipcRenderer.send(IPC_CHANNELS.WINDOW_TOGGLE_MINI_MODE, mode),
  // 小窗口鼠标事件
  miniMouseEnter: () => electron.ipcRenderer.send("mini:mouse-enter"),
  miniMouseLeave: () => electron.ipcRenderer.send("mini:mouse-leave"),
  // 状态同步
  sendStateUpdate: (state) => electron.ipcRenderer.send(IPC_CHANNELS.SYNC_STATE_UPDATE, state),
  onStateSync: (callback) => {
    const handler = (_event, state) => callback(state);
    electron.ipcRenderer.on(IPC_CHANNELS.SYNC_STATE, handler);
    return () => electron.ipcRenderer.removeListener(IPC_CHANNELS.SYNC_STATE, handler);
  },
  // 番茄钟状态变更通知
  onTimerStateChanged: (callback) => {
    const handler = (_event, state) => callback(state);
    electron.ipcRenderer.on(IPC_CHANNELS.TIMER_STATE_CHANGED, handler);
    return () => electron.ipcRenderer.removeListener(IPC_CHANNELS.TIMER_STATE_CHANGED, handler);
  },
  // 数据持久化
  storeGet: (key) => electron.ipcRenderer.invoke(IPC_CHANNELS.STORE_GET, key),
  storeSet: (key, value) => electron.ipcRenderer.invoke(IPC_CHANNELS.STORE_SET, key, value),
  // 退出应用
  quitApp: () => electron.ipcRenderer.send(IPC_CHANNELS.APP_QUIT),
  // 通知
  showNotification: (title, body) => electron.ipcRenderer.send(IPC_CHANNELS.NOTIFICATION_SHOW, { title, body })
};
electron.contextBridge.exposeInMainWorld("electronAPI", electronAPI);
