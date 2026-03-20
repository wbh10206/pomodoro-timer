import { useState, useMemo } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useTaskStore } from '@/stores/taskStore'
import { TomatoIcon } from '@/components/TomatoIcon'
import { Input } from '@/components/ui/Input'
import type { Task } from '@/types/task'

interface SortableTaskItemProps {
  task: Task
  index: number
  onToggle: (id: string) => void
  onRemove: (id: string) => void
}

function SortableTaskItem({ task, index, onToggle, onRemove }: SortableTaskItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center gap-3 px-3 py-2 rounded-xl
        transition-colors hover:bg-white/40
        ${task.completed ? 'opacity-50' : ''}`}
    >
      {/* 拖拽手柄 */}
      <span
        {...attributes}
        {...listeners}
        className="cursor-grab text-gray-300 hover:text-gray-400 text-xs select-none"
      >
        ⠿
      </span>

      {/* 序号 */}
      <span className="w-5 h-5 rounded-full bg-gray-100 text-gray-400 text-[10px]
                       flex items-center justify-center shrink-0 font-medium">
        {index + 1}
      </span>

      {/* 完成勾选 */}
      <button
        onClick={() => onToggle(task.id)}
        className={`w-4 h-4 rounded border-2 shrink-0 transition-all
          ${task.completed
            ? 'bg-red-500 border-red-500'
            : 'border-gray-300 hover:border-red-400'
          }`}
      >
        {task.completed && (
          <span className="text-white text-[10px] flex items-center justify-center">✓</span>
        )}
      </button>

      {/* 任务名 */}
      <span className={`flex-1 text-sm ${task.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
        {task.name}
      </span>

      {/* 番茄图标 */}
      <div className="flex items-center gap-0.5">
        {Array.from({ length: task.pomodoroCount }).map((_, i) => (
          <TomatoIcon
            key={i}
            interruptions={i === task.pomodoroCount - 1 ? task.interruptions : 0}
          />
        ))}
      </div>

      {/* 删除 */}
      <button
        onClick={() => onRemove(task.id)}
        className="text-gray-300 hover:text-red-400 text-xs transition-colors opacity-0
                   group-hover:opacity-100"
      >
        ×
      </button>
    </div>
  )
}

interface TaskListProps {
  isUrgent?: boolean
}

export function TaskList({ isUrgent = false }: TaskListProps) {
  const tasks = useTaskStore((s) => s.tasks)
  const addTask = useTaskStore((s) => s.addTask)
  const removeTask = useTaskStore((s) => s.removeTask)
  const toggleComplete = useTaskStore((s) => s.toggleComplete)
  const reorderTasks = useTaskStore((s) => s.reorderTasks)
  const [newTaskName, setNewTaskName] = useState('')

  const filteredTasks = useMemo(
    () => tasks.filter((t) => t.isUrgent === isUrgent).sort((a, b) => a.order - b.order),
    [tasks, isUrgent],
  )

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = filteredTasks.findIndex((t) => t.id === active.id)
    const newIndex = filteredTasks.findIndex((t) => t.id === over.id)
    const reordered = arrayMove(filteredTasks, oldIndex, newIndex)

    const otherTasks = tasks.filter((t) => t.isUrgent !== isUrgent)
    reorderTasks([...otherTasks, ...reordered])
  }

  function handleAddTask() {
    const name = newTaskName.trim()
    if (!name) return
    addTask(name, isUrgent)
    setNewTaskName('')
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleAddTask()
  }

  return (
    <div className="flex flex-col gap-2">
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={filteredTasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
          {filteredTasks.map((task, index) => (
            <SortableTaskItem
              key={task.id}
              task={task}
              index={index}
              onToggle={toggleComplete}
              onRemove={removeTask}
            />
          ))}
        </SortableContext>
      </DndContext>

      {/* 添加新任务 */}
      <div className="flex items-center gap-2 mt-1">
        <Input
          placeholder={isUrgent ? '添加紧急任务...' : '添加待办任务...'}
          value={newTaskName}
          onChange={(e) => setNewTaskName(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1"
        />
      </div>
    </div>
  )
}
