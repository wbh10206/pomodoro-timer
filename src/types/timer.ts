/** 番茄钟阶段 */
export type TimerPhase = 'work' | 'break' | 'long-break' | 'idle'

/** 番茄钟状态 */
export type TimerStatus = 'running' | 'paused' | 'stopped' | 'waiting-confirm'

/** 番茄钟配置 */
export interface TimerConfig {
  workDuration: number       // 工作时长（分钟）
  breakDuration: number      // 休息时长（分钟）
  longBreakDuration: number  // 长休息时长（分钟）
  longBreakInterval: number  // 每 N 个番茄后长休息
}

/** 番茄钟运行时状态 */
export interface TimerState {
  phase: TimerPhase
  status: TimerStatus
  /** 剩余时间（秒） */
  remainingSeconds: number
  /** 当前轮次（从 1 开始） */
  currentRound: number
  /** 当前关联的任务 ID */
  activeTaskId: string | null
}
