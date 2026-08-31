import { TypedVillageEvent } from '../state/eventTaxonomy'

/**
 * Pluggable adapter contract. v1 ships with MockAdapter; future plugins
 * (OpenClawAdapter, ClaudeCodeAdapter, HermesAdapter, GenericWebhookAdapter)
 * implement the same shape.
 */
export interface AgentAdapter {
  readonly name: string
  readonly capabilities: AdapterCapabilities

  connect(): Promise<void>
  disconnect(): Promise<void>

  /** Subscribe to events. Returns unsubscribe fn. */
  onEvent(cb: (event: TypedVillageEvent) => void): () => void
}

export interface AdapterCapabilities {
  agentThinking: boolean
  costThreshold: boolean
  humanInputRequired: boolean
  joke: boolean
  toolCallStreaming: boolean
}

export const DEFAULT_CAPABILITIES: AdapterCapabilities = {
  agentThinking: true,
  costThreshold: true,
  humanInputRequired: true,
  joke: true,
  toolCallStreaming: true,
}
