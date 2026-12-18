import { Html } from '@react-three/drei'
import { Room } from './Room'
import { BUILDING, ROOM_BY_ID, ROOMS } from '../state/rooms'

/**
 * Phase 2: real office shell.
 *
 * - Polished concrete floor extends past building footprint
 * - Half-height outer walls (Sims-style) so iso always sees in
 * - Full-height glass partitions between rooms (interior dividers)
 * - Each room: tinted floor + floating label
 * - No ceiling
 */
export function Building() {
  const W = BUILDING.width
  const D = BUILDING.depth
  const T = BUILDING.wallThickness
  const HOUTER = BUILDING.outerWallHeight
  const HGLASS = BUILDING.glassWallHeight
  const minX = BUILDING.minX
  const maxX = BUILDING.maxX
  const minZ = BUILDING.minZ
  const maxZ = BUILDING.maxZ
  const cx = 0
  const cz = 0

  return (
    <group>
      {/* Site ground */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#d7d4cd" roughness={0.98} />
      </mesh>

      {/* Raised slab so the office feels anchored to a real plot */}
      <mesh receiveShadow castShadow position={[0, -0.36, 0]}>
        <boxGeometry args={[W + 8.8, 0.72, D + 7.2]} />
        <meshStandardMaterial color="#b2b0b6" roughness={0.88} />
      </mesh>

      <ExteriorContext />

      {/* Primary terrace around the building */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]}>
        <planeGeometry args={[W + 5.8, D + 4.6]} />
        <meshStandardMaterial color="#c9c7cd" roughness={0.9} />
      </mesh>

      {/* Building floor plate */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <planeGeometry args={[W + 0.24, D + 0.24]} />
        <meshStandardMaterial color="#efeeec" roughness={0.82} />
      </mesh>

      {/* Outer walls — short, opaque gray. Sims trick: low walls keep iso sightlines clear. */}
      <SolidWall x={cx} z={minZ - T / 2} w={W + T * 2} d={T} h={HOUTER} />
      <SolidWall x={cx} z={maxZ + T / 2} w={W + T * 2} d={T} h={HOUTER} />
      <SolidWall x={minX - T / 2} z={cz} w={T} d={D + T * 2} h={HOUTER} />
      <SolidWall x={maxX + T / 2} z={cz} w={T} d={D + T * 2} h={HOUTER} />

      {/* Corner posts (taller, visually anchor the building) */}
      {[[minX, minZ], [maxX, minZ], [minX, maxZ], [maxX, maxZ]].map(([px, pz], i) => (
        <mesh key={i} castShadow position={[px, HOUTER + 0.5, pz]}>
          <boxGeometry args={[T * 2, 1.0, T * 2]} />
          <meshStandardMaterial color="#8a8a90" roughness={0.7} />
        </mesh>
      ))}

      {/* Interior glass partitions — horizontal dividers between top/middle/bottom rows */}
      <GlassWall x={cx} z={-3} w={W} d={T * 0.6} h={HGLASS} />
      <GlassWall x={cx} z={+3} w={W} d={T * 0.6} h={HGLASS} />

      {/* Interior glass partitions — vertical dividers between left/center/right cols */}
      <GlassWall x={-4} z={cz} w={T * 0.6} d={D} h={HGLASS} />
      <GlassWall x={+4} z={cz} w={T * 0.6} d={D} h={HGLASS} />

      {/* Floor tints + labels for each room */}
      {ROOMS.map(room => <Room key={room.id} room={room} />)}

      <ExecutiveSuite />
      <SupportInteriors />
      <WallArt />
    </group>
  )
}

function SupportInteriors() {
  return (
    <group>
      {/* Backend infrastructure: three compact server racks */}
      <group position={[8, 0, -6]}>
        {[-1.65, 0, 1.65].map((x, i) => <group key={i} position={[x, 0, -2.1]}>
          <mesh castShadow position={[0, 1.05, 0]}><boxGeometry args={[0.92, 2.1, 0.72]} /><meshStandardMaterial color="#26343b" metalness={0.55} roughness={0.35} /></mesh>
          {[0.45, 0.88, 1.31, 1.74].map((y, j) => <group key={j}>
            <mesh position={[0, y, 0.371]}><boxGeometry args={[0.72, 0.27, 0.025]} /><meshStandardMaterial color="#101b22" /></mesh>
            {[-0.22, 0, 0.22].map((dx, k) => <mesh key={k} position={[dx, y, 0.39]}><sphereGeometry args={[0.045, 8, 8]} /><meshStandardMaterial color="#27d7c5" emissive="#27d7c5" emissiveIntensity={0.5} /></mesh>)}
          </group>)}
        </group>)}
      </group>
      {/* Project hub: shared table, screens and meeting seats */}
      <group position={[0, 0, 6]}>
        <mesh castShadow position={[0, 0.72, 0]}><boxGeometry args={[4.5, 0.14, 1.65]} /><meshStandardMaterial color="#344c54" /></mesh>
        {[-1.55, -0.52, 0.52, 1.55].map(x => <mesh key={x} position={[x, 0.36, 0]}><boxGeometry args={[0.09, 0.72, 1.35]} /><meshStandardMaterial color="#26373d" /></mesh>)}
        {[-1.35, 0, 1.35].map(x => <mesh key={x} castShadow position={[x, 0.98, -0.25]}><boxGeometry args={[0.62, 0.42, 0.05]} /><meshStandardMaterial color="#14252d" emissive="#1c8b91" emissiveIntensity={0.5} /></mesh>)}
        {[-1.45, 1.45].map(x => <mesh key={x} position={[x, 0.42, 1.25]}><boxGeometry args={[0.62, 0.12, 0.62]} /><meshStandardMaterial color="#40545b" /></mesh>)}
      </group>
      {/* Cafe table and lounge counter */}
      <group position={[8, 0, 0]}>
        <mesh castShadow position={[0, 0.48, 0]}><cylinderGeometry args={[0.85, 0.85, 0.12, 24]} /><meshStandardMaterial color="#8b6849" /></mesh>
        <mesh position={[0, 0.24, 0]}><cylinderGeometry args={[0.12, 0.16, 0.48, 12]} /><meshStandardMaterial color="#46565a" /></mesh>
        {[-1.2, 1.2].map(x => <mesh key={x} position={[x, 0.42, 0]}><cylinderGeometry args={[0.32, 0.32, 0.12, 12]} /><meshStandardMaterial color="#d0b18a" /></mesh>)}
        <mesh castShadow position={[2.65, 0.62, -1.35]}><boxGeometry args={[1.1, 1.2, 0.55]} /><meshStandardMaterial color="#526b68" /></mesh>
      </group>
      {/* Quiet focus pods */}
      <group position={[8, 0, 6]}>
        {[-1.65, 1.15].map((x, i) => <group key={i} position={[x, 0, 0]}>
          <mesh castShadow position={[0, 0.72, 0]}><boxGeometry args={[1.7, 0.12, 1.35]} /><meshStandardMaterial color="#526b70" /></mesh>
          <mesh castShadow position={[0, 1.22, -0.48]}><boxGeometry args={[0.85, 0.52, 0.05]} /><meshStandardMaterial color="#152a32" emissive="#1c8b91" emissiveIntensity={0.35} /></mesh>
        </group>)}
      </group>
      {/* Creative audio and visual production desk */}
      <group position={[-8, 0, 6]}>
        <mesh castShadow position={[0, 0.72, -1.55]}><boxGeometry args={[4.8, 0.16, 0.75]} /><meshStandardMaterial color="#303b49" /></mesh>
        {[-1.55, 0, 1.55].map(x => <mesh key={x} castShadow position={[x, 1.25, -1.55]}><boxGeometry args={[0.9, 0.85, 0.08]} /><meshStandardMaterial color="#101b26" emissive="#315e78" emissiveIntensity={0.42} /></mesh>)}
        <mesh castShadow position={[0, 0.85, -0.92]}><boxGeometry args={[1.5, 0.16, 0.42]} /><meshStandardMaterial color="#687783" /></mesh>
        {[-2.15, 2.15].map(x => <mesh key={x} position={[x, 0.55, -1.55]}><boxGeometry args={[0.42, 0.9, 0.38]} /><meshStandardMaterial color="#171e29" /></mesh>)}
      </group>
      {/* Deployment wall display */}
      <group position={[-8, 0, 0]}>
        <mesh castShadow position={[0, 1.45, -2.55]}><boxGeometry args={[4.4, 1.5, 0.12]} /><meshStandardMaterial color="#14242c" emissive="#164c56" emissiveIntensity={0.22} /></mesh>
        {[-1.25, 0, 1.25].map((x, i) => <mesh key={i} position={[x, 1.48, -2.46]}><boxGeometry args={[0.9, 0.65, 0.035]} /><meshStandardMaterial color="#173b42" emissive="#27d7c5" emissiveIntensity={0.45} /></mesh>)}
      </group>
    </group>
  )
}

function ExteriorContext() {
  return (
    <group>
      {/* Front darker apron so the building sits on a visible forecourt */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 12.2]}>
        <planeGeometry args={[32, 7.5]} />
        <meshStandardMaterial color="#a8a5ad" roughness={0.96} />
      </mesh>

      {/* Entrance walk */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 10.6]}>
        <planeGeometry args={[7.2, 4.2]} />
        <meshStandardMaterial color="#d8d5db" roughness={0.92} />
      </mesh>

      {/* Low landscape strips tight to the slab so they stay in frame */}
      <LandscapeBed position={[-15.7, 0.01, 0]} size={[3.1, 21.5]} color="#a7b696" />
      <LandscapeBed position={[15.7, 0.01, 0]} size={[3.1, 21.5]} color="#9eb08d" />
      <LandscapeBed position={[0, 0.01, -12.1]} size={[29.8, 2.8]} color="#aebc9b" />
      <LandscapeBed position={[0, 0.01, 16.0]} size={[29.8, 3.0]} color="#9fac8a" />

      {/* Small shrubs that read at current zoom */}
      <ShrubCluster position={[-14.8, 0.04, -7.8]} />
      <ShrubCluster position={[-14.7, 0.04, 7.5]} />
      <ShrubCluster position={[14.6, 0.04, -6.5]} />
      <ShrubCluster position={[14.5, 0.04, 8.4]} />
      <ShrubCluster position={[-7.4, 0.04, -11.8]} />
      <ShrubCluster position={[8.2, 0.04, -11.8]} />
    </group>
  )
}

