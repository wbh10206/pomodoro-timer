import { useState } from 'react'
import { useMemoStore } from '@/stores/memoStore'
import { formatDeadline } from '@/utils/date'
import { Input } from '@/components/ui/Input'

/**
 * 右栏：活动备忘
 */
export function MemoPanel() {
  const { memos, addMemo, removeMemo } = useMemoStore()
  const [newContent, setNewContent] = useState('')
  const [newDeadline, setNewDeadline] = useState('')

  function handleAdd() {
    const content = newContent.trim()
    if (!content) return
    addMemo(content, newDeadline || undefined)
    setNewContent('')
    setNewDeadline('')
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') handleAdd()
  }

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* 标题 */}
      <h2 className="text-lg font-bold text-gray-800 text-center tracking-wide">
        活动备忘
      </h2>

      {/* 分隔线 */}
      <div className="h-px bg-gradient-to-r from-transparent via-teal-400/40 to-transparent" />

      {/* 备忘列表 */}
      <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 space-y-3">
        {memos.map((memo, index) => (
          <div
            key={memo.id}
            className="flex gap-3 items-start px-2 py-2 rounded-xl
                       hover:bg-white/40 transition-colors group animate-fade-in"
          >
            {/* 编号 */}
            <span className="w-6 h-6 rounded-full bg-teal-50 text-teal-500 text-[11px]
                           flex items-center justify-center shrink-0 font-semibold mt-0.5">
              {index + 1}
            </span>

            <div className="flex-1 min-w-0">
              <p className="text-sm text-gray-700 break-words">{memo.content}</p>
              {memo.deadline && (
                <p className="text-xs text-gray-400 mt-1">{formatDeadline(memo.deadline)}</p>
              )}
            </div>

            {/* 删除 */}
            <button
              onClick={() => removeMemo(memo.id)}
              className="text-gray-300 hover:text-red-400 text-xs transition-colors
                         opacity-0 group-hover:opacity-100 mt-1"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {/* 添加备忘 */}
      <div className="flex flex-col gap-2 pt-2 border-t border-gray-100/60">
        <Input
          placeholder="记录灵感或杂事..."
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={newDeadline}
            onChange={(e) => setNewDeadline(e.target.value)}
            className="flex-1 px-3 py-1.5 text-xs bg-white/50 border border-gray-200/60
                       rounded-lg outline-none focus:border-teal-400/60 text-gray-500
                       titlebar-no-drag"
            placeholder="截止日期（可选）"
          />
        </div>
      </div>
    </div>
  )
}
