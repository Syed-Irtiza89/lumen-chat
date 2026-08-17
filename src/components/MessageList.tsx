import { useEffect, useRef } from 'react'
import { Hash } from 'lucide-react'
import type { ChannelMeta, ChatMessage } from '../socket'
import { MessageBubble } from './MessageBubble'

const GROUP_WINDOW_MS = 3 * 60 * 1000

type MessageListProps = {
  channel: ChannelMeta
  messages: ChatMessage[]
  selfName: string
}

export function MessageList({ channel, messages, selfName }: MessageListProps) {
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, channel.id])

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="border-b border-line px-6 pb-6 pt-8">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-bubble">
          <Hash className="h-6 w-6 text-amber" />
        </div>
        <h2 className="font-display text-2xl text-ink">#{channel.label}</h2>
        <p className="mt-1 text-sm text-muted">{channel.topic}</p>
      </div>

      {messages.length === 0 ? (
        <p className="px-6 py-10 text-sm text-muted">No messages in #{channel.label} yet. Light it up.</p>
      ) : (
        <div className="py-3">
          {messages.map((message, index) => {
            const prev = index > 0 ? messages[index - 1] : undefined
            const grouped = Boolean(
              prev &&
                prev.user === message.user &&
                message.ts - prev.ts < GROUP_WINDOW_MS,
            )
            return (
              <MessageBubble
                key={message.id}
                message={message}
                grouped={grouped}
                isOwn={message.user === selfName}
              />
            )
          })}
        </div>
      )}
      <div ref={endRef} />
    </div>
  )
}
