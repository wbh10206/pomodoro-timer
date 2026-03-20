interface TomatoIconProps {
  /** 打断次数，为 0 则不显示数字 */
  interruptions?: number
  className?: string
}

/**
 * 番茄图标
 * 完成一个番茄显示一个红色番茄，若被打断则内部显示打断次数
 */
export function TomatoIcon({ interruptions = 0, className = '' }: TomatoIconProps) {
  return (
    <span className={`tomato-icon relative ${className}`} title={interruptions > 0 ? `打断 ${interruptions} 次` : '完成'}>
      <span className="text-base">🍅</span>
      {interruptions > 0 && (
        <span className="absolute -top-1 -right-1.5 bg-white rounded-full w-3.5 h-3.5
                         flex items-center justify-center text-[9px] font-bold text-red-600
                         shadow-sm border border-red-200">
          {interruptions}
        </span>
      )}
    </span>
  )
}
