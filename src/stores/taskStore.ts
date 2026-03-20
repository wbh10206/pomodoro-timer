import { create } from 'zustand'
import type { Task } from '@/types/task'

interface TaskState {
  tasks: Task[]
  totalPomodoros: number
  addTask: (name: string, isUrgent?: boolean) => void
  removeTask: (id: string) => void
  toggleComplete: (id: string) => void
  reorderTasks: (tasks: Task[]) => void
  incrementPomodoro: (id: string) => void
  incrementInterruption: (id: string) => void
  getNextActiveTask: () => Task | undefined
  loadFromStore: () => Promise<void>
  syncToStore: () => void
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  totalPomodoros: 0,

  addTask: (name, isUrgent = false) => {
    const { tasks } = get()
    const newTask: Task = {
      id: generateId(),
      name,
      completed: false,
      pomodoroCount: 0,
      interruptions: 0,
      isUrgent,
      order: tasks.length,
      createdDate: new Date().toISOString().split('T')[0],
    }
    set({ tasks: [...tasks, newTask] })
    get().syncToStore()
  },

  removeTask: (id) => {
    set({ tasks: get().tasks.filter((t) => t.id !== id) })
    get().syncToStore()
  },

  toggleComplete: (id) => {
    set({
      tasks: get().tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    })
    get().syncToStore()
  },

  reorderTasks: (tasks) => {
    const reordered = tasks.map((t, i) => ({ ...t, order: i }))
    set({ tasks: reordered })
    get().syncToStore()
  },

  incrementPomodoro: (id) => {
    const { totalPomodoros } = get()
    set({
      tasks: get().tasks.map((t) =>
        t.id === id ? { ...t, pomodoroCount: t.pomodoroCount + 1 } : t
      ),
      totalPomodoros: totalPomodoros + 1,
    })
    get().syncToStore()
    window.electronAPI?.storeSet('totalPomodoros', get().totalPomodoros)
  },

  incrementInterruption: (id) => {
    set({
      tasks: get().tasks.map((t) =>
        t.id === id ? { ...t, interruptions: t.interruptions + 1 } : t
      ),
    })
    get().syncToStore()
  },

  /** 获取下一个未完成的普通任务 */
  getNextActiveTask: () => {
    return get()
      .tasks.filter((t) => !t.completed && !t.isUrgent)
      .sort((a, b) => a.order - b.order)[0]
  },

  loadFromStore: async () => {
    const tasks = await window.electronAPI?.storeGet('tasks')
    const total = await window.electronAPI?.storeGet('totalPomodoros')
    if (tasks) set({ tasks: tasks as Task[] })
    if (typeof total === 'number') set({ totalPomodoros: total })
  },

  syncToStore: () => {
    const { tasks } = get()
    window.electronAPI?.storeSet('tasks', tasks)
    // 广播状态到其他窗口
    window.electronAPI?.sendStateUpdate({
      type: 'tasks',
      payload: tasks,
    })
  },
}))
