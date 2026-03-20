import { TaskList } from './TaskList'

/**
 * 计划外紧急任务区域
 * 内容可滚动，高度由父容器 max-h 约束
 */
export function UrgentTasks() {
  return (
    <div className="border border-dashed border-teal-300/50 rounded-2xl p-4 flex flex-col h-full min-h-0">
      <h3 className="text-sm font-semibold text-gray-600 mb-3 text-center shrink-0">
        计划外紧急
      </h3>
      <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 min-h-0">
        <TaskList isUrgent />
      </div>
    </div>
  )
}
