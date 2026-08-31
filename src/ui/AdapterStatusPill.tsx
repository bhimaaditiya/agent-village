import { useVillage } from '../state/villageStore'

export function AdapterStatusPill() {
  const name = useVillage(s => s.adapterName)
  const connected = useVillage(s => s.adapterConnected)
  const eventCount = useVillage(s => s.events.length)

  return (
    <div className="px-4 py-3 border-b border-ink-700 flex items-center gap-3">
      <span
        className={`inline-block w-2.5 h-2.5 rounded-full ${
          connected ? 'bg-accent-good' : 'bg-accent-urgent'
        } ${connected ? 'shadow-[0_0_8px_rgba(77,211,136,0.7)]' : ''}`}
      />
      <div className="flex-1 min-w-0">
        <div className="text-xs uppercase tracking-wider text-ink-400">Adapter</div>
        <div className="text-sm font-medium text-ink-100 capitalize">
          {connected ? `Connected · ${name}` : 'Disconnected'}
        </div>
      </div>
      <div className="text-xs text-ink-400 font-mono">{eventCount}</div>
    </div>
  )
}
