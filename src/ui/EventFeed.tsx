import { useVillage } from '../state/villageStore'
import { EVENT_COLOR, TypedVillageEvent } from '../state/eventTaxonomy'
import { AGENT_BY_ID } from '../state/agents'

export function EventFeed() {
  const events = useVillage(s => s.events)

  return (
    <div className="h-[40%] min-h-[180px] overflow-y-auto">
      <div className="px-4 pt-3 pb-2 text-xs uppercase tracking-wider text-ink-400 sticky top-0 bg-ink-900/85 backdrop-blur-sm">
        Event Feed
      </div>
      {events.length === 0 && (
        <div className="px-4 py-6 text-xs text-ink-500 italic">No events yet…</div>
      )}
      <ul className="px-2 pb-3 space-y-0.5">
        {events.map(e => (
          <li
            key={e.id}
            className="px-2 py-1.5 text-xs flex items-baseline gap-2 hover:bg-ink-800/40 rounded"
          >
            <span
              className="inline-block w-1 h-3 rounded-sm shrink-0"
              style={{ background: EVENT_COLOR[e.event.type] }}
            />
            <span className="font-mono text-[10px] text-ink-500 shrink-0">
              {formatTime(e.ts)}
            </span>
            <span className="text-ink-200 truncate flex-1">
              {summary(e.event)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function formatTime(ts: number): string {
  const d = new Date(ts)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  const ss = String(d.getSeconds()).padStart(2, '0')
  return `${hh}:${mm}:${ss}`
}

function summary(e: TypedVillageEvent): string {
  const name = (id: string) => AGENT_BY_ID[id]?.name.split(' ')[0] ?? id
  switch (e.type) {
    case 'session.start':            return `${name(e.agentId)} arrived`
    case 'session.end':              return `${name(e.agentId)} signed off`
    case 'task.start':               return `${name(e.agentId)} started: ${e.taskLabel}`
    case 'task.complete':            return `${name(e.agentId)} ✓ ${e.taskLabel}`
    case 'task.blocked':             return `${name(e.agentId)} blocked: ${e.reason}`
    case 'task.handoff':             return `${name(e.agentId)} → ${name(e.toId)}: ${e.taskLabel}`
    case 'agent.thinking':           return `${name(e.agentId)} thinking…`
    case 'tool.call_started':        return `${name(e.agentId)} tool: ${e.tool}`
    case 'agent.requests_help':      return `${name(e.agentId)} → ${name(e.toId)} (help: ${e.topic})`
    case 'agent.collab_session':     return `Collab: ${e.agentIds.map(name).join(' + ')}`
    case 'agent.overwhelmed':        return `${name(e.agentId)} overwhelmed`
    case 'agent.rate_limited':       return `${name(e.agentId)} rate-limited`
    case 'agent.cost_threshold_hit': return `${name(e.agentId)} cost: $${e.amount}`
    case 'agent.human_input_required': return `${name(e.agentId)} needs you: ${e.prompt}`
    case 'agent.on_break':           return `${name(e.agentId)} → break room`
    case 'agent.joke':               return `${name(e.agentId)}: "${e.text}"`
  }
}
