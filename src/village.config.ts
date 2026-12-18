import { VillageConfig } from './config-schema'

const config: VillageConfig = {
  organization: {
    name: 'BHIMA AI Office',
    accent: '#27D7C5',
  },
  adapter: {
    type: 'mock',
  },
  agents: [
    { id: 'bhima', name: 'BHIMA', room: 'mgmt', gender: 'neutral' },
    { id: 'chatgpt', name: 'ChatGPT', room: 'quiet', gender: 'neutral' },
    { id: 'frontend', name: 'Frontend', room: 'engineering', gender: 'neutral' },
    { id: 'backend', name: 'Backend', room: 'operations', gender: 'neutral' },
    { id: 'devops', name: 'DevOps', room: 'reception', gender: 'neutral' },
    { id: 'creative', name: 'Creative Studio', room: 'marketing', gender: 'neutral' },
    { id: 'qa', name: 'QA Engineer', room: 'sales', gender: 'neutral' },
    { id: 'research', name: 'AI Research', room: 'collab', gender: 'neutral' },
    { id: 'ollama', name: 'Ollama / Qwen', room: 'break', gender: 'neutral' },
  ],
  rooms: {
    mgmt: { label: 'Executive Office', accent: 'neutral' },
    engineering: { label: 'Frontend Lab', accent: 'neutral' },
    operations: { label: 'Backend Lab', accent: 'neutral' },
    reception: { label: 'DevOps Center', accent: 'reception' },
    collab: { label: 'Meeting Room', accent: 'collab' },
    break: { label: 'AI Research Lab', accent: 'break' },
    marketing: { label: 'Creative Studio', accent: 'neutral' },
    sales: { label: 'QA & Testing', accent: 'neutral' },
    quiet: { label: 'Architecture Lab', accent: 'neutral' },
  },
}

export default config
