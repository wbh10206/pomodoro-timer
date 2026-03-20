import { useEffect, useRef } from 'react'
import { useTimerStore } from '@/stores/timerStore'

/**
 * 番茄钟倒计时 Hook
 * 只应在主窗口使用！小窗口通过 IPC 同步获取状态。
 */
export function useTimer() {
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const status = useTimerStore((s) => s.state.status)
  const tick = useTimerStore((s) => s.tick)

  useEffect(() => {
    if (status === 'running') {
      intervalRef.current = setInterval(() => {
        tick()
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [status, tick])
}
