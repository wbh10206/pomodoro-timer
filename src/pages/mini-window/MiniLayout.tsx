import { useCallback, useRef } from 'react'
import { MiniTimer } from './MiniTimer'
import { MiniControls } from './MiniControls'
import { useIPC, useInitData } from '@/hooks/useIPC'

/**
 * 小窗口布局
 * 不运行计时器！只通过 IPC 同步接收主窗口的 timer 状态。
 * 顶部栏可拖拽（-webkit-app-region: drag），按钮/内容区域为 no-drag。
 * 双击唤出主窗口通过手动检测实现，避免与 drag 区的系统双击最大化冲突。
 */
export function MiniLayout() {
  useIPC()
  useInitData()

  const lastClickTime = useRef(0)

  function handleOpenMain() {
    window.electronAPI?.openMainWindow()
  }

  function handleMouseEnter() {
    window.electronAPI?.miniMouseEnter()
  }

  function handleMouseLeave() {
    window.electronAPI?.miniMouseLeave()
  }

  /**
   * 手动检测双击（300ms 内连续两次 mousedown）
   * 不使用 onDoubleClick，因为在 drag 区域它会触发系统级最大化
   */
  const handleMouseDown = useCallback(() => {
    const now = Date.now()
    if (now - lastClickTime.current < 300) {
      handleOpenMain()
      lastClickTime.current = 0
    } else {
      lastClickTime.current = now
    }
  }, [])

  return (
    <div
      className="h-screen flex flex-col bg-[#f5f5f7] rounded-xl overflow-hidden select-none"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* 顶部拖拽栏 */}
      <div
        className="flex items-center justify-between px-3 pt-2 pb-0.5 shrink-0"
        style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
        onMouseDown={handleMouseDown}
      >
        <span className="text-[10px] text-gray-400 font-medium">番茄钟</span>
        <button
          onClick={handleOpenMain}
          className="w-5 h-5 rounded-md text-gray-400 hover:text-gray-700
                     hover:bg-black/5 transition-all text-[11px]
                     flex items-center justify-center"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
          title="打开主窗口"
        >
          ⬜
        </button>
      </div>

      {/* 计时器（不可拖拽，但支持双击唤出） */}
      <div onMouseDown={handleMouseDown}>
        <MiniTimer />
      </div>

      {/* 控制按钮 */}
      <div style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
        <MiniControls />
      </div>
    </div>
  )
}
