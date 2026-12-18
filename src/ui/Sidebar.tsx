import { AdapterStatusPill } from './AdapterStatusPill'
import { AgentRoster } from './AgentRoster'
import { EventFeed } from './EventFeed'
import config from '../village.config'

export function Sidebar() {
  return (
    <aside className="app-sidebar w-[340px] h-full bg-ink-900/85 backdrop-blur-md border-l border-ink-700 flex flex-col shrink-0">
      <header className="app-sidebar-header px-4 pt-4 pb-3 border-b border-ink-700">
        <div className="flex items-baseline justify-between">
          <h1 className="text-lg font-semibold tracking-tight text-ink-100">
            {config.organization.name}
          </h1>
          <span className="text-[10px] uppercase tracking-wider text-ink-500 font-mono">v0.1</span>
        </div>
        <p className="text-xs text-ink-400 mt-0.5">3D dashboard for AI agents</p>
      </header>
      <AdapterStatusPill />
      <AgentRoster />
      <EventFeed />
    </aside>
  )
}
