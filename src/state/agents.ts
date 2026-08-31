import config from '../village.config'
import { AgentLook } from '../config-schema'
import { RoomDef, ROOM_BY_ID } from './rooms'

export interface AgentDef {
  id: string
  name: string
  roomId: string
  /** Index within the room (auto-assigned by insertion order). */
  deskSlot: number
  look: AgentLook
  gender: 'male' | 'female' | 'neutral'
}

const PALETTE = {
  skin:  ['#f4cca0', '#e0b288', '#c48f6c', '#8d5a3a', '#5c3922', '#f9d9bc', '#d9a37a'],
  hair:  ['#1a1a1a', '#4a3525', '#7b5a30', '#c79550', '#b35a3a', '#8a8a8a', '#3c2c1a'],
  shirt: ['#3a7bd5', '#5a8c5a', '#a85a4a', '#7a5c8c', '#c9a83a', '#4a4a52', '#d4737b', '#3aa087', '#e8c87a'],
  pants: ['#2c3e5a', '#3a3a42', '#5a4a3a', '#1a1a26', '#4d3a26'],
}

function hash(id: string): number {
  let h = 5381
  for (let i = 0; i < id.length; i++) h = ((h << 5) + h + id.charCodeAt(i)) | 0
  return Math.abs(h)
}

function pickFrom<T>(arr: T[], n: number): T {
  return arr[n % arr.length]
}

function makeLook(id: string): AgentLook {
  const h = hash(id)
  return {
    skin:  pickFrom(PALETTE.skin,  h),
    hair:  pickFrom(PALETTE.hair,  h >> 4),
    shirt: pickFrom(PALETTE.shirt, h >> 8),
    pants: pickFrom(PALETTE.pants, h >> 12),
  }
}

// Build the live agent roster from config, computing deskSlot by insertion order per room.
const slotCounters: Record<string, number> = {}
export const AGENTS: AgentDef[] = config.agents
  .filter(a => ROOM_BY_ID[a.room])
  .map(a => {
    const slot = slotCounters[a.room] ?? 0
    slotCounters[a.room] = slot + 1
    return {
      id: a.id,
      name: a.name,
      roomId: a.room,
      deskSlot: slot,
      look: a.look ?? makeLook(a.id),
      gender: a.gender ?? 'neutral',
    }
  })

export const AGENT_BY_ID: Record<string, AgentDef> = Object.fromEntries(
  AGENTS.map(a => [a.id, a])
)

/** Number of agents that share a given room (used for desk-slot spacing). */
export function agentsInRoom(roomId: string): number {
  return AGENTS.filter(a => a.roomId === roomId).length
}

/** World-space center of a desk slot in a room. */
export function deskWorldPosition(
  room: RoomDef,
  slot: number,
  totalSlots: number
): { x: number; y: number; z: number; facing: number } {
  const [cx, cz] = room.position
  const [w, d] = room.size
  const margin = 1.2
  const usable = Math.max(0.1, w - margin * 2)
  const slotsForLayout = Math.max(3, totalSlots)
  const stride = usable / slotsForLayout
  const dx = -usable / 2 + stride / 2 + stride * slot
  const dz = -d / 2 + 1.4
  return {
    x: cx + dx,
    y: 0,
    z: cz + dz,
    facing: 0,
  }
}

export function agentHomeDesk(agent: AgentDef): { x: number; y: number; z: number; facing: number } {
  const room = ROOM_BY_ID[agent.roomId]
  if (!room) throw new Error(`Unknown room: ${agent.roomId}`)
  return deskWorldPosition(room, agent.deskSlot, agentsInRoom(agent.roomId))
}
