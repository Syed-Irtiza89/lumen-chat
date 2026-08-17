import cors from 'cors'
import express from 'express'
import { createServer } from 'node:http'
import { Server } from 'socket.io'

const PORT = 3001
const CHANNELS = new Set(['general', 'design', 'engineering'])

/** @typedef {{ id: string, name: string, channel: string }} PresenceUser */

const app = express()
app.use(cors())
app.use(express.json())

/** @type {Map<string, PresenceUser>} */
const users = new Map()

function snapshot() {
  return [...users.values()].map((user) => ({
    id: user.id,
    name: user.name,
    channel: user.channel,
  }))
}

function asChannel(value) {
  return CHANNELS.has(value) ? value : 'general'
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, users: users.size, channels: [...CHANNELS] })
})

const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: { origin: true, methods: ['GET', 'POST'] },
})

io.on('connection', (socket) => {
  socket.on('join', (payload) => {
    const username =
      typeof payload === 'string'
        ? payload.trim()
        : String(payload?.username ?? '').trim()
    if (!username) return

    const channel = asChannel(
      typeof payload === 'object' && payload ? payload.channel : undefined,
    )
    const prev = users.get(socket.id)
    if (prev?.channel) socket.leave(prev.channel)

    users.set(socket.id, {
      id: socket.id,
      name: username.slice(0, 32),
      channel,
    })
    socket.join(channel)
    io.emit('presence', snapshot())
  })

  socket.on('message', (payload) => {
    const user = users.get(socket.id)
    if (!user) return
    const text = String(payload?.text ?? '')
      .trim()
      .slice(0, 2000)
    if (!text) return
    const channel = asChannel(payload?.channel ?? user.channel)
    const message = {
      id: crypto.randomUUID(),
      user: user.name,
      text,
      ts: Date.now(),
      channel,
    }
    io.to(channel).emit('message', message)
  })

  socket.on('typing', (payload) => {
    const user = users.get(socket.id)
    if (!user) return
    const channel = asChannel(payload?.channel ?? user.channel)
    socket.to(channel).emit('typing', {
      user: user.name,
      channel,
      typing: Boolean(payload?.typing),
    })
  })

  socket.on('disconnect', () => {
    users.delete(socket.id)
    io.emit('presence', snapshot())
  })
})

httpServer.listen(PORT, () => {
  console.log(`Lumen Chat server listening on http://localhost:${PORT}`)
})
