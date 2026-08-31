/**
 * HermesAdapter — connects Agent Village to the Hermes↔Village Bridge.
 *
 * The bridge server exposes:
 *   - ws://localhost:18790/ws       (WebSocket, events pushed to village)
 *   - http://localhost:18791/event  (HTTP POST, events pushed from Hermes)
 *
 * This adapter subscribes to the WebSocket and maps raw JSON events
 * directly to TypedVillageEvent (the bridge already normalizes them).
 */
import { TypedVillageEvent } from '../state/eventTaxonomy'
import { AgentAdapter, AdapterCapabilities, DEFAULT_CAPABILITIES } from './AdapterInterface'

export class HermesAdapter implements AgentAdapter {
  readonly name = 'hermes'
  readonly capabilities: AdapterCapabilities = DEFAULT_CAPABILITIES

  private callbacks = new Set<(e: TypedVillageEvent) => void>()
  private socket: WebSocket | null = null
  private url: string

  constructor(url: string) {
    this.url = url
  }

  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.socket = new WebSocket(this.url)

      this.socket.addEventListener('open', () => {
        console.log('[HermesAdapter] Connected to bridge:', this.url)
        resolve()
      })

      this.socket.addEventListener('error', (err) => {
        console.error('[HermesAdapter] Connection error:', err)
        reject(err)
      })

      this.socket.addEventListener('close', () => {
        console.log('[HermesAdapter] Disconnected')
      })

      this.socket.addEventListener('message', (msg) => {
        try {
          const raw = JSON.parse(msg.data)
          // The bridge forwards events as-is — they should already match
          // the TypedVillageEvent shape if emitted correctly from Hermes.
          // Basic validation: require 'type' and 'agentId'.
          if (raw.type && raw.agentId) {
            const event = raw as TypedVillageEvent
            this.callbacks.forEach((cb) => cb(event))
          } else {
            console.warn('[HermesAdapter] Ignored malformed event:', raw)
          }
        } catch (e) {
          console.warn('[HermesAdapter] Failed to parse message:', e)
        }
      })
    })
  }

  async disconnect(): Promise<void> {
    this.socket?.close()
    this.socket = null
    this.callbacks.clear()
  }

  onEvent(cb: (e: TypedVillageEvent) => void): () => void {
    this.callbacks.add(cb)
    return () => {
      this.callbacks.delete(cb)
    }
  }
}
