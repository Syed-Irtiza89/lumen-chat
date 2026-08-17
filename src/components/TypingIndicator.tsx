type TypingIndicatorProps = {
  names: string[]
}

export function TypingIndicator({ names }: TypingIndicatorProps) {
  if (names.length === 0) return null

  const label =
    names.length === 1
      ? `${names[0]} is typing`
      : names.length === 2
        ? `${names[0]} and ${names[1]} are typing`
        : `${names[0]} and ${names.length - 1} others are typing`

  return (
    <div className="flex items-center gap-2 px-5 py-1.5 text-xs text-muted">
      <span className="flex items-end gap-0.5" aria-hidden>
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber [animation-delay:-0.28s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber [animation-delay:-0.14s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-amber" />
      </span>
      <span>{label}</span>
    </div>
  )
}
