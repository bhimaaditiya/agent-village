import { TypedVillageEvent } from '../state/eventTaxonomy'
import { AGENTS } from '../state/agents'
import { AgentAdapter, AdapterCapabilities, DEFAULT_CAPABILITIES } from './AdapterInterface'

/**
 * Scripted-realistic-day adapter. Fires events on a probabilistic schedule
 * so the village always looks alive. Includes scripted moments (help
 * requests, break-room convergences, jokes) so the cinematic behaviors
 * actually trigger.
 */
export class MockAdapter implements AgentAdapter {
  readonly name = 'mock'
  readonly capabilities: AdapterCapabilities = DEFAULT_CAPABILITIES

  private timer: ReturnType<typeof setInterval> | null = null
  private callbacks = new Set<(e: TypedVillageEvent) => void>()
  private tick = 0
  private agentBusy: Record<string, boolean> = {}     // FSM gate
  private agentTask: Record<string, string> = {}      // current task label per agent

  async connect() {
    if (this.timer) return
    // Kick off initial state: pretend agents arrived at the start of day
    setTimeout(() => {
      AGENTS.forEach((a, i) => {
        setTimeout(() => {
          this.emit({ type: 'session.start', agentId: a.id })
          setTimeout(() => {
            const task = randomTask()
            this.agentTask[a.id] = task
            this.emit({ type: 'task.start', agentId: a.id, taskLabel: task })
          }, 1500 + i * 200)
        }, i * 220)
      })
    }, 600)

    // Main tick loop — every 1.5s, probabilistic event firing
    this.timer = setInterval(() => this.onTick(), 1500)
  }

  async disconnect() {
    if (this.timer) clearInterval(this.timer)
    this.timer = null
    this.callbacks.clear()
  }

  onEvent(cb: (e: TypedVillageEvent) => void): () => void {
    this.callbacks.add(cb)
    return () => { this.callbacks.delete(cb) }
  }

  /** Public hook so the dispatcher can flag an agent free again. */
  markAgentFree(agentId: string) {
    this.agentBusy[agentId] = false
  }

  private emit(event: TypedVillageEvent) {
    this.callbacks.forEach(cb => cb(event))
  }

  private onTick() {
    this.tick++

    // Scripted moments: ensure cinematic events happen at known cadences
    if (this.tick % 12 === 0) {
      this.scriptedHelpRequest()
      return
    }
    if (this.tick % 28 === 0) {
      this.scriptedBreakConverge()
      return
    }
    if (this.tick % 35 === 0) {
      this.scriptedJoke()
      return
    }

    // Random ambient events with high cadence so things feel alive
    if (Math.random() < 0.75) {
      this.fireRandomEvent()
    }
  }

  private fireRandomEvent() {
    const pool = AGENTS.filter(a => !this.agentBusy[a.id])
    if (pool.length === 0) return
    const agent = pool[Math.floor(Math.random() * pool.length)]
    const r = Math.random()

    // Weighted bucket selection
    if (r < 0.25) {
      // task.complete + immediate new task.start
      const old = this.agentTask[agent.id] ?? randomTask()
      this.emit({ type: 'task.complete', agentId: agent.id, taskLabel: old })
      setTimeout(() => {
        const next = randomTask()
        this.agentTask[agent.id] = next
        this.emit({ type: 'task.start', agentId: agent.id, taskLabel: next })
      }, 2500 + Math.random() * 2000)
    } else if (r < 0.45) {
      this.emit({ type: 'agent.thinking', agentId: agent.id })
    } else if (r < 0.65) {
      this.emit({ type: 'tool.call_started', agentId: agent.id, tool: randomTool() })
    } else if (r < 0.72) {
      this.emit({ type: 'task.blocked', agentId: agent.id, reason: randomBlocker() })
    } else if (r < 0.82) {
      this.emit({ type: 'agent.on_break', agentId: agent.id })
      this.agentBusy[agent.id] = true
      setTimeout(() => { this.agentBusy[agent.id] = false }, 12000)
    } else if (r < 0.88) {
      const other = randomOtherAgent(agent.id)
      if (other) {
        const task = this.agentTask[agent.id] ?? randomTask()
        this.emit({ type: 'task.handoff', agentId: agent.id, toId: other, taskLabel: task })
      }
    } else if (r < 0.92) {
      this.emit({ type: 'agent.overwhelmed', agentId: agent.id })
    } else if (r < 0.95) {
      this.emit({
        type: 'agent.cost_threshold_hit',
        agentId: agent.id,
        amount: Math.round((4 + Math.random() * 12) * 100) / 100,
      })
    } else if (r < 0.97) {
      this.emit({ type: 'agent.rate_limited', agentId: agent.id })
      this.agentBusy[agent.id] = true
      setTimeout(() => { this.agentBusy[agent.id] = false }, 6000)
    } else {
      this.emit({
        type: 'agent.human_input_required',
        agentId: agent.id,
        prompt: randomHumanPrompt(),
      })
      this.agentBusy[agent.id] = true
      setTimeout(() => { this.agentBusy[agent.id] = false }, 8000)
    }
  }

