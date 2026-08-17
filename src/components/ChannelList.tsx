import { Hash } from 'lucide-react'
import type { ChannelId, ChannelMeta } from '../socket'

type ChannelListProps = {
  channels: readonly ChannelMeta[]
  active: ChannelId
  unread: Record<ChannelId, number>
  onSelect: (id: ChannelId) => void
}

export function ChannelList({ channels, active, unread, onSelect }: ChannelListProps) {
  return (
    <nav aria-label="Channels" className="flex flex-col gap-0.5 px-2">
      <p className="px-2 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">
        Channels
      </p>
      {channels.map((channel) => {
        const isActive = channel.id === active
        const count = unread[channel.id] ?? 0
        const hasUnread = count > 0 && !isActive

        return (
          <button
            key={channel.id}
            type="button"
            onClick={() => onSelect(channel.id)}
            className={`group relative flex items-center gap-2 rounded-lg px-2.5 py-2 text-left transition ${
              isActive
                ? 'bg-amber-soft text-ink'
                : 'text-muted hover:bg-white/[0.04] hover:text-ink'
            }`}
          >
            {isActive ? (
              <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-full bg-amber" />
            ) : null}
            <Hash className={`h-3.5 w-3.5 ${isActive ? 'text-amber' : 'text-muted'}`} />
            <span className={`min-w-0 flex-1 truncate text-[13px] ${hasUnread ? 'font-semibold text-ink' : 'font-medium'}`}>
              {channel.label}
            </span>
            {hasUnread ? (
              <span className="rounded-full bg-amber px-1.5 py-0.5 text-[10px] font-bold leading-none text-midnight">
                {count > 9 ? '9+' : count}
              </span>
            ) : null}
          </button>
        )
      })}
    </nav>
  )
}
