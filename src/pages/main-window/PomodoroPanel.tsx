import { TaskList } from './TaskList'
import { UrgentTasks } from './UrgentTasks'

/**
 * 左栏：番茄工作法记录表
 * 今日待办占主要空间，计划外紧急固定在底部且限高
 */
export function PomodoroPanel() {
  return (
    <div className="flex flex-col gap-4 h-full">
      {/* 标题 */}
      <h2 className="text-lg font-bold text-gray-800 text-center tracking-wide shrink-0">
        番茄工作法记录表
      </h2>

      {/* 分隔线 */}
      <div className="h-px bg-gradient-to-r from-transparent via-teal-400/40 to-transparent shrink-0" />

      {/* 今日待办 -- flex-1 占满剩余空间，保证最小高度 */}
      <div className="flex-1 flex flex-col min-h-[200px]">
        <h3 className="text-sm font-semibold text-gray-600 mb-3 text-center shrink-0">
          今日待办
        </h3>
        <div className="flex-1 overflow-y-auto custom-scrollbar pr-1">
          <TaskList />
        </div>
      </div>

      {/* 计划外紧急 -- 固定在底部，限制最大高度 */}
      <div className="shrink-0 max-h-[35%]">
        <UrgentTasks />
      </div>
    </div>
  )
}
