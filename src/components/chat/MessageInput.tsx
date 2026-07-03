import { useState } from 'react'
import { Paperclip, ArrowUp } from 'lucide-react'

interface MessageInputProps {
  onSend: (text: string) => void
  onAttach?: () => void
}

export default function MessageInput({ onSend, onAttach }: MessageInputProps) {
  const [text, setText] = useState('')

  const handleSend = () => {
    if (!text.trim()) return
    onSend(text.trim())
    setText('')
  }

  return (
    <div className="flex items-center gap-2 px-4 py-3">
      <button
        onClick={onAttach}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-card text-primary"
        aria-label="Attach"
      >
        <Paperclip size={18} strokeWidth={1.75} />
      </button>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
        placeholder="Message KISU..."
        className="flex-1 rounded-full bg-card px-4 py-3 text-sm text-primary placeholder:text-muted outline-none"
      />
      <button
        onClick={handleSend}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-black"
        aria-label="Send"
      >
        <ArrowUp size={18} strokeWidth={2} />
      </button>
    </div>
  )
}