  private scriptedHelpRequest() {
    const pool = AGENTS.filter(a => !this.agentBusy[a.id])
    if (pool.length < 2) return
    const from = pool[Math.floor(Math.random() * pool.length)]
    const others = pool.filter(a => a.id !== from.id && a.roomId !== from.roomId)
    if (others.length === 0) return
    const to = others[Math.floor(Math.random() * others.length)]
    this.emit({
      type: 'agent.requests_help',
      agentId: from.id,
      toId: to.id,
      topic: randomTopic(),
    })
    this.agentBusy[from.id] = true
    this.agentBusy[to.id] = true
    setTimeout(() => {
      this.emit({
        type: 'agent.collab_session',
        agentId: from.id,
        agentIds: [from.id, to.id],
      })
    }, 4500)
    // Free agents after collab finishes — return-home logic in dispatcher
    setTimeout(() => {
      this.agentBusy[from.id] = false
      this.agentBusy[to.id] = false
    }, 18000)
  }

  private scriptedBreakConverge() {
    const pool = AGENTS.filter(a => !this.agentBusy[a.id])
    const count = Math.min(3 + Math.floor(Math.random() * 2), pool.length)
    const shuffled = pool.slice().sort(() => Math.random() - 0.5)
    shuffled.slice(0, count).forEach((agent, i) => {
      setTimeout(() => {
        this.emit({ type: 'agent.on_break', agentId: agent.id })
        this.agentBusy[agent.id] = true
        setTimeout(() => { this.agentBusy[agent.id] = false }, 14000)
      }, i * 800)
    })
  }

  private scriptedJoke() {
    const pool = AGENTS.filter(a => !this.agentBusy[a.id])
    if (pool.length === 0) return
    const agent = pool[Math.floor(Math.random() * pool.length)]
    this.emit({ type: 'agent.joke', agentId: agent.id, text: randomJoke() })
  }
}

// ── content pools ────────────────────────────────────────────────────────────

const TASK_POOL = [
  'analyze Q3 churn report',
  'refactor billing service',
  'draft homepage hero copy',
  'qualify inbound lead batch',
  'review pull request #847',
  'profile slow checkout endpoint',
  'generate weekly campaign brief',
  'audit log retention policy',
  'triage support backlog',
  'spec the new pricing tier',
  'investigate timeout in API',
  'write blog post outline',
  'forecast revenue for week 20',
  'sync inventory across regions',
]

const TOOL_POOL = ['search', 'build', 'read', 'write', 'shell', 'http']

const BLOCKER_POOL = [
  'missing credentials',
  'API returned 503',
  'unclear requirements',
  'waiting on data',
  'permission denied',
  'rate limit on upstream',
]

const TOPIC_POOL = [
  'pricing model',
  'data pipeline edge case',
  'customer escalation',
  'launch timing',
  'API contract change',
  'campaign attribution',
  'auth migration',
]

const JOKE_POOL = [
  'Why don\'t scientists trust atoms? They make up everything.',
  'I told my computer I needed a break, and it said "no problem, I\'ll go to sleep."',
  'Parallel lines have so much in common. It\'s a shame they\'ll never meet.',
  'Why did the developer go broke? Because he used up all his cache.',
  'I would tell you a UDP joke, but you might not get it.',
  'There are 10 types of people: those who understand binary and those who don\'t.',
  'I\'m reading a book on anti-gravity. Can\'t put it down.',
  'Why was the JavaScript developer sad? He didn\'t Node how to Express himself.',
]

const HUMAN_PROMPT_POOL = [
  'Need approval to send to legal',
  'Customer escalation — please review',
  'Confirm pricing tier change',
  'Sign-off needed on copy',
  'Budget question — your call',
]

function randomTask(): string {
  return TASK_POOL[Math.floor(Math.random() * TASK_POOL.length)]
}
function randomTool(): string {
  return TOOL_POOL[Math.floor(Math.random() * TOOL_POOL.length)]
}
function randomBlocker(): string {
  return BLOCKER_POOL[Math.floor(Math.random() * BLOCKER_POOL.length)]
}
function randomTopic(): string {
  return TOPIC_POOL[Math.floor(Math.random() * TOPIC_POOL.length)]
}
function randomJoke(): string {
  return JOKE_POOL[Math.floor(Math.random() * JOKE_POOL.length)]
}
function randomHumanPrompt(): string {
  return HUMAN_PROMPT_POOL[Math.floor(Math.random() * HUMAN_PROMPT_POOL.length)]
}
function randomOtherAgent(notId: string): string | null {
  const pool = AGENTS.filter(a => a.id !== notId)
  if (pool.length === 0) return null
  return pool[Math.floor(Math.random() * pool.length)].id
}