function ExecutiveSuite() {
  const mgmt = ROOM_BY_ID.mgmt
  if (!mgmt) return null

  const [cx, cz] = mgmt.position

  return (
    <group position={[cx, 0, cz]}>
      {/* Area rug under the orchestration workspace */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -0.35]}>
        <planeGeometry args={[4.9, 2.5]} />
        <meshStandardMaterial color="#e8dcc6" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, -0.35]}>
        <ringGeometry args={[1.75, 2.18, 32]} />
        <meshStandardMaterial color="#b88b4a" roughness={0.9} />
      </mesh>

      {/* Console cabinet against the back wall */}
      <group position={[0.95, 0, -2.1]}>
        <mesh castShadow receiveShadow position={[0, 0.7, 0]}>
          <boxGeometry args={[2.2, 1.0, 0.42]} />
          <meshStandardMaterial color="#5b3a24" roughness={0.72} />
        </mesh>
        <mesh castShadow position={[-0.72, 0.7, 0.23]}>
          <cylinderGeometry args={[0.04, 0.04, 0.06, 10]} />
          <meshStandardMaterial color="#c9a35a" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh castShadow position={[0, 0.7, 0.23]}>
          <cylinderGeometry args={[0.04, 0.04, 0.06, 10]} />
          <meshStandardMaterial color="#c9a35a" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh castShadow position={[0.72, 0.7, 0.23]}>
          <cylinderGeometry args={[0.04, 0.04, 0.06, 10]} />
          <meshStandardMaterial color="#c9a35a" metalness={0.6} roughness={0.3} />
        </mesh>

        {/* Lamp */}
        <mesh castShadow position={[-0.78, 1.3, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 0.28, 10]} />
          <meshStandardMaterial color="#d1b26c" metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh castShadow position={[-0.78, 1.56, 0]}>
          <coneGeometry args={[0.24, 0.34, 14]} />
          <meshStandardMaterial color="#f2ead7" roughness={0.92} />
        </mesh>

        {/* Trophy / award */}
        <mesh castShadow position={[0.6, 1.3, 0]}>
          <cylinderGeometry args={[0.06, 0.09, 0.3, 10]} />
          <meshStandardMaterial color="#c9a35a" metalness={0.75} roughness={0.24} />
        </mesh>
        <mesh castShadow position={[0.6, 1.53, 0]}>
          <octahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial color="#e0c070" metalness={0.8} roughness={0.2} />
        </mesh>

        {/* Books */}
        <mesh castShadow position={[0.02, 1.25, 0]}>
          <boxGeometry args={[0.14, 0.22, 0.18]} />
          <meshStandardMaterial color="#8b1e3f" roughness={0.6} />
        </mesh>
        <mesh castShadow position={[0.2, 1.24, 0]}>
          <boxGeometry args={[0.14, 0.2, 0.18]} />
          <meshStandardMaterial color="#274c77" roughness={0.6} />
        </mesh>
      </group>

      {/* Visitor chairs for 1:1 meetings */}
      <ExecutiveChair position={[-1.55, 0, -0.55]} rotation={0.26} />
      <ExecutiveChair position={[-0.85, 0, -0.65]} rotation={-0.18} />

      {/* Side table between visitor chairs */}
      <group position={[-1.18, 0, -0.98]}>
        <mesh castShadow position={[0, 0.34, 0]}>
          <cylinderGeometry args={[0.22, 0.26, 0.08, 18]} />
          <meshStandardMaterial color="#6b4d2e" roughness={0.58} />
        </mesh>
        <mesh castShadow position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.06, 0.08, 0.3, 10]} />
          <meshStandardMaterial color="#2c2c30" metalness={0.45} roughness={0.42} />
        </mesh>
        <mesh castShadow position={[0.02, 0.46, 0.01]}>
          <cylinderGeometry args={[0.08, 0.08, 0.05, 18]} />
          <meshStandardMaterial color="#f2f2f2" roughness={0.9} />
        </mesh>
      </group>

      {/* Statement plants */}
      <ExecutivePlant position={[-2.55, 0, -2.1]} scale={1.1} />
      <ExecutivePlant position={[2.3, 0, -2.05]} scale={1.22} />
    </group>
  )
}

