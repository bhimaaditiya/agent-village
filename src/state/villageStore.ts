import { create } from 'zustand'
import { AGENTS, AGENT_BY_ID } from './agents'
import { findPath } from './waypoints'
import { TypedVillageEvent } from './eventTaxonomy'

export type AgentFSMState =
  | 'idle'
  | 'working'
  | 'walking'
  | 'blocked'
  | 'collaborating'
  | 'on_break'
  | 'awaiting_human'
  | 'overwhelmed'
  | 'rate_limited'
  | 'offline'

export interface AgentRuntime {
  id: string
  fsmState: AgentFSMState
  walkPath: string[]
  currentWaypoint: string
  lastEventAt: number
  lastEventType?: string
}

export interface StoredEvent {
  id: string
  ts: number
  event: TypedVillageEvent
}

export interface SpeechBubble {
  id: string
  agentId: string
  emoji?: string
  text?: string
  ts: number
  ttl: number
  priority: 'low' | 'normal' | 'high' | 'urgent'
}

interface VillageStore {
  agents: Record<string, AgentRuntime>
  events: StoredEvent[]
  bubbles: SpeechBubble[]
  adapterName: string
  adapterConnected: boolean

  walkTo: (agentId: string, destWaypoint: string) => void
  arrivedAtWaypoint: (agentId: string) => void
  setFsmState: (agentId: string, state: AgentFSMState) => void
  pushEvent: (e: TypedVillageEvent) => void
  emitBubble: (b: Omit<SpeechBubble, 'id' | 'ts'>) => void
  dismissBubble: (id: string) => void
  setAdapter: (name: string, connected: boolean) => void
}

const initialAgentRuntime = (agentId: string): AgentRuntime => ({
  id: agentId,
  fsmState: 'idle',
  walkPath: [],
  currentWaypoint: AGENT_BY_ID[agentId].roomId,
  lastEventAt: 0,
})

let nextEventId = 1
let nextBubbleId = 1

export const useVillage = create<VillageStore>((set, get) => ({
  agents: Object.fromEntries(AGENTS.map(a => [a.id, initialAgentRuntime(a.id)])),
  events: [],
  bubbles: [],
  adapterName: 'none',
  adapterConnected: false,

  walkTo: (agentId, destWaypoint) => {
    const state = get()
    const agent = state.agents[agentId]
    if (!agent) return
    const path = findPath(agent.currentWaypoint, destWaypoint)
    if (path.length === 0) return
    const walkPath = path.slice(1)
    if (walkPath.length === 0) return
    set({
      agents: {
        ...state.agents,
        [agentId]: { ...agent, walkPath, fsmState: 'walking' },
      },
    })
  },

  arrivedAtWaypoint: (agentId) => {
    const state = get()
    const agent = state.agents[agentId]
    if (!agent || agent.walkPath.length === 0) return
    const [arrived, ...rest] = agent.walkPath
    set({
      agents: {
        ...state.agents,
        [agentId]: {
          ...agent,
          currentWaypoint: arrived,
          walkPath: rest,
          fsmState: rest.length === 0 ? 'idle' : 'walking',
        },
      },
    })
  },

  setFsmState: (agentId, fsmState) => {
    const state = get()
    const agent = state.agents[agentId]
    if (!agent) return
    set({
      agents: {
        ...state.agents,
        [agentId]: { ...agent, fsmState },
      },
    })
  },

  pushEvent: (event) => {
    const ts = Date.now()
    const stored: StoredEvent = {
      id: `evt-${nextEventId++}`,
      ts,
      event,
    }
    const state = get()
    const events = [stored, ...state.events].slice(0, 100)
    const agent = state.agents[event.agentId]
    const agentsPatch = agent
      ? { [event.agentId]: { ...agent, lastEventAt: ts, lastEventType: event.type } }
      : {}
    set({ events, agents: { ...state.agents, ...agentsPatch } })
  },

  emitBubble: (b) => {
    const ts = Date.now()
    const bubble: SpeechBubble = {
      id: `b-${nextBubbleId++}`,
      ts,
      ...b,
    }
    const state = get()
    const filtered = state.bubbles.filter(x => x.agentId !== b.agentId)
    set({ bubbles: [...filtered, bubble] })
    setTimeout(() => {
      const s2 = get()
      if (s2.bubbles.find(x => x.id === bubble.id)) {
        set({ bubbles: s2.bubbles.filter(x => x.id !== bubble.id) })
      }
    }, b.ttl)
  },

  dismissBubble: (id) => {
    const state = get()
    set({ bubbles: state.bubbles.filter(b => b.id !== id) })
  },

  setAdapter: (name, connected) => {
    set({ adapterName: name, adapterConnected: connected })
  },
}))

// Dev helpers
if (typeof window !== 'undefined') {
  (window as unknown as { village: unknown }).village = {
    walkTo: (id: string, dest: string) => useVillage.getState().walkTo(id, dest),
    state: () => useVillage.getState(),
    agents: () => AGENTS.map(a => ({ id: a.id, name: a.name, room: a.roomId })),
    emitBubble: (agentId: string, emoji: string, text?: string) =>
      useVillage.getState().emitBubble({ agentId, emoji, text, ttl: 6000, priority: 'normal' }),
  }
}
