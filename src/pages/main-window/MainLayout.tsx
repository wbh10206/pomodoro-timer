import { useState, useMemo } from 'react'
import { TitleBar } from '@/components/TitleBar'
import { StatsBar } from './StatsBar'
import { PomodoroPanel } from './PomodoroPanel'
import { MemoPanel } from './MemoPanel'
import { SettingsModal } from './SettingsModal'
import { useTimer } from '@/hooks/useTimer'
import { useIPC, useInitData } from '@/hooks/useIPC'
import { useTaskStore } from '@/stores/taskStore'
import { Button } from '@/components/ui/Button'

/**
 * 主窗口布局
 * 左右两栏：番茄记录表 | 活动备忘
 */
export function MainLayout() {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [quitDialogOpen, setQuitDialogOpen] = useState(false)

  useTimer()
  useIPC()
  useInitData()

  const tasks = useTaskStore((s) => s.tasks)
  const todayPomodoros = useMemo(
    () => tasks.reduce((sum, t) => sum + t.pomodoroCount, 0),
    [tasks],
  )

  function handleQuitConfirm() {
    window.electronAPI?.quitApp()
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[#f5f5f7] animate-fade-in">
      {/* 标题栏 */}
      <TitleBar title="番茄钟" onQuit={() => setQuitDialogOpen(true)} />

      {/* 顶部状态栏 */}
      <div className="border-b border-gray-100/60">
        <StatsBar />
      </div>

      {/* 设置按钮 */}
      <button
        onClick={() => setSettingsOpen(true)}
        className="absolute top-2.5 right-20 w-6 h-6 rounded-lg
                   text-gray-400 hover:text-gray-600 hover:bg-black/5
                   transition-all text-sm flex items-center justify-center
                   titlebar-no-drag"
        title="设置"
      >
        ⚙
      </button>

      {/* 两栏内容 */}
      <div className="flex-1 flex min-h-0 p-4 gap-4">
        <div className="flex-[3] min-w-0 overflow-hidden">
          <PomodoroPanel />
        </div>
        <div className="w-px bg-gray-100/60 shrink-0" />
        <div className="flex-[2] min-w-0 overflow-hidden">
          <MemoPanel />
        </div>
      </div>

      {/* 设置弹窗 */}
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />

      {/* 退出确认弹窗 */}
      {quitDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setQuitDialogOpen(false)} />
          <div className="relative glass-panel p-6 w-80 animate-slide-up text-center">
            <div className="text-4xl mb-3">🍅</div>
            <h3 className="text-base font-semibold text-gray-700 mb-2">
              确定要退出吗？
            </h3>
            <p className="text-sm text-gray-500 mb-5">
              今天种下了 <span className="text-red-500 font-bold text-lg">{todayPomodoros}</span> 个番茄，棒棒哒！
            </p>
            <div className="flex justify-center gap-3">
              <Button variant="secondary" size="sm" onClick={() => setQuitDialogOpen(false)}>
                继续努力
              </Button>
              <Button variant="danger" size="sm" onClick={handleQuitConfirm}>
                退出应用
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
