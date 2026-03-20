import { useTimerStore } from '@/stores/timerStore'
import { Button } from '@/components/ui/Button'

/**
 * 小窗口控制按钮
 */
export function MiniControls() {
  const timerState = useTimerStore((s) => s.state)
  const start = useTimerStore((s) => s.start)
  const pause = useTimerStore((s) => s.pause)
  const resume = useTimerStore((s) => s.resume)
  const interrupt = useTimerStore((s) => s.interrupt)
  const confirmTransition = useTimerStore((s) => s.confirmTransition)

  return (
    <div className="flex items-center justify-center gap-1.5 py-1">
      {timerState.status === 'stopped' && (
        <Button size="sm" onClick={() => start()}>
          开始
        </Button>
      )}
      {timerState.status === 'running' && (
        <>
          <Button size="sm" variant="secondary" onClick={() => pause()}>
            暂停
          </Button>
          {timerState.phase === 'work' && (
            <Button size="sm" variant="danger" onClick={() => interrupt()}>
              打断
            </Button>
          )}
        </>
      )}
      {timerState.status === 'paused' && (
        <Button size="sm" onClick={() => resume()}>
          继续
        </Button>
      )}
      {timerState.status === 'waiting-confirm' && (
        <Button size="sm" onClick={() => confirmTransition()}>
          确认
        </Button>
      )}
    </div>
  )
}
