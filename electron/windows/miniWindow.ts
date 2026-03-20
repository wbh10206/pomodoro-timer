import { BrowserWindow, screen } from 'electron'
import path from 'path'

let miniWindow: BrowserWindow | null = null

// 小窗口尺寸
const MINI_WIDTH = 280
const MINI_HEIGHT = 130
// 隐藏后右上角露出的宽度
const SNAP_PEEK_WIDTH = 6
// hover 检测参数
const HOVER_DETECT_INTERVAL = 80
const HOVER_EDGE_MARGIN = 12  // 鼠标距离屏幕右边缘 < 此值时触发

let isHiddenMode = false
let isSnappedHidden = false
// 鼠标位置轮询定时器
let hoverPollTimer: ReturnType<typeof setInterval> | null = null
let isMouseInside = false
// 弹出后的冷却时间戳，在此之前不检测鼠标离开
let showCooldownUntil = 0

// 记录隐藏前的位置，切回常驻模式时恢复
let savedPosition: { x: number; y: number } | null = null

function getDefaultPosition() {
  const { width: screenWidth } = screen.getPrimaryDisplay().workAreaSize
  return { x: screenWidth - MINI_WIDTH - 16, y: 16 }
}

function getHidePosition() {
  const { width: screenWidth } = screen.getPrimaryDisplay().workAreaSize
  return { x: screenWidth - SNAP_PEEK_WIDTH, y: 16 }
}

function getShowPosition() {
  const { width: screenWidth } = screen.getPrimaryDisplay().workAreaSize
  return { x: screenWidth - MINI_WIDTH - 8, y: 16 }
}

/**
 * 安全地设置窗口位置（一次性，不做动画）
 * 设置后强制刷新 bounds，防止渲染偏移
 */
function moveTo(x: number, y: number) {
  if (!miniWindow || miniWindow.isDestroyed()) return
  // 使用 setBounds 代替 setPosition，确保宽高不变、渲染区域重置
  miniWindow.setBounds({ x, y, width: MINI_WIDTH, height: MINI_HEIGHT })
}

export function createMiniWindow(): BrowserWindow {
  if (miniWindow && !miniWindow.isDestroyed()) {
    miniWindow.show()
    return miniWindow
  }

  const defaultPos = getDefaultPosition()

  miniWindow = new BrowserWindow({
    width: MINI_WIDTH,
    height: MINI_HEIGHT,
    x: defaultPos.x,
    y: defaultPos.y,
    frame: false,
    transparent: false,
    resizable: false,
    maximizable: false,
    movable: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    show: false,
    backgroundColor: '#f5f5f7',
    roundedCorners: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  miniWindow.once('ready-to-show', () => {
    miniWindow?.show()
  })

  miniWindow.on('closed', () => {
    miniWindow = null
    stopHoverPolling()
  })

  return miniWindow
}

// ===== 隐藏/显示逻辑（直接瞬移，不做动画）=====

function saveCurrentPosition() {
  if (!miniWindow || miniWindow.isDestroyed()) return
  const [x, y] = miniWindow.getPosition()
  savedPosition = { x, y }
}

/**
 * 隐藏到右上角（瞬移）
 */
function snapHide() {
  if (!miniWindow || miniWindow.isDestroyed() || isSnappedHidden) return

  saveCurrentPosition()

  const hidePos = getHidePosition()
  isSnappedHidden = true
  moveTo(hidePos.x, hidePos.y)
  startHoverPolling()
}

/**
 * 从右上角弹出（瞬移）
 */
function snapShow() {
  if (!miniWindow || miniWindow.isDestroyed() || !isSnappedHidden) return

  isSnappedHidden = false
  const showPos = getShowPosition()
  moveTo(showPos.x, showPos.y)
  // 弹出后设置 500ms 冷却，防止鼠标还在边缘就被判定为离开
  showCooldownUntil = Date.now() + 500
  // 弹出后继续轮询，检测鼠标离开
  startHoverPolling()
}

// ===== 主进程鼠标位置轮询 =====

function startHoverPolling() {
  stopHoverPolling()
  if (!isHiddenMode) return

  hoverPollTimer = setInterval(() => {
    if (!miniWindow || miniWindow.isDestroyed()) {
      stopHoverPolling()
      return
    }

    if (isSnappedHidden) {
      // 窗口隐藏中，检测鼠标是否靠近右上角
      const cursor = screen.getCursorScreenPoint()
      const { width: screenWidth } = screen.getPrimaryDisplay().workAreaSize

      if (cursor.x >= screenWidth - HOVER_EDGE_MARGIN && cursor.y <= MINI_HEIGHT + 30) {
        isMouseInside = true
        snapShow()
      }
    } else {
      // 窗口已弹出，检测鼠标是否离开
      checkMouseLeave()
    }
  }, HOVER_DETECT_INTERVAL)
}

function checkMouseLeave() {
  if (!miniWindow || miniWindow.isDestroyed()) return

  // 冷却期内不检测离开，给用户时间把鼠标移进窗口
  if (Date.now() < showCooldownUntil) return

  const cursor = screen.getCursorScreenPoint()
  const [wx, wy] = miniWindow.getPosition()
  const [, wh] = miniWindow.getSize()

  // 判定范围：窗口区域 + 15px 容差，右侧一直延伸到屏幕边缘
  // （鼠标贴在屏幕最右边也算"在窗口内"，不会触发隐藏）
  const margin = 15
  const inside =
    cursor.x >= wx - margin &&
    cursor.y >= wy - margin &&
    cursor.y <= wy + wh + margin

  if (!inside && isMouseInside) {
    isMouseInside = false
    if (isHiddenMode && !isSnappedHidden) {
      snapHide()
    }
  } else if (inside) {
    isMouseInside = true
  }
}

function stopHoverPolling() {
  if (hoverPollTimer) {
    clearInterval(hoverPollTimer)
    hoverPollTimer = null
  }
}

// ===== 对外接口 =====

export function setMiniWindowMode(mode: 'hidden' | 'always-visible') {
  const wasHidden = isHiddenMode
  isHiddenMode = mode === 'hidden'

  if (isHiddenMode && !wasHidden) {
    // 常驻 → 隐藏
    snapHide()
  } else if (!isHiddenMode && wasHidden) {
    // 隐藏 → 常驻：恢复到之前的位置
    stopHoverPolling()
    isSnappedHidden = false
    isMouseInside = false

    if (savedPosition) {
      moveTo(savedPosition.x, savedPosition.y)
    } else {
      const defaultPos = getDefaultPosition()
      moveTo(defaultPos.x, defaultPos.y)
    }
  }
}

/**
 * 渲染进程 mouseenter（仅作辅助加速触发，不改变核心状态）
 */
export function triggerMiniShow() {
  // 由主进程轮询全权负责，不再处理渲染进程事件
}

/**
 * 渲染进程 mouseleave（完全忽略，防止与主进程轮询冲突导致闪烁）
 */
export function triggerMiniHide() {
  // 由主进程轮询全权负责，不再处理渲染进程事件
}

export function getMiniWindow(): BrowserWindow | null {
  return miniWindow
}
