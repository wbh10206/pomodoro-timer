import { useEffect } from 'react'
import { useTimerStore } from '@/stores/timerStore'
import { useTaskStore } from '@/stores/taskStore'
import { useMemoStore } from '@/stores/memoStore'
import { useSettingsStore } from '@/stores/settingsStore'
import type { TimerState } from '@/types/timer'
import type { Task } from '@/types/task'
import type { Memo } from '@/types/memo'
import type { TimerConfig } from '@/types/timer'

interface SyncMessage {
  type: 'timer' | 'tasks' | 'memos' | 'settings'
  payload: unknown
}

/**
 * IPC 状态同步 Hook
 * 监听主进程广播的状态更新并同步到本地 Store
 */
export function useIPC() {
  useEffect(() => {
    const unsubscribe = window.electronAPI?.onStateSync((data) => {
      const message = data as SyncMessage

      switch (message.type) {
        case 'timer':
          useTimerStore.getState().loadFromSync(message.payload as Partial<TimerState>)
          break
        case 'tasks':
          useTaskStore.setState({ tasks: message.payload as Task[] })
          break
        case 'memos':
          useMemoStore.setState({ memos: message.payload as Memo[] })
          break
        case 'settings':
          useSettingsStore.setState({ config: message.payload as TimerConfig })
          break
      }
    })

    return () => {
      unsubscribe?.()
    }
  }, [])
}

/**
 * 初始化数据加载 Hook
 * 从 electron-store 加载持久化数据 + 从主进程加载计时器状态
 */
export function useInitData() {
  useEffect(() => {
    useSettingsStore.getState().loadFromStore()
    useTaskStore.getState().loadFromStore()
    useMemoStore.getState().loadFromStore()
    // 从主进程引擎加载当前计时器状态
    useTimerStore.getState().loadInitialState()
  }, [])
}
