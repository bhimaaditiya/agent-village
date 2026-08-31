/**
 * Procedural office furniture. Cheap primitives, no GLTF dependencies.
 * Phase 3: just desk + chair. Phase 7 can add plants and props.
 */

interface DeskProps {
  position: [number, number, number]
  rotation?: number
}

export function Desk({ position, rotation = 0 }: DeskProps) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Top */}
      <mesh castShadow receiveShadow position={[0, 0.75, 0]}>
        <boxGeometry args={[1.6, 0.08, 0.8]} />
        <meshStandardMaterial color="#6b4d2e" roughness={0.6} metalness={0.04} />
      </mesh>

      {/* Front legs */}
      <mesh castShadow position={[-0.7, 0.37, 0.32]}>
        <boxGeometry args={[0.08, 0.74, 0.08]} />
        <meshStandardMaterial color="#3a2a1a" roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0.7, 0.37, 0.32]}>
        <boxGeometry args={[0.08, 0.74, 0.08]} />
        <meshStandardMaterial color="#3a2a1a" roughness={0.8} />
      </mesh>

      {/* Back legs */}
      <mesh castShadow position={[-0.7, 0.37, -0.32]}>
        <boxGeometry args={[0.08, 0.74, 0.08]} />
        <meshStandardMaterial color="#3a2a1a" roughness={0.8} />
      </mesh>
      <mesh castShadow position={[0.7, 0.37, -0.32]}>
        <boxGeometry args={[0.08, 0.74, 0.08]} />
        <meshStandardMaterial color="#3a2a1a" roughness={0.8} />
      </mesh>

      {/* Monitor on desk */}
      <mesh castShadow position={[0, 1.15, -0.2]}>
        <boxGeometry args={[0.7, 0.45, 0.05]} />
        <meshStandardMaterial color="#1a1a1e" roughness={0.4} metalness={0.5} />
      </mesh>
      <mesh castShadow position={[0, 1.15, -0.2]}>
        <boxGeometry args={[0.62, 0.37, 0.02]} />
        <meshStandardMaterial color="#5fa8ff" emissive="#3a7bd5" emissiveIntensity={0.25} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.85, -0.2]}>
        <cylinderGeometry args={[0.04, 0.04, 0.15, 6]} />
        <meshStandardMaterial color="#2a2a2e" />
      </mesh>
    </group>
  )
}

interface ChairProps {
  position: [number, number, number]
  rotation?: number
}

export function Chair({ position, rotation = 0 }: ChairProps) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Seat */}
      <mesh castShadow position={[0, 0.45, 0]}>
        <boxGeometry args={[0.5, 0.08, 0.5]} />
        <meshStandardMaterial color="#26262c" roughness={0.7} />
      </mesh>
      {/* Backrest */}
      <mesh castShadow position={[0, 0.85, 0.21]}>
        <boxGeometry args={[0.5, 0.7, 0.08]} />
        <meshStandardMaterial color="#26262c" roughness={0.7} />
      </mesh>
      {/* Stem */}
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.4, 8]} />
        <meshStandardMaterial color="#3a3a42" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Base */}
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.04, 16]} />
        <meshStandardMaterial color="#3a3a42" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  )
}

interface PlantProps {
  position: [number, number, number]
}

export function Plant({ position }: PlantProps) {
  return (
    <group position={position}>
      {/* Pot */}
      <mesh castShadow position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.22, 0.16, 0.36, 12]} />
        <meshStandardMaterial color="#8b5a3c" roughness={0.7} />
      </mesh>
      {/* Foliage — stacked spheres for a low-poly leaf cluster */}
      <mesh castShadow position={[0, 0.6, 0]}>
        <icosahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color="#3e7d4a" roughness={0.7} />
      </mesh>
      <mesh castShadow position={[0.12, 0.78, -0.08]}>
        <icosahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color="#4d8e58" roughness={0.7} />
      </mesh>
      <mesh castShadow position={[-0.1, 0.82, 0.06]}>
        <icosahedronGeometry args={[0.17, 0]} />
        <meshStandardMaterial color="#5ba066" roughness={0.7} />
      </mesh>
    </group>
  )
}
