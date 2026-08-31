import { TypedVillageEvent } from '../state/eventTaxonomy'
import { AgentAdapter, AdapterCapabilities, DEFAULT_CAPABILITIES } from './AdapterInterface'

/**
 * Stub. Wired up on day 2 when running on the new machine with OpenClaw
 * installed. Expected to connect via WebSocket to the bridge, subscribe
 * to its event stream, and map OpenClaw events → TypedVillageEvent.
 *
 * Connection URL comes from village.config.yaml or VITE_OPENCLAW_URL env.
 */
export class OpenClawAdapter implements AgentAdapter {
  readonly name = 'openclaw'
  readonly capabilities: AdapterCapabilities = DEFAULT_CAPABILITIES

  private callbacks = new Set<(e: TypedVillageEvent) => void>()
  private socket: WebSocket | null = null
  private url: string

  constructor(url: string) {
    this.url = url
  }

  async connect() {
    // TODO(day-2): research OpenClaw event surface and implement mapping
    this.socket = new WebSocket(this.url)
    this.socket.addEventListener('message', (msg) => {
      // const raw = JSON.parse(msg.data)
      // const event = mapOpenClawEvent(raw)
      // this.callbacks.forEach(cb => cb(event))
    })
  }

  async disconnect() {
    this.socket?.close()
    this.socket = null
    this.callbacks.clear()
  }

  onEvent(cb: (e: TypedVillageEvent) => void): () => void {
    this.callbacks.add(cb)
    return () => { this.callbacks.delete(cb) }
  }
}
