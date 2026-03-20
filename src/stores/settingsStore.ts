import { create } from 'zustand'
import type { TimerConfig } from '@/types/timer'

interface SettingsState {
  config: TimerConfig
  miniWindowMode: 'hidden' | 'always-visible'
  setConfig: (config: Partial<TimerConfig>) => void
  setMiniWindowMode: (mode: 'hidden' | 'always-visible') => void
  loadFromStore: () => Promise<void>
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  config: {
    workDuration: 25,
    breakDuration: 5,
    longBreakDuration: 15,
    longBreakInterval: 4,
  },
  miniWindowMode: 'always-visible',

  setConfig: (partial) => {
    const newConfig = { ...get().config, ...partial }
    set({ config: newConfig })
    window.electronAPI?.storeSet('settings', newConfig)
    // 同步到其他窗口
    window.electronAPI?.sendStateUpdate({
      type: 'settings',
      payload: newConfig,
    })
  },

  setMiniWindowMode: (mode) => {
    set({ miniWindowMode: mode })
    window.electronAPI?.toggleMiniMode(mode)
  },

  loadFromStore: async () => {
    const settings = await window.electronAPI?.storeGet('settings')
    const miniMode = await window.electronAPI?.storeGet('miniWindowMode')
    if (settings) set({ config: settings as TimerConfig })
    if (miniMode) set({ miniWindowMode: miniMode as 'hidden' | 'always-visible' })
  },
}))
