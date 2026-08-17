import { WifiOff } from 'lucide-react'

export function OfflineBanner() {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 border-b border-amber/20 bg-[#1a160c] px-4 py-2 text-[13px] text-amber"
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span>
        Live server unreachable — running in <strong className="font-semibold">local demo mode</strong>.
        Messages stay on this device; a teammate will still reply.
      </span>
    </div>
  )
}