function LandscapeBed({
  position,
  size,
  color,
}: {
  position: [number, number, number]
  size: [number, number]
  color: string
}) {
  return (
    <group position={position}>
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.004, 0]}>
        <planeGeometry args={size} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
    </group>
  )
}

function WallArt() {
  return (
    <group position={[0.9, 2.68, BUILDING.minZ + 0.12]}>
      <Html transform distanceFactor={8.5}>
        <div
          style={{
            width: '210px',
            padding: '8px',
            background: '#f4f1ea',
            border: '6px solid #3b2a1d',
            borderRadius: '4px',
            boxShadow: '0 10px 24px rgba(0,0,0,0.18)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <img
            src="/icon.svg"
            alt="Agent Village"
            style={{ display: 'block', width: '100%', height: 'auto' }}
          />
        </div>
      </Html>
    </group>
  )
}

function ExecutiveChair({
  position,
  rotation = 0,
}: {
  position: [number, number, number]
  rotation?: number
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh castShadow position={[0, 0.38, 0]}>
        <boxGeometry args={[0.72, 0.16, 0.68]} />
        <meshStandardMaterial color="#7d1838" roughness={0.72} />
      </mesh>
      <mesh castShadow position={[0, 0.82, 0.22]}>
        <boxGeometry args={[0.72, 0.78, 0.12]} />
        <meshStandardMaterial color="#7d1838" roughness={0.72} />
      </mesh>
      <mesh castShadow position={[-0.3, 0.56, 0]}>
        <boxGeometry args={[0.1, 0.38, 0.62]} />
        <meshStandardMaterial color="#5e122a" roughness={0.76} />
      </mesh>
      <mesh castShadow position={[0.3, 0.56, 0]}>
        <boxGeometry args={[0.1, 0.38, 0.62]} />
        <meshStandardMaterial color="#5e122a" roughness={0.76} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.34, 10]} />
        <meshStandardMaterial color="#26262c" metalness={0.55} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.04, 18]} />
        <meshStandardMaterial color="#26262c" metalness={0.55} roughness={0.42} />
      </mesh>
    </group>
  )
}

