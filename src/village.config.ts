import { VillageConfig } from './config-schema'

const config: VillageConfig = {
  organization: { name: 'BHIMA AI Office', accent: '#27D7C5' },
  adapter: { type: 'mock' },
  agents: [
    { id: 'bhima', name: 'BHIMA · Founder', room: 'mgmt', gender: 'neutral' },
    { id: 'frontend-engineer', name: 'Frontend Engineer', room: 'engineering', gender: 'neutral' },
    { id: 'ui-engineer', name: 'UI Engineer', room: 'engineering', gender: 'neutral' },
    { id: 'backend-engineer', name: 'Backend Engineer', room: 'operations', gender: 'neutral' },
    { id: 'data-engineer', name: 'Data Engineer', room: 'operations', gender: 'neutral' },
    { id: 'devops-engineer', name: 'DevOps Engineer', room: 'reception', gender: 'neutral' },
    { id: 'release-engineer', name: 'Release Engineer', room: 'reception', gender: 'neutral' },
    { id: 'chatgpt', name: 'ChatGPT · AI Partner', room: 'collab', gender: 'neutral' },
    { id: 'qwen', name: 'Qwen · Local AI', room: 'collab', gender: 'neutral' },
    { id: 'visual-designer', name: 'Visual Designer', room: 'marketing', gender: 'neutral' },
    { id: 'music-producer', name: 'Music Producer', room: 'marketing', gender: 'neutral' },
  ],
  rooms: {
    mgmt: { label: 'Founder Office', accent: 'neutral' },
    engineering: { label: '01 · Frontend Studio', accent: 'neutral' },
    operations: { label: '02 · Backend & Data', accent: 'collab' },
    reception: { label: '03 · DevOps & Deployment', accent: 'reception' },
    collab: { label: '04 · AI Command Center', accent: 'collab' },
    marketing: { label: '05 · Creative Studio', accent: 'neutral' },
    sales: { label: 'Project & Meeting Hub', accent: 'reception' },
    break: { label: 'Team Lounge & Cafe', accent: 'break' },
    quiet: { label: 'Focus & Research Pods', accent: 'neutral' },
  },
}
export default config
