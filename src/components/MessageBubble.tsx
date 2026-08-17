import type { ChatMessage } from '../socket'
import { Avatar } from './Avatar'

type MessageBubbleProps = {
  message: ChatMessage
  grouped: boolean
  isOwn: boolean
}

function formatTime(ts: number): string {
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ts))
}

export function MessageBubble({ message, grouped, isOwn }: MessageBubbleProps) {
  if (grouped) {
    return (
      <div className={`flex gap-3 px-5 py-0.5 ${isOwn ? 'flex-row-reverse' : ''}`}>
        <div className="w-9 shrink-0" />
        <p
          className={`max-w-[min(72%,42rem)] rounded-2xl px-3.5 py-2 text-[14px] leading-relaxed ${
            isOwn
              ? 'rounded-tr-md bg-bubble-own text-ink'
              : 'rounded-tl-md bg-bubble text-ink'
          }`}
        >
          {message.text}
        </p>
      </div>
    )
  }

  return (
    <div className={`mt-3 flex gap-3 px-5 py-1 ${isOwn ? 'flex-row-reverse' : ''}`}>
      <Avatar name={message.user} />
      <div className={`min-w-0 max-w-[min(72%,42rem)] ${isOwn ? 'items-end text-right' : ''}`}>
        <div className={`mb-1 flex items-baseline gap-2 ${isOwn ? 'flex-row-reverse' : ''}`}>
          <span className="text-[13px] font-semibold text-ink">{message.user}</span>
          <time className="text-[11px] text-muted" dateTime={new Date(message.ts).toISOString()}>
            {formatTime(message.ts)}
          </time>
        </div>
        <p
          className={`rounded-2xl px-3.5 py-2 text-left text-[14px] leading-relaxed ${
            isOwn
              ? 'rounded-tr-md bg-bubble-own text-ink shadow-[0_0_0_1px_rgba(245,185,66,0.16)]'
              : 'rounded-tl-md bg-bubble text-ink'
          }`}
        >
          {message.text}
        </p>
      </div>
    </div>
  )
}
