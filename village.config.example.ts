/**
 * Minimal example — 3 agents, 2 used rooms, openclaw adapter.
 * Copy fields from here into src/village.config.ts to start from a smaller setup.
 */

import { VillageConfig } from './src/config-schema'

const example: VillageConfig = {
  organization: {
    name: 'Acme AI Co.',
    accent: '#7a5cb8',
  },
  adapter: {
    type: 'openclaw',
    openclawUrl: 'ws://localhost:18789',
  },
  agents: [
    { id: 'orchestrator', name: 'Orchestrator',  room: 'mgmt' },
    { id: 'researcher',   name: 'Researcher',    room: 'engineering' },
    { id: 'writer',       name: 'Writer',        room: 'marketing' },
  ],
  rooms: {
    mgmt:        { label: 'Orchestrator', accent: 'neutral' },
    engineering: { label: 'Research',     accent: 'neutral' },
    operations:  { label: 'Operations',   accent: 'neutral' },
    reception:   { label: 'Reception',    accent: 'reception' },
    collab:      { label: 'Workshop',     accent: 'collab' },
    break:       { label: 'Break Room',   accent: 'break' },
    marketing:   { label: 'Writing',      accent: 'neutral' },
    sales:       { label: 'Sales',        accent: 'neutral' },
    quiet:       { label: 'Quiet',        accent: 'neutral' },
  },
}

export default example
