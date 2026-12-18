import { VillageConfig } from './config-schema'

const config: VillageConfig = {
  organization: {
    name: 'BHIMA AI Office',
    accent: '#27D7C5',
  },
  // The 3D roster is a visual team model. Only ChatGPT and the local
  // Ollama/Qwen setup represent AI assistants; other entries are role avatars.
  adapter: {
    type: 'mock',
  },
  agents: [
    { id: 'bhima', name: 'BHIMA · Founder', room: 'mgmt', gender: 'neutral' },

    // 01 · Frontend
    { id: 'frontend-engineer', name: 'Frontend Engineer', room: 'engineering', gender: 'neutral' },
    { id: 'ui-engineer', name: 'UI Engineer', room: 'engineering', gender: 'neutral' },

    // 02 · Backend & Data
    { id: 'backend-engineer', name: 'Backend Engineer', room: 'operations', gender: 'neutral' },
    { id: 'data-engineer', name: 'Data Engineer', room: 'operations', gender: 'neutral' },

    // 03 · Engineering & Deployment
    { id: 'devops-engineer', name: 'DevOps Engineer', room: 'reception', gender: 'neutral' },
    { id: 'release-engineer', name: 'Release Engineer', room: 'reception', gender: 'neutral' },

    // 04 · AI Engineering
    { id: 'chatgpt', name: 'ChatGPT · AI Partner', room: 'collab', gender: 'neutral' },
    { id: 'qwen', name: 'Qwen · Local AI', room: 'collab', gender: 'neutral' },

    // 05 · Creative Studio
    { id: 'visual-designer', name: 'Visual Designer', room: 'marketing', gender: 'neutral' },
    { id: 'music-producer', name: 'Music Producer', room: 'marketing', gender: 'neutral' },
  ],
  rooms: {
    mgmt: { label: 'Executive Office', accent: 'neutral' },
    engineering: { label: '01 · Frontend Lab', accent: 'neutral' },
    operations: { label: '02 · Backend & Data', accent: 'neutral' },
    reception: { label: '03 · Engineering & Deployment', accent: 'reception' },
    collab: { label: '04 · AI Engineering Lab', accent: 'collab' },
    marketing: { label: '05 · Creative Studio', accent: 'neutral' },
    sales: { label: 'Project Lounge', accent: 'neutral' },
    break: { label: 'Team Break Room', accent: 'break' },
    quiet: { label: 'Focus & Research Room', accent: 'neutral' },
  },
}

export default config
