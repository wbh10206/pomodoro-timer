import { BrowserWindow, screen } from 'electron'
import path from 'path'

let miniWindow: BrowserWindow | null = null

// 小窗口尺寸
const MINI_WIDTH = 280
const MINI_HEIGHT = 130
// 吸附隐藏时只露出的宽度
const SNAP_PEEK_WIDTH = 4
const ANIMATION_INTERVAL = 16

let isHiddenMode = false
let isSnappedHidden = false
let animationTimer: ReturnType<typeof setInterval> | null = null

export function createMiniWindow(): BrowserWindow {
  if (miniWindow && !miniWindow.isDestroyed()) {
    miniWindow.show()
    return miniWindow
  }

  const { width: screenWidth } = screen.getPrimaryDisplay().workAreaSize

  miniWindow = new BrowserWindow({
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

  setupSnapBehavior()

  miniWindow.on('closed', () => {
    miniWindow = null
    if (animationTimer) {
      clearInterval(animationTimer)
      animationTimer = null
    }
  })

  return miniWindow
}

function setupSnapBehavior() {
  if (!miniWindow) return

  miniWindow.on('focus', () => {
    if (isHiddenMode && isSnappedHidden) {
      animateShow()
    }
  })
}

function animateShow() {
  if (!miniWindow || !isSnappedHidden) return
  const { width: screenWidth } = screen.getPrimaryDisplay().workAreaSize
  const targetX = screenWidth - MINI_WIDTH - 16

  isSnappedHidden = false
  if (animationTimer) clearInterval(animationTimer)

  animationTimer = setInterval(() => {
    if (!miniWindow) {
      if (animationTimer) clearInterval(animationTimer)
      return
    }
    const [currentX] = miniWindow.getPosition()
    if (currentX <= targetX) {
      miniWindow.setPosition(targetX, 16)
      if (animationTimer) clearInterval(animationTimer)
      return
    }
    miniWindow.setPosition(currentX - 20, 16)
  }, ANIMATION_INTERVAL)
}

function animateHide() {
  if (!miniWindow || isSnappedHidden) return
  const { width: screenWidth } = screen.getPrimaryDisplay().workAreaSize
  const targetX = screenWidth - SNAP_PEEK_WIDTH

  isSnappedHidden = true
  if (animationTimer) clearInterval(animationTimer)

  animationTimer = setInterval(() => {
    if (!miniWindow) {
      if (animationTimer) clearInterval(animationTimer)
      return
    }
    const [currentX] = miniWindow.getPosition()
    if (currentX >= targetX) {
      miniWindow.setPosition(targetX, 16)
      if (animationTimer) clearInterval(animationTimer)
      return
    }
    miniWindow.setPosition(currentX + 20, 16)
  }, ANIMATION_INTERVAL)
}

export function setMiniWindowMode(mode: 'hidden' | 'always-visible') {
  isHiddenMode = mode === 'hidden'
  if (!isHiddenMode && isSnappedHidden) {
    animateShow()
  }
}

export function triggerMiniHide() {
  if (isHiddenMode && !isSnappedHidden) {
    animateHide()
  }
}

export function triggerMiniShow() {
  if (isHiddenMode && isSnappedHidden) {
    animateShow()
  }
}

export function getMiniWindow(): BrowserWindow | null {
  return miniWindow
}
