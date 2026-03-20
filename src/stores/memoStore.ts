import { create } from 'zustand'
import type { Memo } from '@/types/memo'

interface MemoState {
  memos: Memo[]
  addMemo: (content: string, deadline?: string) => void
  removeMemo: (id: string) => void
  updateMemo: (id: string, updates: Partial<Pick<Memo, 'content' | 'deadline'>>) => void
  loadFromStore: () => Promise<void>
  syncToStore: () => void
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

export const useMemoStore = create<MemoState>((set, get) => ({
  memos: [],

  addMemo: (content, deadline) => {
    const newMemo: Memo = {
      id: generateId(),
      content,
      deadline,
      createdAt: new Date().toISOString(),
    }
    set({ memos: [...get().memos, newMemo] })
    get().syncToStore()
  },

  removeMemo: (id) => {
    set({ memos: get().memos.filter((m) => m.id !== id) })
    get().syncToStore()
  },

  updateMemo: (id, updates) => {
    set({
      memos: get().memos.map((m) =>
        m.id === id ? { ...m, ...updates } : m
      ),
    })
    get().syncToStore()
  },

  loadFromStore: async () => {
    const memos = await window.electronAPI?.storeGet('memos')
    if (memos) set({ memos: memos as Memo[] })
  },

  syncToStore: () => {
    const { memos } = get()
    window.electronAPI?.storeSet('memos', memos)
    window.electronAPI?.sendStateUpdate({
      type: 'memos',
      payload: memos,
    })
  },
}))
