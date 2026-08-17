import { type FormEvent, type KeyboardEvent, useState } from 'react'
import { Send } from 'lucide-react'
import type { ChannelId } from '../socket'

type ComposerProps = {
  channel: ChannelId
  onSend: (text: string) => void
  onTyping: (typing: boolean) => void
}

export function Composer({ channel, onSend, onTyping }: ComposerProps) {
  const [text, setText] = useState('')

  function submit() {
    const trimmed = text.trim()
    if (!trimmed) return
    onSend(trimmed)
    setText('')
    onTyping(false)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    submit()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <form onSubmit={handleSubmit} className="border-t border-line bg-panel px-4 py-3">
      <div className="flex items-end gap-2 rounded-xl border border-line bg-midnight px-3 py-2 focus-within:border-amber/50 focus-within:ring-2 focus-within:ring-amber/15">
        <textarea
          rows={1}
          value={text}
          onChange={(event) => {
            setText(event.target.value)
            onTyping(event.target.value.trim().length > 0)
          }}
          onBlur={() => onTyping(false)}
          onKeyDown={handleKeyDown}
          placeholder={`Message #${channel}`}
          className="max-h-32 min-h-[40px] flex-1 resize-none bg-transparent py-2 text-[14px] text-ink outline-none placeholder:text-muted/70"
        />
        <button
          type="submit"
          disabled={!text.trim()}
          aria-label="Send message"
          className="mb-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber text-midnight transition enabled:hover:brightness-105 disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-1.5 px-1 text-[11px] text-muted/80">Enter to send · Shift+Enter for a new line</p>
    </form>
  )
}
