import { ROOMS, BUILDING } from './rooms'

export interface Waypoint {
  id: string
  x: number
  z: number
  neighbors: string[]
}

/**
 * Adjacency in a 3×3 grid + a frontdoor waypoint outside the south wall.
 * BFS will route through this graph. Walking is straight-line between
 * connected waypoints; the building's glass partitions are interpreted
 * as having implicit doorways.
 */
const GRID_ADJACENCY: Record<string, string[]> = {
  // Top row
  mgmt:        ['engineering', 'reception'],
  engineering: ['mgmt', 'operations', 'collab'],
  operations:  ['engineering', 'break'],
  // Middle row
  reception:   ['mgmt', 'collab', 'marketing'],
  collab:      ['engineering', 'reception', 'break', 'sales'],
  break:       ['operations', 'collab', 'quiet'],
  // Bottom row
  marketing:   ['reception', 'sales'],
  sales:       ['collab', 'marketing', 'quiet', 'frontdoor'],
  quiet:       ['break', 'sales'],
  // Outside the building, "south" of sales — for session.start/end walks
  frontdoor:   ['sales'],
}

export const WAYPOINTS: Waypoint[] = [
  ...ROOMS.map(r => ({
    id: r.id,
    x: r.position[0],
    z: r.position[1],
    neighbors: GRID_ADJACENCY[r.id] ?? [],
  })),
  {
    id: 'frontdoor',
    x: 0,
    z: BUILDING.maxZ + 3,
    neighbors: GRID_ADJACENCY.frontdoor,
  },
]

export const WAYPOINT_BY_ID: Record<string, Waypoint> = Object.fromEntries(
  WAYPOINTS.map(w => [w.id, w])
)

/** BFS shortest-path. Returns [from, ..., to]. Empty array if unreachable. */
export function findPath(from: string, to: string): string[] {
  if (from === to) return [from]
  if (!WAYPOINT_BY_ID[from] || !WAYPOINT_BY_ID[to]) return []

  const queue: string[][] = [[from]]
  const seen = new Set<string>([from])

  while (queue.length) {
    const path = queue.shift()!
    const last = path[path.length - 1]
    const wp = WAYPOINT_BY_ID[last]
    if (!wp) continue
    for (const next of wp.neighbors) {
      if (seen.has(next)) continue
      seen.add(next)
      const newPath = [...path, next]
      if (next === to) return newPath
      queue.push(newPath)
    }
  }
  return []
}
