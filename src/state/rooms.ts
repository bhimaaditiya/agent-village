import config from '../village.config'
import { RoomAccent, RoomId } from '../config-schema'

/** 3×3 office footprint. Five team zones are surrounded by useful shared spaces. */
export interface RoomDef {
  id: RoomId
  label: string
  position: [number, number]
  size: [number, number]
  accent: RoomAccent
}
interface RoomGeometry {
  id: RoomId
  position: [number, number]
  size: [number, number]
}
const ROOM_GEOMETRY: RoomGeometry[] = [
  { id: 'mgmt',        position: [-8, -6], size: [8, 6] },
  { id: 'engineering',position: [ 0, -6], size: [8, 6] },
  { id: 'operations', position: [ 8, -6], size: [8, 6] },
  { id: 'reception',  position: [-8,  0], size: [8, 6] },
  { id: 'collab',     position: [ 0,  0], size: [8, 6] },
  { id: 'break',      position: [ 8,  0], size: [8, 6] },
  { id: 'marketing',  position: [-8,  6], size: [8, 6] },
  { id: 'sales',      position: [ 0,  6], size: [8, 6] },
  { id: 'quiet',      position: [ 8,  6], size: [8, 6] },
]
export const ROOMS: RoomDef[] = ROOM_GEOMETRY.map(g => {
  const cfg = config.rooms[g.id]
  return { id: g.id, label: cfg?.label ?? g.id, position: g.position, size: g.size, accent: cfg?.accent ?? 'neutral' }
})
export const BUILDING = {
  minX: -12, maxX: 12, minZ: -9, maxZ: 9,
  width: 24, depth: 18, wallThickness: 0.2,
  outerWallHeight: 1.2, glassWallHeight: 1.65,
}
export const ROOM_BY_ID: Record<string, RoomDef> = Object.fromEntries(ROOMS.map(r => [r.id, r]))
export const ACCENT_FLOOR: Record<RoomAccent, string> = {
  neutral: '#d7dce2', collab: '#b8dfe0', break: '#c4dfc6', reception: '#c3d7e9',
}
export const ACCENT_LABEL: Record<RoomAccent, string> = {
  neutral: '#344252', collab: '#176a70', break: '#2e5f3c', reception: '#315b82',
}
