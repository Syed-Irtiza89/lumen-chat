import { Radio } from 'lucide-react'
import type { PresenceUser } from '../socket'
import { Avatar } from './Avatar'

type OnlineUsersProps = {
  users: PresenceUser[]
  selfName: string
}

export function OnlineUsers({ users, selfName }: OnlineUsersProps) {
  return (
    <aside className="hidden w-[240px] shrink-0 flex-col border-l border-line bg-rail lg:flex">
      <div className="flex items-center gap-2 border-b border-line px-4 py-3.5">
        <Radio className="h-3.5 w-3.5 text-amber" />
        <h2 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-muted">
          Online · {users.length}
        </h2>
      </div>
      <ul className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-2">
        {users.map((user) => {
          const isSelf = user.name === selfName
          return (
            <li
              key={user.id}
              className="flex items-center gap-2.5 rounded-lg px-2 py-2 hover:bg-white/[0.03]"
            >
              <div className="relative">
                <Avatar name={user.name} size="sm" />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-rail bg-amber" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-ink">
                  {user.name}
                  {isSelf ? <span className="ml-1 text-[11px] font-normal text-muted">you</span> : null}
                </p>
                {user.channel ? (
                  <p className="truncate text-[11px] text-muted">#{user.channel}</p>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}
