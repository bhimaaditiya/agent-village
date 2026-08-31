import { TypedVillageEvent, TOOL_EMOJI } from '../state/eventTaxonomy'
import { useVillage } from '../state/villageStore'
import { AGENT_BY_ID } from '../state/agents'

/**
 * Translate an event into store mutations.
 * Called once per adapter event. Always pushes the event to the store
 * first (for sidebar feed), then dispatches behavior side-effects.
 */
export function dispatchEvent(event: TypedVillageEvent) {
  const store = useVillage.getState()
  store.pushEvent(event)

  switch (event.type) {
    case 'session.start': {
      // Spawn already happens at home desk; emit a brief 👋 to mark arrival.
      store.setFsmState(event.agentId, 'idle')
      store.emitBubble({
        agentId: event.agentId,
        emoji: '👋',
        ttl: 2500,
        priority: 'low',
      })
      break
    }

    case 'session.end': {
      store.setFsmState(event.agentId, 'offline')
      store.emitBubble({
        agentId: event.agentId,
        emoji: '👋',
        text: 'signing off',
        ttl: 4000,
        priority: 'normal',
      })
      store.walkTo(event.agentId, 'frontdoor')
      break
    }

    case 'task.start': {
      store.setFsmState(event.agentId, 'working')
      // Send agent back to their home desk if not already there
      const def = AGENT_BY_ID[event.agentId]
      if (def && store.agents[event.agentId].currentWaypoint !== def.roomId) {
        store.walkTo(event.agentId, def.roomId)
      }
      break
    }

    case 'task.complete': {
      store.setFsmState(event.agentId, 'idle')
      store.emitBubble({
        agentId: event.agentId,
        emoji: '✅',
        text: event.taskLabel,
        ttl: 4500,
        priority: 'normal',
      })
      break
    }

    case 'task.blocked': {
      store.setFsmState(event.agentId, 'blocked')
      store.emitBubble({
        agentId: event.agentId,
        emoji: '❓',
        text: event.reason,
        ttl: 5500,
        priority: 'normal',
      })
      break
    }

    case 'task.handoff': {
      // Source walks to recipient's room; emits 📤 bubble
      const target = AGENT_BY_ID[event.toId]
      if (!target) break
      store.emitBubble({
        agentId: event.agentId,
        emoji: '📤',
        text: `→ ${target.name.split(' ')[0]}`,
        ttl: 4500,
        priority: 'normal',
      })
      store.walkTo(event.agentId, target.roomId)
      scheduleReturnHome(event.agentId, 9000)
      break
    }

    case 'agent.thinking': {
      store.emitBubble({
        agentId: event.agentId,
        emoji: '💭',
        ttl: 1800,
        priority: 'low',
      })
      break
    }

    case 'tool.call_started': {
      // Try exact match, then substring match against keys, then default
      let emoji = TOOL_EMOJI[event.tool]
      if (!emoji || emoji === TOOL_EMOJI.default) {
        for (const [key, val] of Object.entries(TOOL_EMOJI)) {
          if (key !== 'default' && event.tool.toLowerCase().includes(key.toLowerCase())) {
            emoji = val
            break
          }
        }
      }
      if (!emoji) emoji = TOOL_EMOJI.default
      store.emitBubble({
        agentId: event.agentId,
        emoji,
        text: event.tool,
        ttl: 2200,
        priority: 'low',
      })
      break
    }

    case 'agent.requests_help': {
      const target = AGENT_BY_ID[event.toId]
      if (!target) break
      store.setFsmState(event.agentId, 'walking')
      store.setFsmState(event.toId, 'walking')
      // Both walk to Collab Room
      store.walkTo(event.agentId, 'collab')
      store.walkTo(event.toId, 'collab')
      store.emitBubble({
        agentId: event.agentId,
        emoji: '💬',
        text: `help: ${event.topic}`,
        ttl: 5000,
        priority: 'high',
      })
      // After delay, mark collab and schedule return-home for both
      setTimeout(() => {
        useVillage.getState().setFsmState(event.agentId, 'collaborating')
        useVillage.getState().setFsmState(event.toId, 'collaborating')
      }, 5000)
      scheduleReturnHome(event.agentId, 17000)
      scheduleReturnHome(event.toId, 17000)
      break
    }

    case 'agent.collab_session': {
      // Visual ambience; bubbles for the participants
      event.agentIds.forEach(id => {
        store.emitBubble({
          agentId: id,
          emoji: '🤝',
          ttl: 3500,
          priority: 'low',
        })
      })
      break
    }

    case 'agent.overwhelmed': {
      store.setFsmState(event.agentId, 'overwhelmed')
      store.emitBubble({
        agentId: event.agentId,
        emoji: '🌀',
        text: 'overwhelmed',
        ttl: 5000,
        priority: 'high',
      })
      setTimeout(() => useVillage.getState().setFsmState(event.agentId, 'working'), 6000)
      break
    }

    case 'agent.rate_limited': {
      store.setFsmState(event.agentId, 'rate_limited')
      store.emitBubble({
        agentId: event.agentId,
        emoji: '⚠️',
        text: 'rate-limited',
        ttl: 5500,
        priority: 'high',
      })
      setTimeout(() => useVillage.getState().setFsmState(event.agentId, 'working'), 6000)
      break
    }

    case 'agent.cost_threshold_hit': {
      store.emitBubble({
        agentId: event.agentId,
        emoji: '💸',
        text: `$${event.amount}`,
        ttl: 4500,
        priority: 'normal',
      })
      break
    }

    case 'agent.human_input_required': {
      store.setFsmState(event.agentId, 'awaiting_human')
      store.walkTo(event.agentId, 'reception')
      store.emitBubble({
        agentId: event.agentId,
        emoji: '🙋',
        text: event.prompt,
        ttl: 8000,
        priority: 'urgent',
      })
      scheduleReturnHome(event.agentId, 9000)
      break
    }

    case 'agent.on_break': {
      store.setFsmState(event.agentId, 'on_break')
      store.walkTo(event.agentId, 'break')
      store.emitBubble({
        agentId: event.agentId,
        emoji: '☕',
        ttl: 3000,
        priority: 'low',
      })
      scheduleReturnHome(event.agentId, 14000)
      break
    }

    case 'agent.joke': {
      store.emitBubble({
        agentId: event.agentId,
        emoji: '😄',
        text: event.text,
        ttl: 8000,
        priority: 'normal',
      })
      break
    }
  }
}

/** Schedule an agent to walk back to their home room after a delay. */
function scheduleReturnHome(agentId: string, delayMs: number) {
  setTimeout(() => {
    const def = AGENT_BY_ID[agentId]
    if (!def) return
    const store = useVillage.getState()
    const agent = store.agents[agentId]
    if (!agent) return
    if (agent.currentWaypoint === def.roomId) return // already home
    store.walkTo(agentId, def.roomId)
    setTimeout(() => useVillage.getState().setFsmState(agentId, 'working'), 1500)
  }, delayMs)
}
