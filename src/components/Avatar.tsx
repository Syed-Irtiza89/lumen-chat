import type { CSSProperties } from 'react'

const PALETTE = ['#f5b942', '#e07a5f', '#7eb6a0', '#6d9dc5', '#c9ada7', '#d4a373'] as const

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  const first = parts[0]?.[0] ?? '?'
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0] : parts[0]?.[1]
  return `${first}${last ?? ''}`.toUpperCase()
}

function tone(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i += 1) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return PALETTE[Math.abs(hash) % PALETTE.length] ?? PALETTE[0]
}

type AvatarProps = {
  name: string
  size?: 'sm' | 'md'
}

export function Avatar({ name, size = 'md' }: AvatarProps) {
  const dim = size === 'sm' ? 'h-7 w-7 text-[10px]' : 'h-9 w-9 text-[11px]'
  const style: CSSProperties = { backgroundColor: tone(name) }

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-[10px] font-semibold tracking-wide text-midnight shadow-[inset_0_0_0_1px_rgba(0,0,0,0.25)] ${dim}`}
      style={style}
      aria-hidden
    >
      {initials(name)}
    </div>
  )
}