function ExecutivePlant({
  position,
  scale = 1,
}: {
  position: [number, number, number]
  scale?: number
}) {
  return (
    <group position={position} scale={scale}>
      <mesh castShadow position={[0, 0.28, 0]}>
        <cylinderGeometry args={[0.3, 0.22, 0.56, 14]} />
        <meshStandardMaterial color="#836148" roughness={0.7} />
      </mesh>
      <mesh castShadow position={[0, 0.95, 0]}>
        <icosahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial color="#3f7b48" roughness={0.72} />
      </mesh>
      <mesh castShadow position={[-0.18, 1.2, 0.06]}>
        <icosahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial color="#5e9a64" roughness={0.7} />
      </mesh>
      <mesh castShadow position={[0.2, 1.16, -0.08]}>
        <icosahedronGeometry args={[0.27, 0]} />
        <meshStandardMaterial color="#4f8b58" roughness={0.7} />
      </mesh>
    </group>
  )
}

function ShrubCluster({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.38, 0]}>
        <icosahedronGeometry args={[0.46, 0]} />
        <meshStandardMaterial color="#7ca06b" roughness={0.96} />
      </mesh>
      <mesh castShadow position={[0.46, 0.3, 0.14]}>
        <icosahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial color="#6c8e5d" roughness={0.96} />
      </mesh>
      <mesh castShadow position={[-0.42, 0.28, -0.08]}>
        <icosahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color="#8cad74" roughness={0.96} />
      </mesh>
    </group>
  )
}

function SolidWall({ x, z, w, d, h }: { x: number; z: number; w: number; d: number; h: number }) {
  return (
    <mesh castShadow receiveShadow position={[x, h / 2, z]}>
      <boxGeometry args={[w, h, d]} />
      <meshStandardMaterial color="#9c9ca2" roughness={0.85} metalness={0.04} />
    </mesh>
  )
}

function GlassWall({ x, z, w, d, h }: { x: number; z: number; w: number; d: number; h: number }) {
  return (
    <mesh castShadow position={[x, h / 2, z]}>
      <boxGeometry args={[w, h, d]} />
      <meshPhysicalMaterial
        color="#e8f0f5"
        transmission={0.6}
        thickness={0.3}
        roughness={0.08}
        ior={1.4}
        transparent
        opacity={0.55}
        clearcoat={0.4}
        clearcoatRoughness={0.1}
      />
    </mesh>
  )
}
