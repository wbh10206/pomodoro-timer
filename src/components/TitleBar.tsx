interface TitleBarProps {
  title?: string
  showMinimize?: boolean
  showClose?: boolean
  onQuit?: () => void
}

export function TitleBar({
  title = '番茄钟',
  showMinimize = true,
  showClose = true,
  onQuit,
}: TitleBarProps) {
  return (
    <div className="titlebar-drag flex items-center justify-between h-10 px-4 shrink-0">
      {/* 左侧：窗口控制按钮（苹果风格交通灯） */}
      <div className="titlebar-no-drag flex items-center gap-2">
        {showClose && (
          <button
            onClick={() => window.electronAPI?.closeWindow()}
            className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-600 transition-colors
                       flex items-center justify-center group"
            aria-label="关闭"
          >
            <span className="text-[8px] text-red-900 opacity-0 group-hover:opacity-100">×</span>
          </button>
        )}
        {showMinimize && (
          <button
            onClick={() => window.electronAPI?.minimizeWindow()}
            className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-600 transition-colors
                       flex items-center justify-center group"
            aria-label="最小化"
          >
            <span className="text-[8px] text-yellow-900 opacity-0 group-hover:opacity-100">−</span>
          </button>
        )}
        <div className="w-3 h-3 rounded-full bg-green-500 opacity-50" />
      </div>

      {/* 中间：标题 */}
      <span className="text-xs font-medium text-gray-400">{title}</span>

      {/* 右侧：退出按钮 */}
      <div className="titlebar-no-drag flex items-center gap-2">
        {onQuit && (
          <button
            onClick={onQuit}
            className="px-2 py-0.5 rounded-md text-[11px] text-gray-400
                       hover:text-red-500 hover:bg-red-50 transition-all"
            title="退出应用"
          >
            退出
          </button>
        )}
      </div>
    </div>
  )
}
