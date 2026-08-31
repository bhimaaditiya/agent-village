import { useVillage } from '../state/villageStore'
import { AGENTS } from '../state/agents'
import { ROOM_BY_ID } from '../state/rooms'

const STATE_LABEL: Record<string, { label: string; color: string }> = {
  idle:            { label: 'Idle',         color: 'text-ink-300' },
  working:         { label: 'Working',      color: 'text-accent-good' },
  walking:         { label: 'Walking',      color: 'text-accent-info' },
  blocked:         { label: 'Blocked',      color: 'text-amber-300' },
  collaborating:   { label: 'Collaborating',color: 'text-accent-collab' },
  on_break:        { label: 'On Break',     color: 'text-accent-break' },
  awaiting_human:  { label: 'Needs Human',  color: 'text-accent-urgent' },
  overwhelmed:     { label: 'Overwhelmed',  color: 'text-accent-urgent' },
  rate_limited:    { label: 'Rate-Limited', color: 'text-accent-urgent' },
  offline:         { label: 'Offline',      color: 'text-ink-500' },
}

export function AgentRoster() {
  return (
    <div className="flex-1 min-h-0 overflow-y-auto border-b border-ink-700">
      <div className="px-4 pt-3 pb-2 text-xs uppercase tracking-wider text-ink-400 sticky top-0 bg-ink-900/85 backdrop-blur-sm">
        Roster · {AGENTS.length}
      </div>
      <ul className="px-2 pb-2 space-y-1">
        {AGENTS.map(a => (
          <AgentRow key={a.id} agentId={a.id} />
        ))}
      </ul>
    </div>
  )
}

function AgentRow({ agentId }: { agentId: string }) {
  const def = useVillage(s => s.agents[agentId])
  const agentDef = AGENTS.find(a => a.id === agentId)!
  const room = ROOM_BY_ID[def?.currentWaypoint] ?? ROOM_BY_ID[agentDef.roomId]
  const stateMeta = STATE_LABEL[def?.fsmState] ?? STATE_LABEL.idle

  return (
    <li className="px-2 py-2 rounded-md hover:bg-ink-800/60 flex items-center gap-3">
      <span
        className="inline-block w-3 h-3 rounded-full shrink-0"
        style={{ background: agentDef.look.shirt }}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-sm font-medium text-ink-100 truncate">{agentDef.name}</span>
          <span className={`text-[10px] uppercase tracking-wider ${stateMeta.color}`}>
            {stateMeta.label}
          </span>
        </div>
        <div className="text-[11px] text-ink-400 truncate">
          {room?.label ?? '—'}
        </div>
      </div>
    </li>
  )
}
