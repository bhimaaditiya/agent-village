import { Text } from '@react-three/drei'
import { RoomDef, ACCENT_FLOOR, ACCENT_LABEL } from '../state/rooms'

interface Props {
  room: RoomDef
}

export function Room({ room }: Props) {
  const [cx, cz] = room.position
  const [w, d] = room.size
  const floorColor = ACCENT_FLOOR[room.accent]
  const labelColor = ACCENT_LABEL[room.accent]

  return (
    <group position={[cx, 0, cz]}>
      {/* Tinted floor inset — slightly above main floor to prevent z-fighting */}
      <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <planeGeometry args={[w - 0.5, d - 0.5]} />
        <meshStandardMaterial
          color={floorColor}
          roughness={0.55}
          metalness={0.02}
        />
      </mesh>

      {/* Room label, flat on floor */}
      <Text
        position={[0, 0.018, d / 2 - 0.7]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.42}
        color={labelColor}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.005}
        outlineColor="#ffffff"
        outlineOpacity={0.6}
      >
        {room.label}
      </Text>
    </group>
  )
}
