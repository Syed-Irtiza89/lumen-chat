import { io, type Socket } from 'socket.io-client'

export type ChannelId = 'general' | 'design' | 'engineering'

export type ChannelMeta = {
  id: ChannelId
  label: string
  topic: string
}

export const CHANNELS: readonly ChannelMeta[] = [
  { id: 'general', label: 'general', topic: 'Company-wide pulse' },
  { id: 'design', label: 'design', topic: 'Pixels, prototypes, polish' },
  { id: 'engineering', label: 'engineering', topic: 'Builds, bugs, and deploys' },
]

export type ChatMessage = {
  id: string
  user: string
  text: string
  ts: number
  channel: ChannelId
}

export type PresenceUser = {
  id: string
  name: string
  channel?: ChannelId
}

export type TypingEvent = {
  user: string
  channel: ChannelId
  typing: boolean
}

export type ChatMode = 'live' | 'local'

export type ChatClient = {
  join: (username: string, channel: ChannelId) => void
  send: (text: string) => void
  setTyping: (typing: boolean) => void
  disconnect: () => void
}

type Handlers = {
  onMessage: (message: ChatMessage) => void
  onPresence: (users: PresenceUser[]) => void
  onTyping: (event: TypingEvent) => void
  onMode: (mode: ChatMode) => void
}

const CONNECT_TIMEOUT_MS = 2000
const LOCAL_REPLY_MS = 1000
const TEAMMATE: PresenceUser = { id: 'lumen-aria', name: 'Aria Chen', channel: 'design' }

const REPLIES = [
  'Noted — dropping a comment in a sec.',
  'Love this. Let’s keep it in this channel.',
  'I’ll mock that up after standup.',
  'Ship it. The amber on midnight looks sharp.',
  'Makes sense. I’ll ping you if I get stuck.',
] as const

function isChannelId(value: string): value is ChannelId {
  return value === 'general' || value === 'design' || value === 'engineering'
}

function pickReply(): string {
  const index = Math.floor(Math.random() * REPLIES.length)
  return REPLIES[index] ?? 'Noted — dropping a comment in a sec.'
}

export function createChatClient(handlers: Handlers): ChatClient {
  let mode: ChatMode = 'live'
  let username = ''
  let channel: ChannelId = 'general'
  let disposed = false
  let replyTimer: ReturnType<typeof setTimeout> | undefined
  let typingDelayTimer: ReturnType<typeof setTimeout> | undefined

  const socket: Socket = io({
    path: '/socket.io',
    transports: ['websocket', 'polling'],
    reconnection: false,
    timeout: CONNECT_TIMEOUT_MS,
  })

  const fallbackTimer = setTimeout(() => {
    if (disposed || socket.connected) return
    enterLocal()
  }, CONNECT_TIMEOUT_MS)

  function emitLocalPresence() {
    const self: PresenceUser = {
      id: 'self',
      name: username || 'You',
      channel,
    }
    handlers.onPresence(username ? [self, TEAMMATE] : [TEAMMATE])
  }

  function enterLocal() {
    if (disposed || mode === 'local') return
    mode = 'local'
    clearTimeout(fallbackTimer)
    socket.removeAllListeners()
    socket.disconnect()
    handlers.onMode('local')
    emitLocalPresence()
  }

  socket.on('connect', () => {
    if (disposed || mode === 'local') return
    clearTimeout(fallbackTimer)
    mode = 'live'
    handlers.onMode('live')
    if (username) socket.emit('join', { username, channel })
  })

  socket.on('message', (message: ChatMessage) => {
    if (!isChannelId(message.channel)) return
    handlers.onMessage(message)
  })

  socket.on('presence', (users: PresenceUser[]) => {
    handlers.onPresence(users)
  })

  socket.on('typing', (event: TypingEvent) => {
    if (!isChannelId(event.channel)) return
    handlers.onTyping(event)
  })

  return {
    join(nextUsername: string, nextChannel: ChannelId) {
      username = nextUsername
      channel = nextChannel
      if (mode === 'live' && socket.connected) {
        socket.emit('join', { username, channel })
        return
      }
      if (mode === 'local') emitLocalPresence()
    },
    send(text: string) {
      const trimmed = text.trim()
      if (!trimmed || !username) return

      if (mode === 'live' && socket.connected) {
        socket.emit('message', { text: trimmed, channel })
        return
      }

      handlers.onMessage({
        id: crypto.randomUUID(),
        user: username,
        text: trimmed,
        ts: Date.now(),
        channel,
      })

      if (typingDelayTimer) clearTimeout(typingDelayTimer)
      if (replyTimer) clearTimeout(replyTimer)

      typingDelayTimer = setTimeout(() => {
        handlers.onTyping({ user: TEAMMATE.name, channel, typing: true })
      }, 220)

      replyTimer = setTimeout(() => {
        handlers.onTyping({ user: TEAMMATE.name, channel, typing: false })
        handlers.onMessage({
          id: crypto.randomUUID(),
          user: TEAMMATE.name,
          text: pickReply(),
          ts: Date.now(),
          channel,
        })
      }, LOCAL_REPLY_MS)
    },
    setTyping(typing: boolean) {
      if (mode === 'live' && socket.connected) {
        socket.emit('typing', { channel, typing })
      }
    },
    disconnect() {
      disposed = true
      clearTimeout(fallbackTimer)
      if (typingDelayTimer) clearTimeout(typingDelayTimer)
      if (replyTimer) clearTimeout(replyTimer)
      socket.removeAllListeners()
      socket.disconnect()
    },
  }
}
