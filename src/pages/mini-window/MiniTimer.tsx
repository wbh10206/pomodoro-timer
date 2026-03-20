import { useTimerStore } from '@/stores/timerStore'
import { useTaskStore } from '@/stores/taskStore'
import { formatTime } from '@/utils/formatTime'

/**
 * 小窗口计时器显示
 */
export function MiniTimer() {
  const timerState = useTimerStore((s) => s.state)
  const tasks = useTaskStore((s) => s.tasks)
  const activeTask = tasks.find((t) => t.id === timerState.activeTaskId)

  const phaseColor = timerState.phase === 'work' ? 'text-red-500' : 'text-green-500'
  const phaseLabel: Record<string, string> = {
    idle: '准备就绪',
    work: '专注中',
    break: '休息',
    'long-break': '长休息',
  }

  return (
    <div className="flex flex-col items-center justify-center gap-1 flex-1">
      {activeTask && (
        <div className="text-[10px] text-gray-400 truncate max-w-[180px]">
          {activeTask.name}
        </div>
      )}

      <div className={`text-3xl font-light tabular-nums tracking-widest ${phaseColor}`}>
        {formatTime(timerState.remainingSeconds)}
      </div>

      <div className="text-[10px] text-gray-400">
        {phaseLabel[timerState.phase]} · 第 {timerState.currentRound} 轮
      </div>
    </div>
  )
}
