import { type FormEvent, useState } from 'react'
import { ArrowRight } from 'lucide-react'

type NameGateProps = {
  onEnter: (name: string) => void
}

export function NameGate({ onEnter }: NameGateProps) {
  const [name, setName] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) return
    onEnter(trimmed.slice(0, 32))
  }

  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-midnight px-6">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(245,185,66,0.14),_transparent_42%),radial-gradient(ellipse_at_bottom_right,_rgba(109,157,197,0.08),_transparent_40%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:48px_48px]" />

      <div className="relative w-full max-w-md">
        <div className="mb-10 flex flex-col items-center text-center">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber shadow-[0_0_40px_rgba(245,185,66,0.45)]">
            <span className="block h-3.5 w-3.5 rotate-45 rounded-[3px] bg-midnight" />
          </div>
          <p className="font-display text-[42px] leading-none tracking-tight text-ink">Lumen</p>
          <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.32em] text-amber">
            Chat &amp; collaboration
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            A midnight workspace with a warm signal. Pick a display name to join the room.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-line bg-panel/80 p-5 shadow-[0_24px_80px_rgba(0,0,0,0.45)] backdrop-blur"
        >
          <label htmlFor="display-name" className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">
            Display name
          </label>
          <input
            id="display-name"
            autoFocus
            maxLength={32}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Sam Okonkwo"
            className="mt-2 w-full rounded-xl border border-line bg-midnight px-3.5 py-3 text-[15px] text-ink outline-none placeholder:text-muted/60 focus:border-amber/70 focus:ring-2 focus:ring-amber/20"
          />
          <button
            type="submit"
            disabled={!name.trim()}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-amber px-4 py-3 text-sm font-semibold text-midnight transition enabled:hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Enter workspace
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  )
}
