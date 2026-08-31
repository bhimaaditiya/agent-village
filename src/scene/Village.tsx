import { Canvas } from '@react-three/fiber'
import { Environment, ContactShadows } from '@react-three/drei'
import { CameraRig } from './CameraRig'
import { Stage } from './Stage'
import { Building } from './Building'
import { Agents } from './Agents'

export function Village() {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      style={{ background: 'linear-gradient(180deg, #1a1a1e 0%, #0e0e12 100%)' }}
    >
      <CameraRig />
      <Stage />
      <Building />
      <Agents />

      <ContactShadows
        position={[0, 0.01, 0]}
        opacity={0.4}
        scale={60}
        blur={2.4}
        far={20}
        resolution={1024}
        color="#000000"
      />

      <Environment preset="city" background={false} />
    </Canvas>
  )
}
