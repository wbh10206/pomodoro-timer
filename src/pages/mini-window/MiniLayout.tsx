import { MiniTimer } from './MiniTimer'
import { MiniControls } from './MiniControls'
import { useIPC, useInitData } from '@/hooks/useIPC'

/**
 * 小窗口布局
 * 不运行计时器！只通过 IPC 同步接收主窗口的 timer 状态。
 */
export function MiniLayout() {
  // IPC 同步（接收主窗口广播的状态）
  useIPC()
  // 加载持久化数据
  useInitData()

  function handleOpenMain() {
    window.electronAPI?.openMainWindow()
  }

  function handleMouseEnter() {
    window.electronAPI?.miniMouseEnter()
  }

  function handleMouseLeave() {
    window.electronAPI?.miniMouseLeave()
  }

  return (
    <div
      className="h-screen flex flex-col bg-[#f5f5f7] rounded-xl overflow-hidden"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onDoubleClick={handleOpenMain}
    >
      {/* 顶部栏：展开按钮 */}
      <div className="flex items-center justify-between px-3 pt-2 pb-0.5 shrink-0">
        <span className="text-[10px] text-gray-400 font-medium">番茄钟</span>
        <button
          onClick={handleOpenMain}
          className="w-5 h-5 rounded-md text-gray-400 hover:text-gray-700
                     hover:bg-black/5 transition-all text-[11px]
                     flex items-center justify-center"
          title="打开主窗口"
        >
          ⬜
        </button>
      </div>

      {/* 计时器 */}
      <MiniTimer />

      {/* 控制按钮 */}
      <MiniControls />
    </div>
  )
}
