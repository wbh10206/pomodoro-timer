import { create } from 'zustand'
import type { TimerState } from '@/types/timer'

interface TimerActions {
  state: TimerState
  /** 发送开始命令给主进程 */
  start: (taskId?: string) => void
  /** 发送暂停命令给主进程 */
  pause: () => void
  /** 发送继续命令给主进程 */
  resume: () => void
  /** 发送重置命令给主进程 */
  reset: () => void
  /** 发送打断命令给主进程 */
  interrupt: () => void
  /** 发送确认状态转换命令给主进程 */
  confirmTransition: () => void
  /** 从主进程广播更新本地状态 */
  loadFromSync: (state: Partial<TimerState>) => void
  /** 从主进程获取初始状态 */
  loadInitialState: () => Promise<void>
}

function getInitialState(): TimerState {
  return {
    phase: 'idle',
    status: 'stopped',
    remainingSeconds: 25 * 60,
    currentRound: 1,
    activeTaskId: null,
  }
}

/**
 * 番茄钟 Store
 * 渲染进程只负责：1) 发命令给主进程引擎 2) 接收主进程广播的状态
 * 所有计时逻辑都在主进程的 timerEngine.ts 中执行
 */
export const useTimerStore = create<TimerActions>((set, get) => ({
  state: getInitialState(),

  start: (taskId) => {
    window.electronAPI?.timerStart(taskId)
  },

  pause: () => {
    window.electronAPI?.timerPause()
  },

  resume: () => {
    window.electronAPI?.timerResume()
  },

  reset: () => {
    window.electronAPI?.timerReset()
  },

  interrupt: () => {
    window.electronAPI?.timerInterrupt()
  },

  confirmTransition: () => {
    window.electronAPI?.timerConfirmTransition()
  },

  loadFromSync: (synced) => {
    set({ state: { ...get().state, ...synced } })
  },

  loadInitialState: async () => {
    const state = await window.electronAPI?.timerGetState()
    if (state) {
      set({ state: state as TimerState })
    }
  },
}))
