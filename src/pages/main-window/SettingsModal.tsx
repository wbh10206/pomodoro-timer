import { useState } from 'react'
import { useSettingsStore } from '@/stores/settingsStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

interface SettingsModalProps {
  open: boolean
  onClose: () => void
}

export function SettingsModal({ open, onClose }: SettingsModalProps) {
  const { config, setConfig, miniWindowMode, setMiniWindowMode } = useSettingsStore()

  const [workDuration, setWorkDuration] = useState(config.workDuration.toString())
  const [breakDuration, setBreakDuration] = useState(config.breakDuration.toString())
  const [longBreakDuration, setLongBreakDuration] = useState(config.longBreakDuration.toString())
  const [longBreakInterval, setLongBreakInterval] = useState(config.longBreakInterval.toString())

  if (!open) return null

  function handleSave() {
    setConfig({
      workDuration: parseInt(workDuration) || 25,
      breakDuration: parseInt(breakDuration) || 5,
      longBreakDuration: parseInt(longBreakDuration) || 15,
      longBreakInterval: parseInt(longBreakInterval) || 4,
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* 遮罩 */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={onClose} />

      {/* 弹窗 */}
      <div className="relative glass-panel p-6 w-80 animate-slide-up">
        <h3 className="text-base font-semibold text-gray-700 mb-4">设置</h3>

        <div className="space-y-3">
          <Input
            label="工作时长（分钟）"
            type="number"
            min="1"
            max="120"
            value={workDuration}
            onChange={(e) => setWorkDuration(e.target.value)}
          />
          <Input
            label="短休息时长（分钟）"
            type="number"
            min="1"
            max="60"
            value={breakDuration}
            onChange={(e) => setBreakDuration(e.target.value)}
          />
          <Input
            label="长休息时长（分钟）"
            type="number"
            min="1"
            max="60"
            value={longBreakDuration}
            onChange={(e) => setLongBreakDuration(e.target.value)}
          />
          <Input
            label="长休息间隔（番茄数）"
            type="number"
            min="1"
            max="12"
            value={longBreakInterval}
            onChange={(e) => setLongBreakInterval(e.target.value)}
          />

          {/* 小窗口模式 */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 px-1">小窗口模式</label>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={miniWindowMode === 'always-visible' ? 'primary' : 'secondary'}
                onClick={() => setMiniWindowMode('always-visible')}
              >
                常驻
              </Button>
              <Button
                size="sm"
                variant={miniWindowMode === 'hidden' ? 'primary' : 'secondary'}
                onClick={() => setMiniWindowMode('hidden')}
              >
                自动隐藏
              </Button>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-5">
          <Button variant="ghost" size="sm" onClick={onClose}>取消</Button>
          <Button size="sm" onClick={handleSave}>保存</Button>
        </div>
      </div>
    </div>
  )
}
