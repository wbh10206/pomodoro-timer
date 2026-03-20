import { Notification } from 'electron'
import { getMainWindow } from './windows/mainWindow'
import { getMiniWindow } from './windows/miniWindow'
import { IPC_CHANNELS } from './ipc/channels'
import store from './store'

/**
 * 主进程计时器引擎
 * Node.js 的 setInterval 不受 Chromium 后台页面节流影响，
 * 无论主窗口是否可见，计时都精准运行。
 */

// ===== 类型定义（与渲染进程 types/timer.ts 保持一致）=====

type TimerPhase = 'work' | 'break' | 'long-break' | 'idle'
type TimerStatus = 'running' | 'paused' | 'stopped' | 'waiting-confirm'

interface TimerState {
  phase: TimerPhase
  status: TimerStatus
  remainingSeconds: number
  currentRound: number
  activeTaskId: string | null
}

interface TimerConfig {
  workDuration: number
  breakDuration: number
  longBreakDuration: number
  longBreakInterval: number
}

// ===== 状态 =====

let timerState: TimerState = {
  phase: 'idle',
  status: 'stopped',
  remainingSeconds: 25 * 60,
  currentRound: 1,
  activeTaskId: null,
}

let tickInterval: ReturnType<typeof setInterval> | null = null

// ===== 工具函数 =====

function getConfig(): TimerConfig {
  const settings = store.get('settings')
  return settings as TimerConfig
}

function getTasksFromStore() {
  return (store.get('tasks') || []) as Array<{
    id: string
    name: string
    completed: boolean
    pomodoroCount: number
    interruptions: number
    isUrgent: boolean
    order: number
  }>
}

/**
 * 广播状态到所有窗口
 */
function broadcastState() {
  const message = { type: 'timer', payload: timerState }
  const mainWin = getMainWindow()
  const miniWin = getMiniWindow()

  if (mainWin && !mainWin.isDestroyed()) {
    mainWin.webContents.send(IPC_CHANNELS.SYNC_STATE, message)
  }
  if (miniWin && !miniWin.isDestroyed()) {
    miniWin.webContents.send(IPC_CHANNELS.SYNC_STATE, message)
  }
}

function startTickInterval() {
  stopTickInterval()
  tickInterval = setInterval(() => {
    tick()
  }, 1000)
}

function stopTickInterval() {
  if (tickInterval) {
    clearInterval(tickInterval)
    tickInterval = null
  }
}

// ===== 计时器操作 =====

function tick() {
  if (timerState.status !== 'running') return

  const remaining = timerState.remainingSeconds - 1

  if (remaining <= 0) {
    timerState = { ...timerState, remainingSeconds: 0, status: 'waiting-confirm' }
    stopTickInterval()

    // 系统通知
    const message = timerState.phase === 'work'
      ? '工作时间结束！休息一下吧'
      : '休息结束！准备开始工作'
    new Notification({ title: '番茄钟', body: message }).show()

    broadcastState()
    return
  }

  timerState = { ...timerState, remainingSeconds: remaining }
  broadcastState()
}

export function timerStart(taskId?: string) {
  const config = getConfig()

  // 找下一个活跃任务
  let activeTask = taskId ?? null
  if (!activeTask) {
    const tasks = getTasksFromStore()
    const next = tasks
      .filter((t) => !t.completed && !t.isUrgent)
      .sort((a, b) => a.order - b.order)[0]
    activeTask = next?.id ?? null
  }

  timerState = {
    phase: 'work',
    status: 'running',
    remainingSeconds: config.workDuration * 60,
    currentRound: timerState.currentRound,
    activeTaskId: activeTask,
  }
  startTickInterval()
  broadcastState()
}

export function timerPause() {
  timerState = { ...timerState, status: 'paused' }
  stopTickInterval()
  broadcastState()
}

export function timerResume() {
  timerState = { ...timerState, status: 'running' }
  startTickInterval()
  broadcastState()
}

export function timerReset() {
  const config = getConfig()
  timerState = {
    phase: 'idle',
    status: 'stopped',
    remainingSeconds: config.workDuration * 60,
    currentRound: 1,
    activeTaskId: null,
  }
  stopTickInterval()
  broadcastState()
}

export function timerInterrupt() {
  if (timerState.activeTaskId && timerState.phase === 'work') {
    // 给任务增加打断次数
    const tasks = getTasksFromStore()
    const updated = tasks.map((t) =>
      t.id === timerState.activeTaskId
        ? { ...t, interruptions: t.interruptions + 1 }
        : t
    )
    store.set('tasks', updated)
    // 广播任务更新给所有窗口
    broadcastTasks(updated)
  }
  timerState = { ...timerState, status: 'paused' }
  stopTickInterval()
  broadcastState()
}

export function timerConfirmTransition() {
  if (timerState.status !== 'waiting-confirm') return
  const config = getConfig()

  let nextPhase: TimerPhase
  let nextSeconds: number
  let nextRound = timerState.currentRound

  if (timerState.phase === 'work') {
    // 工作结束 -> 休息
    if (timerState.currentRound % config.longBreakInterval === 0) {
      nextPhase = 'long-break'
      nextSeconds = config.longBreakDuration * 60
    } else {
      nextPhase = 'break'
      nextSeconds = config.breakDuration * 60
    }
  } else {
    // 休息结束 -> 记录番茄 + 下一轮工作
    if (timerState.activeTaskId) {
      incrementPomodoro(timerState.activeTaskId)
    }

    nextPhase = 'work'
    nextSeconds = config.workDuration * 60
    nextRound = timerState.currentRound + 1

    // 如果当前任务已完成，自动指向下一个
    const tasks = getTasksFromStore()
    const currentTask = tasks.find((t) => t.id === timerState.activeTaskId)
    if (currentTask?.completed) {
      const nextTask = tasks
        .filter((t) => !t.completed && !t.isUrgent)
        .sort((a, b) => a.order - b.order)[0]
      if (nextTask) {
        timerState = {
          phase: nextPhase,
          status: 'running',
          remainingSeconds: nextSeconds,
          currentRound: nextRound,
          activeTaskId: nextTask.id,
        }
        startTickInterval()
        broadcastState()
        return
      }
    }
  }

  timerState = {
    ...timerState,
    phase: nextPhase,
    status: 'running',
    remainingSeconds: nextSeconds,
    currentRound: nextRound,
  }
  startTickInterval()
  broadcastState()
}

/**
 * 获取当前状态（供初始加载时用）
 */
export function getTimerState(): TimerState {
  return timerState
}

// ===== 辅助：番茄计数 =====

function incrementPomodoro(taskId: string) {
  const tasks = getTasksFromStore()
  const updated = tasks.map((t) =>
    t.id === taskId
      ? { ...t, pomodoroCount: t.pomodoroCount + 1 }
      : t
  )
  store.set('tasks', updated)

  const totalPomodoros = (store.get('totalPomodoros') as number) + 1
  store.set('totalPomodoros', totalPomodoros)

  broadcastTasks(updated)
}

function broadcastTasks(tasks: unknown) {
  const message = { type: 'tasks', payload: tasks }
  const mainWin = getMainWindow()
  const miniWin = getMiniWindow()
  if (mainWin && !mainWin.isDestroyed()) {
    mainWin.webContents.send(IPC_CHANNELS.SYNC_STATE, message)
  }
  if (miniWin && !miniWin.isDestroyed()) {
    miniWin.webContents.send(IPC_CHANNELS.SYNC_STATE, message)
  }
}
