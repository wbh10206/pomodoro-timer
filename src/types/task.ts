/** 待办任务 */
export interface Task {
  id: string
  name: string
  completed: boolean
  /** 完成的番茄数 */
  pomodoroCount: number
  /** 打断次数 */
  interruptions: number
  /** 是否为计划外紧急任务 */
  isUrgent: boolean
  /** 排序顺序 */
  order: number
  /** 创建日期 (YYYY-MM-DD) */
  createdDate: string
}
