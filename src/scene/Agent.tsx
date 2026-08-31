import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { AGENT_BY_ID, agentHomeDesk } from '../state/agents'
import { WAYPOINT_BY_ID } from '../state/waypoints'
import { useVillage } from '../state/villageStore'
import { AgentSpeechBubble } from './SpeechBubble'

interface Props {
  agentId: string
}

const WALK_SPEED = 2.4
const ARRIVED_EPSILON = 0.08

/** Gender-aware body proportions */
function bodyProps(gender: 'male' | 'female' | 'neutral') {
  switch (gender) {
    case 'female':
      return {
        hipTop: 0.22, hipBottom: 0.26, // wider hips
        shoulderWidth: 0.28,            // narrower shoulders
        torsoRadius: 0.24,              // slightly narrower torso
        hairHalfSphere: false,          // longer hair (full back)
        hairScaleY: 0.85,              // taller hair
        hairOffsetY: -0.06,            // hair sits lower (longer)
        hasSkirt: true,                 // skirt instead of pants
      }
    case 'male':
      return {
        hipTop: 0.2, hipBottom: 0.22,  // narrower hips
        shoulderWidth: 0.34,            // wider shoulders
        torsoRadius: 0.27,              // wider torso
        hairHalfSphere: true,           // short half-sphere hair
        hairScaleY: 1.0,
        hairOffsetY: 0,
        hasSkirt: false,
      }
    default: // neutral
      return {
        hipTop: 0.22, hipBottom: 0.24,
        shoulderWidth: 0.32,
        torsoRadius: 0.26,
        hairHalfSphere: true,
        hairScaleY: 1.0,
        hairOffsetY: 0,
        hasSkirt: false,
      }
  }
}

