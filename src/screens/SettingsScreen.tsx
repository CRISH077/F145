import { ChevronRight, Cpu, Moon, Type, Trash2, Download, Info } from 'lucide-react'
import { useSettingsStore } from '../store/useSettingsStore'
import { clearAllData } from '../lib/db'
import BottomNav from '../components/layout/BottomNav'

export default function SettingsScreen() {
  const { modelStatus, downloadProgress, fontSize } = useSettingsStore()

  const handleClearChats = async () => {
    if (confirm('Delete all chats? This cannot be undone.')) {
      await clearAllData()
    }
  }

  return (
    <div className="flex h-full flex-col bg-black">
      <header className="flex items-center justify-center px-4 py-4">
        <h1 className="tracking-widest text-sm font-semibold text-primary">
          Settings
        </h1>
      </header>

      <div className="no-scrollbar flex-1 space-y-6 overflow-y-auto px-4 pb-4">
        <section>
          <p className="mb-2 text-xs uppercase tracking-wide text-muted">Model</p>
          <div className="flex items-center justify-between rounded-xl bg-card px-4 py-3">
            <div className="flex items-center gap-3">
              <Cpu size={18} className="text-primary" strokeWidth={1.75} />
              <div>
                <p className="text-sm text-primary">SmolVLM2-500M</p>
                <p className="text-xs text-muted">Model size: ~500 MB</p>
              </div>
            </div>
            <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-black">
              {modelStatus === 'ready' ? 'Active' : modelStatus}
            </span>
          </div>
          {modelStatus === 'downloading' && (
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-border">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${downloadProgress}%` }}
              />
            </div>
          )}
        </section>

        <section>
          <p className="mb-2 text-xs uppercase tracking-wide text-muted">Appearance</p>
          <div className="divide-y divide-border rounded-xl bg-card">
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3 text-primary">
                <Moon size={18} strokeWidth={1.75} />
                <span className="text-sm">Theme</span>
              </div>
              <span className="text-sm text-muted">Dark</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3 text-primary">
                <Type size={18} strokeWidth={1.75} />
                <span className="text-sm">Font Size</span>
              </div>
              <span className="text-sm capitalize text-muted">{fontSize}</span>
            </div>
          </div>
        </section>

        <section>
          <p className="mb-2 text-xs uppercase tracking-wide text-muted">Data</p>
          <div className="divide-y divide-border rounded-xl bg-card">
            <button
              onClick={handleClearChats}
              className="flex w-full items-center justify-between px-4 py-3"
            >
              <div className="flex items-center gap-3 text-primary">
                <Trash2 size={18} strokeWidth={1.75} />
                <span className="text-sm">Clear Chats</span>
              </div>
              <ChevronRight size={16} className="text-muted" />
            </button>
            <button className="flex w-full items-center justify-between px-4 py-3">
              <div className="flex items-center gap-3 text-primary">
                <Download size={18} strokeWidth={1.75} />
                <span className="text-sm">Export Chats</span>
              </div>
              <ChevronRight size={16} className="text-muted" />
            </button>
          </div>
        </section>

        <section>
          <p className="mb-2 text-xs uppercase tracking-wide text-muted">About</p>
          <div className="flex items-start gap-3 rounded-xl bg-card px-4 py-3">
            <Info size={18} className="mt-0.5 text-primary" strokeWidth={1.75} />
            <div>
              <p className="text-sm text-primary">100% Offline</p>
              <p className="text-xs text-muted">
                KISU works offline. No internet connection is required.
              </p>
            </div>
          </div>
        </section>
      </div>

      <BottomNav />
    </div>
  )
}
