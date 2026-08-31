/**
 * Discriminated union of every event the village understands.
 * Adapters emit these; the event→behavior dispatcher translates each
 * into store mutations (walks, FSM transitions, speech bubbles).
 *
 * Every event carries an `agentId` of the primary actor — even for
 * multi-agent events like handoff or requests_help — so the sidebar
 * roster can show "last event" per agent.
 */

export type TypedVillageEvent =
  | { type: 'task.start';                agentId: string; taskLabel: string }
  | { type: 'task.complete';             agentId: string; taskLabel: string }
  | { type: 'task.blocked';              agentId: string; reason: string }
  | { type: 'task.handoff';              agentId: string; toId: string; taskLabel: string }
  | { type: 'agent.thinking';            agentId: string }
  | { type: 'tool.call_started';         agentId: string; tool: string }
  | { type: 'agent.requests_help';       agentId: string; toId: string; topic: string }
  | { type: 'agent.collab_session';      agentId: string; agentIds: string[] }
  | { type: 'agent.overwhelmed';         agentId: string }
  | { type: 'agent.rate_limited';        agentId: string }
  | { type: 'agent.cost_threshold_hit';  agentId: string; amount: number }
  | { type: 'agent.human_input_required';agentId: string; prompt: string }
  | { type: 'agent.on_break';            agentId: string }
  | { type: 'agent.joke';                agentId: string; text: string }
  | { type: 'session.start';             agentId: string }
  | { type: 'session.end';               agentId: string }

export type EventType = TypedVillageEvent['type']

/** Mapping of event type → display color (matches Tailwind accent classes). */
export const EVENT_COLOR: Record<EventType, string> = {
  'task.start':                '#7fa8e8',
  'task.complete':             '#4dd388',
  'task.blocked':              '#ffb84a',
  'task.handoff':              '#a98bff',
  'agent.thinking':            '#8a8a94',
  'tool.call_started':         '#5fa8ff',
  'agent.requests_help':       '#f5c542',
  'agent.collab_session':      '#f5c542',
  'agent.overwhelmed':         '#ff7a6b',
  'agent.rate_limited':        '#ff7a6b',
  'agent.cost_threshold_hit':  '#ffb84a',
  'agent.human_input_required':'#ff7a6b',
  'agent.on_break':            '#7fc88a',
  'agent.joke':                '#f5c542',
  'session.start':             '#5fa8ff',
  'session.end':               '#a8a8b0',
}

/** Tool-name → emoji map for tool.call_started bubbles.
 *  Keys can be tool ids (web_search) or display labels (Buscando precios...).
 *  The dispatcher tries exact match first, then falls back to substring match. */
export const TOOL_EMOJI: Record<string, string> = {
  // Technical tool ids
  search: '🔍',
  web_search: '🌐',
  browser: '🌐',
  build: '🛠️',
  read: '📂',
  write: '✏️',
  shell: '⌨️',
  http: '🌐',
  terminal: '⌨️',
  code: '💻',
  delegate: '🤝',
  email: '📧',
  file: '📄',
  vision: '👁️',
  memory: '🧠',
  // Human-readable labels (for display)
  'Buscando': '🔍',
  'Buscando precios': '💰',
  'Navegando': '🌐',
  'Consultando': '📡',
  'Analizando': '📊',
  'Comparando': '⚖️',
  'Redactando': '✍️',
  'Calculando': '🧮',
  'Revisando': '🔎',
  'Enviando': '📤',
  'Descargando': '📥',
  'Procesando': '⚙️',
  'Conectando': '🔌',
  'Comprobando': '✅',
  'Recopilando': '📋',
  default: '🛠️',
}
