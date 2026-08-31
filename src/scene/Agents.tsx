import { AGENTS, agentHomeDesk } from '../state/agents'
import { ROOM_BY_ID } from '../state/rooms'
import { Agent } from './Agent'
import { Desk, Chair, Plant } from './Furniture'

/**
 * Renders all agents (driven by store positions) plus their home desks/chairs
 * and ambient plants. Furniture is static; agents move.
 */
export function Agents() {
  return (
    <group>
      {/* Furniture: each agent has a home desk + chair */}
      {AGENTS.map(agent => {
        const desk = agentHomeDesk(agent)
        return (
          <group key={`furniture-${agent.id}`}>
            <Desk position={[desk.x, desk.y, desk.z]} rotation={desk.facing} />
            <Chair position={[desk.x, desk.y, desk.z - 0.62]} rotation={desk.facing} />
          </group>
        )
      })}

      {/* Agents — position comes from store */}
      {AGENTS.map(agent => (
        <Agent key={`agent-${agent.id}`} agentId={agent.id} />
      ))}

      {/* One plant per room in front-right corner */}
      {Object.values(ROOM_BY_ID).map(room => {
        const [cx, cz] = room.position
        const [w, d] = room.size
        return (
          <Plant
            key={`plant-${room.id}`}
            position={[cx + w / 2 - 0.7, 0, cz + d / 2 - 0.7]}
          />
        )
      })}
    </group>
  )
}
