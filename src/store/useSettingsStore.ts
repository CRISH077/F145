import { create } from 'zustand'

export type ModelStatus = 'not-downloaded' | 'downloading' | 'ready' | 'error'
export type FontSize = 'small' | 'medium' | 'large'

interface SettingsState {
  modelStatus: ModelStatus
  downloadProgress: number // 0-100
  fontSize: FontSize
  setModelStatus: (status: ModelStatus) => void
  setDownloadProgress: (progress: number) => void
  setFontSize: (size: FontSize) => void
}

export const useSettingsStore = create<SettingsState>((set) => ({
  modelStatus: 'not-downloaded',
  downloadProgress: 0,
  fontSize: 'medium',
  setModelStatus: (modelStatus) => set({ modelStatus }),
  setDownloadProgress: (downloadProgress) => set({ downloadProgress }),
  setFontSize: (fontSize) => set({ fontSize }),
}))
