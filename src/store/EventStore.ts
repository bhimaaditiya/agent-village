import { TypedVillageEvent } from '../state/eventTaxonomy'

/**
 * Persistence plugin slot. v1 ships with NoopStore.
 * v2 plugins: @agent-village/sqlite-store, @agent-village/d1-store, etc.
 */
export interface EventStore {
  readonly name: string
  append(event: TypedVillageEvent & { ts: number }): Promise<void>
}
