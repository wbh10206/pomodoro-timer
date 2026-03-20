import { useMemo } from 'react'
import { useTaskStore } from '@/stores/taskStore'
import { useTimerStore } from '@/stores/timerStore'
import { formatTime } from '@/utils/formatTime'
import { formatDateCN, getToday } from '@/utils/date'
import { Button } from '@/components/ui/Button'

/**
 * 顶部状态栏：日期、累计番茄数、当前计时器状态
 */
export function StatsBar() {
  const totalPomodoros = useTaskStore((s) => s.totalPomodoros)
  const tasks = useTaskStore((s) => s.tasks)
  const timerState = useTimerStore((s) => s.state)
  const start = useTimerStore((s) => s.start)
  const pause = useTimerStore((s) => s.pause)
  const resume = useTimerStore((s) => s.resume)
  const reset = useTimerStore((s) => s.reset)
  const confirmTransition = useTimerStore((s) => s.confirmTransition)

  // 今日番茄 = 所有任务（含紧急）的番茄总和
  const todayPomodoros = useMemo(
    () => tasks.reduce((sum, t) => sum + t.pomodoroCount, 0),
    [tasks],
  )
  const previousPomodoros = totalPomodoros - todayPomodoros

  const phaseLabel: Record<string, string> = {
    idle: '准备开始',
    work: '专注中',
    break: '短休息',
    'long-break': '长休息',
  }

  return (
    <div className="flex items-center justify-between px-6 py-3">
      {/* 左：日期 + 累计番茄 */}
      <div className="flex items-center gap-6">
        <div>
          <div className="text-xs text-gray-400 mb-0.5">日期</div>
          <div className="text-sm font-medium text-gray-700">
            {formatDateCN(getToday())}
          </div>
        </div>
        <div className="border-l border-gray-200/60 pl-6">
          <div className="text-xs text-gray-400 mb-0.5">累计番茄</div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-400">{previousPomodoros}</span>
            <span className="text-gray-300">+</span>
            <span className="text-red-500 font-semibold">{todayPomodoros}</span>
            <span className="text-gray-300">=</span>
            <span className="font-bold text-gray-700">{totalPomodoros}</span>
          </div>
        </div>
      </div>

      {/* 右：计时器状态 + 控制 */}
      <div className="flex items-center gap-3">
        <div className="text-right mr-2">
          <div className="text-xs text-gray-400">{phaseLabel[timerState.phase]}</div>
          <div className={`text-2xl font-light tabular-nums tracking-wider ${
            timerState.phase === 'work' ? 'text-red-500' : 'text-green-500'
          }`}>
            {formatTime(timerState.remainingSeconds)}
          </div>
        </div>

        {timerState.status === 'stopped' && (
          <Button size="sm" onClick={() => start()}>
            开始
          </Button>
        )}
        {timerState.status === 'running' && (
          <Button size="sm" variant="secondary" onClick={() => pause()}>
            暂停
          </Button>
        )}
        {timerState.status === 'paused' && (
          <div className="flex gap-1.5">
            <Button size="sm" onClick={() => resume()}>
              继续
            </Button>
            <Button size="sm" variant="ghost" onClick={() => reset()}>
              重置
            </Button>
          </div>
        )}
        {timerState.status === 'waiting-confirm' && (
          <Button size="sm" onClick={() => confirmTransition()}>
            确认
          </Button>
        )}
      </div>
    </div>
  )
}
