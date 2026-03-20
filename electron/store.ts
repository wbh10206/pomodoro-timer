import Store from 'electron-store'

interface StoreSchema {
  // 番茄钟设置
  settings: {
    workDuration: number    // 工作时长（分钟）
    breakDuration: number   // 休息时长（分钟）
    longBreakDuration: number // 长休息时长（分钟）
    longBreakInterval: number // 每 N 个番茄后长休息
  }
  // 累计番茄数
  totalPomodoros: number
  // 任务列表
  tasks: Array<{
    id: string
    name: string
    completed: boolean
    pomodoroCount: number
    interruptions: number
    isUrgent: boolean
    order: number
  }>
  // 备忘录
  memos: Array<{
    id: string
    content: string
    deadline?: string
    createdAt: string
  }>
  // 小窗口模式
  miniWindowMode: 'hidden' | 'always-visible'
}

const store = new Store<StoreSchema>({
  defaults: {
    settings: {
      workDuration: 25,
      breakDuration: 5,
      longBreakDuration: 15,
      longBreakInterval: 4,
    },
    totalPomodoros: 0,
    tasks: [],
    memos: [],
    miniWindowMode: 'always-visible',
  },
})

export default store
