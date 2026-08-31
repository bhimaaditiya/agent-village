import { useRef, useEffect } from 'react'
import { OrthographicCamera, OrbitControls } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'

const ISO_ANGLE = Math.atan(1 / Math.sqrt(2))    // ~35.264°
const ZOOM = 38
const CAM_DIST = 22                              // distance along iso ray

/**
 * Locked iso camera with constrained orbit.
 * - Orthographic so the view stays Sims-style flat
 * - OrbitControls allow Y rotation + zoom, NO PAN (so you can't fly into walls)
 * - Polar angle is clamped to a narrow band around the iso angle
 */
export function CameraRig() {
  const camRef = useRef<THREE.OrthographicCamera>(null)
  const { size } = useThree()

  useEffect(() => {
    if (!camRef.current) return
    camRef.current.zoom = ZOOM
    camRef.current.updateProjectionMatrix()
  }, [size])

  return (
    <>
      <OrthographicCamera
        ref={camRef}
        makeDefault
        position={[CAM_DIST, CAM_DIST, CAM_DIST]}
        rotation={[-ISO_ANGLE, Math.PI / 4, 0]}
        near={-200}
        far={400}
        zoom={ZOOM}
      />
      <OrbitControls
        enableRotate
        enableZoom
        enablePan={false}                       // <- no flying into walls
        target={[0, 1.0, 0]}                    // orbit around building center
        minZoom={22}
        maxZoom={72}
        minPolarAngle={Math.PI / 4.2}           // narrow band around iso
        maxPolarAngle={Math.PI / 3.2}
        rotateSpeed={0.55}
        zoomSpeed={0.65}
      />
    </>
  )
}
