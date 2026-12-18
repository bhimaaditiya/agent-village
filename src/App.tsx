import { useEffect } from 'react'
import { Village } from './scene/Village'
import { Sidebar } from './ui/Sidebar'
import { MockAdapter } from './adapters/MockAdapter'
import { OpenClawAdapter } from './adapters/OpenClawAdapter'
import { HermesAdapter } from './adapters/HermesAdapter'
import { dispatchEvent } from './behavior/eventToBehavior'
import { useVillage } from './state/villageStore'
import config from './village.config'
import type { AgentAdapter } from './adapters/AdapterInterface'

export default function App() {
  const setAdapter = useVillage(s => s.setAdapter)

  useEffect(() => {
    let adapter: AgentAdapter
    if (config.adapter.type === 'hermes' && config.adapter.hermesUrl) {
      adapter = new HermesAdapter(config.adapter.hermesUrl)
    } else if (config.adapter.type === 'openclaw' && config.adapter.openclawUrl) {
      adapter = new OpenClawAdapter(config.adapter.openclawUrl)
    } else {
      adapter = new MockAdapter()
    }
    const unsub = adapter.onEvent(dispatchEvent)
    adapter.connect().catch(err => console.error('Adapter connect failed:', err))
    setAdapter(adapter.name, true)
    return () => {
      unsub()
      adapter.disconnect()
      setAdapter('none', false)
    }
  }, [setAdapter])

  return (
    <div className="app-shell flex w-screen h-screen overflow-hidden">
      <div className="village-pane flex-1 min-w-0 relative">
        <Village />
      </div>
      <Sidebar />
    </div>
  )
}
