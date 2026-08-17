# Lumen Chat

Real-time chat and collaboration — midnight canvas, warm amber signal.

## Run locally

Lumen needs **two terminals**. From `lumen-chat/`:

### 1. Socket server

```bash
npm run server
```

Listens on `http://localhost:3001` (Express + Socket.IO). Health check: `GET /api/health`.

### 2. Vite app

```bash
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). The dev server proxies `/socket.io` and `/api` to the backend.

If the server is not running, the UI waits about two seconds, then falls back to **local demo mode**: you can still post messages, and a teammate replies after a second so the interface stays demoable.

## Workspace

After you enter a display name you get three channels — `general`, `design`, and `engineering` — plus an online-users rail and a typing indicator.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS v4
- Express + Socket.IO
- lucide-react