export function Agent({ agentId }: Props) {
  const def = AGENT_BY_ID[agentId]
  if (!def) throw new Error(`Unknown agent: ${agentId}`)

  const {
    skin,
    hair,
    shirt,
    pants,
    hairStyle = 'default',
    accessoryColor = '#d6b25e',
    silhouette = 'standard',
  } = def.look
  const bp = bodyProps(def.gender)
  const groupRef = useRef<THREE.Group>(null)
  const bobRef = useRef<THREE.Group>(null)

  const walkPath = useVillage(s => s.agents[agentId].walkPath)
  const currentWaypoint = useVillage(s => s.agents[agentId].currentWaypoint)
  const arrivedAtWaypoint = useVillage(s => s.arrivedAtWaypoint)

  const homeDesk = useMemo(() => agentHomeDesk(def), [def])

  const pos = useRef({
    x: homeDesk.x,
    y: 0,
    z: homeDesk.z - 0.62,
  })

  // Wandering offset for natural arrivals
  const wobble = useMemo(() => {
    let h = 0
    for (let i = 0; i < agentId.length; i++) h = (h * 31 + agentId.charCodeAt(i)) | 0
    return {
      x: ((h & 0xff) / 255 - 0.5) * 1.2,
      z: (((h >> 8) & 0xff) / 255 - 0.5) * 1.2,
      phase: (h % 1000) / 1000 * Math.PI * 2,
    }
  }, [agentId])

  useFrame((_, dt) => {
    if (!groupRef.current) return

    let tx = pos.current.x
    let tz = pos.current.z

    if (walkPath.length > 0) {
      const next = WAYPOINT_BY_ID[walkPath[0]]
      if (next) {
        const useWobble = walkPath[0] !== def.roomId
        tx = next.x + (useWobble ? wobble.x : 0)
        tz = next.z + (useWobble ? wobble.z : 0)
      }
    } else if (currentWaypoint === def.roomId) {
      tx = homeDesk.x
      tz = homeDesk.z - 0.62
    } else {
      const here = WAYPOINT_BY_ID[currentWaypoint]
      if (here) {
        tx = here.x + wobble.x
        tz = here.z + wobble.z
      }
    }

    const dx = tx - pos.current.x
    const dz = tz - pos.current.z
    const dist = Math.hypot(dx, dz)

    let isWalking = false
    if (dist > ARRIVED_EPSILON) {
      isWalking = true
      const step = Math.min(dist, WALK_SPEED * dt)
      pos.current.x += (dx / dist) * step
      pos.current.z += (dz / dist) * step

      const targetYaw = Math.atan2(dx, dz)
      const currentYaw = groupRef.current.rotation.y
      groupRef.current.rotation.y = lerpAngle(currentYaw, targetYaw, Math.min(1, dt * 8))
    } else if (walkPath.length > 0) {
      arrivedAtWaypoint(agentId)
    }

    const t = performance.now() * 0.001
    const walkBob = isWalking ? Math.abs(Math.sin(performance.now() * 0.012)) * 0.08 : 0
    const idleBob = !isWalking ? Math.sin(t * 1.8 + wobble.phase) * 0.025 : 0
    if (bobRef.current) {
      bobRef.current.position.y = walkBob + idleBob
    }

    groupRef.current.position.set(pos.current.x, 0, pos.current.z)
  })

  return (
    <group ref={groupRef}>
      <group ref={bobRef}>
        {/* Pants / Skirt */}
        {bp.hasSkirt ? (
          <mesh castShadow position={[0, 0.38, 0]}>
            <cylinderGeometry args={[bp.hipTop, bp.hipBottom + 0.04, 0.55, 12]} />
            <meshStandardMaterial color={pants} roughness={0.7} />
          </mesh>
        ) : (
          <mesh castShadow position={[0, 0.35, 0]}>
            <cylinderGeometry args={[bp.hipTop, bp.hipBottom, 0.7, 12]} />
            <meshStandardMaterial color={pants} roughness={0.7} />
          </mesh>
        )}

        {/* Torso */}
        <mesh castShadow position={[0, 0.95, 0]}>
          <capsuleGeometry args={[bp.torsoRadius, 0.5, 4, 12]} />
          <meshStandardMaterial color={shirt} roughness={0.5} />
        </mesh>

        {/* Executive shoulder cape so leadership roles read from top-down view */}
        {silhouette === 'executive' && (
          <mesh castShadow position={[0, 1.08, -0.01]} rotation={[0, 0, Math.PI / 2]}>
            <capsuleGeometry args={[0.12, 0.44, 4, 10]} />
            <meshStandardMaterial color={shirt} roughness={0.45} />
          </mesh>
        )}

        {/* Arms — shoulder width adapts */}
        <mesh castShadow position={[-bp.shoulderWidth, 0.95, 0]} rotation={[0, 0, 0.08]}>
          <capsuleGeometry args={[0.08, 0.5, 4, 8]} />
          <meshStandardMaterial color={shirt} roughness={0.5} />
        </mesh>
        <mesh castShadow position={[bp.shoulderWidth, 0.95, 0]} rotation={[0, 0, -0.08]}>
          <capsuleGeometry args={[0.08, 0.5, 4, 8]} />
          <meshStandardMaterial color={shirt} roughness={0.5} />
        </mesh>

        {/* Head */}
        <mesh castShadow position={[0, 1.55, 0]}>
          <sphereGeometry args={[0.3, 20, 16]} />
          <meshStandardMaterial color={skin} roughness={0.55} />
        </mesh>

        {/* Hair */}
        <mesh castShadow position={[0, 1.66 + bp.hairOffsetY, -0.02]}>
          <sphereGeometry
            args={
              bp.hairHalfSphere
                ? [0.305, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]
                : [0.31, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.75]
            }
          />
          <meshStandardMaterial color={hair} roughness={0.7} />
        </mesh>

        {/* Bob haircut widens the silhouette around the cheeks */}
        {hairStyle === 'bob' && (
          <>
            <mesh castShadow position={[-0.18, 1.54, -0.04]}>
              <sphereGeometry args={[0.11, 12, 10]} />
              <meshStandardMaterial color={hair} roughness={0.72} />
            </mesh>
            <mesh castShadow position={[0.18, 1.54, -0.04]}>
              <sphereGeometry args={[0.11, 12, 10]} />
              <meshStandardMaterial color={hair} roughness={0.72} />
            </mesh>
          </>
        )}

        {/* Hair bun reads clearly from a near-top-down camera */}
        {hairStyle === 'bun' && (
          <mesh castShadow position={[0, 1.93, -0.08]}>
            <sphereGeometry args={[0.11, 12, 10]} />
            <meshStandardMaterial color={hair} roughness={0.68} />
          </mesh>
        )}

        {/* Executive headband / accessory */}
        {silhouette === 'executive' && (
          <mesh castShadow position={[0, 1.79, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.19, 0.022, 10, 24]} />
            <meshStandardMaterial color={accessoryColor} metalness={0.55} roughness={0.35} />
          </mesh>
        )}

        {/* Back hair (female: longer hair down the back) */}
        {!bp.hairHalfSphere && (
          <mesh castShadow position={[0, 1.35, -0.1]}>
            <boxGeometry args={[0.2, 0.45, 0.08]} />
            <meshStandardMaterial color={hair} roughness={0.7} />
          </mesh>
        )}

        {/* Eyes */}
        <mesh position={[-0.09, 1.55, 0.27]}>
          <sphereGeometry args={[0.045, 10, 8]} />
          <meshStandardMaterial color="#0a0a0e" />
        </mesh>
        <mesh position={[0.09, 1.55, 0.27]}>
          <sphereGeometry args={[0.045, 10, 8]} />
          <meshStandardMaterial color="#0a0a0e" />
        </mesh>

        {/* Smile */}
        <mesh position={[0, 1.43, 0.28]}>
          <boxGeometry args={[0.12, 0.018, 0.005]} />
          <meshStandardMaterial color="#3a2a26" />
        </mesh>
      </group>

      {/* Speech bubble — separate from bob subgroup so it doesn't bounce */}
      <AgentSpeechBubble agentId={agentId} />
    </group>
  )
}

function lerpAngle(a: number, b: number, t: number): number {
  const diff = Math.atan2(Math.sin(b - a), Math.cos(b - a))
  return a + diff * t
}
