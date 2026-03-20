import { create } from 'zustand'
import type { TimerPhase, TimerState, TimerStatus } from '@/types/timer'
import { useSettingsStore } from './settingsStore'
import { useTaskStore } from './taskStore'

interface TimerActions {
  state: TimerState
  start: (taskId?: string) => void
  pause: () => void
  resume: () => void
  reset: () => void
  interrupt: () => void
  confirmTransition: () => void
  tick: () => void
  loadFromSync: (state: Partial<TimerState>) => void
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

export const useTimerStore = create<TimerActions>((set, get) => ({
  state: getInitialState(),

  start: (taskId) => {
    const config = useSettingsStore.getState().config
    const activeTask = taskId ?? useTaskStore.getState().getNextActiveTask()?.id ?? null

    set({
      state: {
        phase: 'work',
        status: 'running',
        remainingSeconds: config.workDuration * 60,
        currentRound: get().state.currentRound,
        activeTaskId: activeTask,
      },
    })
    syncTimerState(get().state)
  },

  pause: () => {
    set({
      state: { ...get().state, status: 'paused' },
    })
    syncTimerState(get().state)
  },

  resume: () => {
    set({
      state: { ...get().state, status: 'running' },
    })
    syncTimerState(get().state)
  },

  reset: () => {
    const config = useSettingsStore.getState().config
    set({
      state: {
        ...getInitialState(),
        remainingSeconds: config.workDuration * 60,
      },
    })
    syncTimerState(get().state)
  },

  interrupt: () => {
    const { state } = get()
    if (state.activeTaskId && state.phase === 'work') {
      useTaskStore.getState().incrementInterruption(state.activeTaskId)
    }
    set({
      state: { ...state, status: 'paused' },
    })
    syncTimerState(get().state)
  },

  confirmTransition: () => {
    const { state } = get()
    // 防止重复触发（双窗口各点一次确认的场景）
    if (state.status !== 'waiting-confirm') return
    const config = useSettingsStore.getState().config

    let nextPhase: TimerPhase
    let nextSeconds: number
    let nextRound = state.currentRound

    if (state.phase === 'work') {
      // 工作结束 -> 进入休息（番茄在休息结束后才计入）
      if (state.currentRound % config.longBreakInterval === 0) {
        nextPhase = 'long-break'
        nextSeconds = config.longBreakDuration * 60
      } else {
        nextPhase = 'break'
        nextSeconds = config.breakDuration * 60
      }
    } else {
      // 休息结束 -> 一个完整番茄（工作+休息）完成，记录番茄
      if (state.activeTaskId) {
        useTaskStore.getState().incrementPomodoro(state.activeTaskId)
      }

      // 进入下一轮工作
      nextPhase = 'work'
      nextSeconds = config.workDuration * 60
      nextRound = state.currentRound + 1

      // 如果当前任务已完成，自动指向下一个
      const taskStore = useTaskStore.getState()
      const currentTask = taskStore.tasks.find((t) => t.id === state.activeTaskId)
      if (currentTask?.completed) {
        const nextTask = taskStore.getNextActiveTask()
        if (nextTask) {
          set({
            state: {
              phase: nextPhase,
              status: 'running',
              remainingSeconds: nextSeconds,
              currentRound: nextRound,
              activeTaskId: nextTask.id,
            },
          })
          syncTimerState(get().state)
          return
        }
      }
    }

    set({
      state: {
        ...state,
        phase: nextPhase,
        status: 'running',
        remainingSeconds: nextSeconds,
        currentRound: nextRound,
      },
    })
    syncTimerState(get().state)
  },

  tick: () => {
    const { state } = get()
    if (state.status !== 'running') return

    const remaining = state.remainingSeconds - 1

    if (remaining <= 0) {
      // 时间到 -> 等待手动确认
      set({
        state: {
          ...state,
          remainingSeconds: 0,
          status: 'waiting-confirm',
        },
      })

      // 发送系统通知
      const message =
        state.phase === 'work'
          ? '工作时间结束！休息一下吧'
          : '休息结束！准备开始工作'
      window.electronAPI?.showNotification('番茄钟', message)

      syncTimerState(get().state)
      return
    }

    set({
      state: { ...state, remainingSeconds: remaining },
    })
    // tick 高频更新也需要同步到小窗口
    syncTimerState(get().state)
  },

  loadFromSync: (synced) => {
    set({ state: { ...get().state, ...synced } })
  },
}))

function syncTimerState(state: TimerState) {
  window.electronAPI?.sendStateUpdate({
    type: 'timer',
    payload: state,
  })
}
