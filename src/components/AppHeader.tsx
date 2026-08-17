import { Hash } from 'lucide-react'
import type { ChannelMeta, ChatMode } from '../socket'

type AppHeaderProps = {
  channel: ChannelMeta
  mode: ChatMode
  selfName: string
}

export function AppHeader({ channel, mode, selfName }: AppHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-line bg-panel px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <Hash className="h-4 w-4 text-amber" />
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-ink">{channel.label}</h1>
          <p className="hidden truncate text-[11px] text-muted sm:block">{channel.topic}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${
            mode === 'live'
              ? 'border-amber/30 bg-amber-soft text-amber'
              : 'border-line bg-bubble text-muted'
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${mode === 'live' ? 'animate-pulse bg-amber' : 'bg-muted'}`} />
          {mode === 'live' ? 'Live' : 'Local'}
        </span>
        <span className="hidden text-[13px] text-muted sm:inline">{selfName}</span>
      </div>
    </header>
  )
}