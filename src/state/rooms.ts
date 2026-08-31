import config from '../village.config'
import { RoomAccent, RoomId } from '../config-schema'

/**
 * Building geometry is fixed: 9 rooms in a 3×3 grid, 24 × 18 footprint.
 * Labels and accents are merged in from village.config.ts.
 */

export interface RoomDef {
  id: RoomId
  label: string
  position: [number, number]    // [x, z] center
  size: [number, number]        // [w, d]
  accent: RoomAccent
}

interface RoomGeometry {
  id: RoomId
  position: [number, number]
  size: [number, number]
}

const ROOM_GEOMETRY: RoomGeometry[] = [
  { id: 'mgmt',         position: [-8, -6], size: [8, 6] },
  { id: 'engineering',  position: [ 0, -6], size: [8, 6] },
  { id: 'operations',   position: [ 8, -6], size: [8, 6] },
  { id: 'reception',    position: [-8,  0], size: [8, 6] },
  { id: 'collab',       position: [ 0,  0], size: [8, 6] },
  { id: 'break',        position: [ 8,  0], size: [8, 6] },
  { id: 'marketing',    position: [-8,  6], size: [8, 6] },
  { id: 'sales',        position: [ 0,  6], size: [8, 6] },
  { id: 'quiet',        position: [ 8,  6], size: [8, 6] },
]

export const ROOMS: RoomDef[] = ROOM_GEOMETRY.map(g => {
  const cfg = config.rooms[g.id]
  return {
    id: g.id,
    label: cfg?.label ?? g.id,
    position: g.position,
    size: g.size,
    accent: cfg?.accent ?? 'neutral',
  }
})

export const BUILDING = {
  minX: -12, maxX: 12,
  minZ: -9,  maxZ: 9,
  width: 24,
  depth: 18,
  wallThickness: 0.2,
  outerWallHeight: 1.2,
  glassWallHeight: 2.6,
}

export const ROOM_BY_ID: Record<string, RoomDef> = Object.fromEntries(
  ROOMS.map(r => [r.id, r])
)

export const ACCENT_FLOOR: Record<RoomAccent, string> = {
  neutral:   '#cdcdd1',
  collab:    '#f5d471',
  break:     '#a8d8b0',
  reception: '#c8d8e8',
}

export const ACCENT_LABEL: Record<RoomAccent, string> = {
  neutral:   '#454550',
  collab:    '#7a5410',
  break:     '#2e5f3c',
  reception: '#3e5c80',
}
