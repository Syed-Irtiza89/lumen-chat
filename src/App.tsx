import { useEffect, useMemo, useRef, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { AppHeader } from './components/AppHeader'
import { ChannelList } from './components/ChannelList'
import { Composer } from './components/Composer'
import { MessageList } from './components/MessageList'
import { NameGate } from './components/NameGate'
import { OfflineBanner } from './components/OfflineBanner'
import { OnlineUsers } from './components/OnlineUsers'
import { TypingIndicator } from './components/TypingIndicator'
import {
  CHANNELS,
  createChatClient,
  type ChannelId,
  type ChatClient,
  type ChatMessage,
  type ChatMode,
  type PresenceUser,
} from './socket'

const EMPTY_UNREAD: Record<ChannelId, number> = {
  general: 0,
  design: 0,
  engineering: 0,
}

function App() {
  const [username, setUsername] = useState('')
  const [channel, setChannel] = useState<ChannelId>('general')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [unread, setUnread] = useState<Record<ChannelId, number>>(EMPTY_UNREAD)
  const [online, setOnline] = useState<PresenceUser[]>([])
  const [typing, setTyping] = useState<Partial<Record<ChannelId, string[]>>>({})
  const [mode, setMode] = useState<ChatMode>('live')

  const clientRef = useRef<ChatClient | null>(null)
  const usernameRef = useRef(username)
  const channelRef = useRef(channel)
  const typingTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())

  usernameRef.current = username
  channelRef.current = channel

  useEffect(() => {
    const client = createChatClient({
      onMode: setMode,
      onPresence: setOnline,
      onMessage: (message) => {
        setMessages((prev) => [...prev, message])
        setUnread((prev) => {
          if (message.channel === channelRef.current) return prev
          if (message.user === usernameRef.current) return prev
          return { ...prev, [message.channel]: (prev[message.channel] ?? 0) + 1 }
        })
      },
      onTyping: (event) => {
        if (event.user === usernameRef.current) return
        const key = `${event.channel}:${event.user}`
        const existing = typingTimers.current.get(key)
        if (existing) clearTimeout(existing)

        setTyping((prev) => {
          const names = new Set(prev[event.channel] ?? [])
          if (event.typing) names.add(event.user)
          else names.delete(event.user)
          return { ...prev, [event.channel]: [...names] }
        })

        if (event.typing) {
          typingTimers.current.set(
            key,
            setTimeout(() => {
              setTyping((prev) => {
                const names = (prev[event.channel] ?? []).filter((name) => name !== event.user)
                return { ...prev, [event.channel]: names }
              })
              typingTimers.current.delete(key)
            }, 2500),
          )
        } else {
          typingTimers.current.delete(key)
        }
      },
    })

    const timers = typingTimers.current
    clientRef.current = client
    return () => {
      client.disconnect()
      for (const timer of timers.values()) clearTimeout(timer)
      timers.clear()
    }
  }, [])

  useEffect(() => {
    if (!username) return
    clientRef.current?.join(username, channel)
  }, [username, channel])

  const activeChannel = useMemo(() => {
    const found = CHANNELS.find((item) => item.id === channel)
    return found ?? { id: 'general' as const, label: 'general', topic: 'Company-wide pulse' }
  }, [channel])
  const channelMessages = useMemo(
    () => messages.filter((message) => message.channel === channel),
    [messages, channel],
  )
  const typingNames = typing[channel] ?? []

  function handleEnter(name: string) {
    setUsername(name)
  }

  function handleSelect(next: ChannelId) {
    setChannel(next)
    setUnread((prev) => ({ ...prev, [next]: 0 }))
    clientRef.current?.setTyping(false)
  }

  function handleSend(text: string) {
    clientRef.current?.send(text)
  }

  function handleTyping(isTyping: boolean) {
    clientRef.current?.setTyping(isTyping)
  }

  if (!username) {
    return <NameGate onEnter={handleEnter} />
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-midnight text-ink">
      {mode === 'local' ? <OfflineBanner /> : null}
      <div className="flex min-h-0 flex-1">
        <aside className="flex w-[220px] shrink-0 flex-col border-r border-line bg-rail">
          <div className="flex items-center gap-2.5 border-b border-line px-4 py-3.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber shadow-[0_0_18px_rgba(245,185,66,0.35)]">
              <Sparkles className="h-3.5 w-3.5 text-midnight" />
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-amber">Lumen</p>
              <p className="text-[13px] font-semibold text-ink">Chat</p>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto py-3">
            <ChannelList
              channels={CHANNELS}
              active={channel}
              unread={unread}
              onSelect={handleSelect}
            />
          </div>
          <div className="border-t border-line px-4 py-3">
            <p className="truncate text-[12px] font-medium text-ink">{username}</p>
            <p className="text-[11px] text-muted">Signed in locally</p>
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col bg-panel">
          <AppHeader channel={activeChannel} mode={mode} selfName={username} />
          <MessageList channel={activeChannel} messages={channelMessages} selfName={username} />
          <TypingIndicator names={typingNames} />
          <Composer channel={channel} onSend={handleSend} onTyping={handleTyping} />
        </main>

        <OnlineUsers users={online} selfName={username} />
      </div>
    </div>
  )
}

export default App
