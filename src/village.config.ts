import { VillageConfig } from './config-schema'

const config: VillageConfig = {
  organization: {
    name: 'Agent Village Demo',
    accent: '#5fa8ff',
  },
  adapter: {
    type: 'mock',
  },
  agents: [
    { id: 'orchestrator', name: 'Orchestrator', room: 'mgmt', gender: 'neutral' },
    { id: 'researcher', name: 'Researcher', room: 'quiet', gender: 'neutral' },
    { id: 'builder', name: 'Builder', room: 'engineering', gender: 'neutral' },
    { id: 'writer', name: 'Writer', room: 'marketing', gender: 'neutral' },
    { id: 'reviewer', name: 'Reviewer', room: 'engineering', gender: 'neutral' },
  ],
  rooms: {
    mgmt: { label: 'Orchestration', accent: 'neutral' },
    engineering: { label: 'Engineering', accent: 'neutral' },
    operations: { label: 'Operations', accent: 'neutral' },
    reception: { label: 'Reception', accent: 'reception' },
    collab: { label: 'Collaboration', accent: 'collab' },
    break: { label: 'Break Room', accent: 'break' },
    marketing: { label: 'Writing', accent: 'neutral' },
    sales: { label: 'Planning', accent: 'neutral' },
    quiet: { label: 'Focus Room', accent: 'neutral' },
  },
}

export default config
