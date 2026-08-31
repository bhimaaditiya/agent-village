export function Stage() {
  return (
    <>
      {/* Ambient fill so unlit polished concrete still reads */}
      <ambientLight intensity={0.3} />

      {/* Key directional light — sun coming from the south-west */}
      <directionalLight
        position={[12, 18, 8]}
        intensity={1.1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-25}
        shadow-camera-right={25}
        shadow-camera-top={25}
        shadow-camera-bottom={-25}
        shadow-camera-near={1}
        shadow-camera-far={80}
        shadow-bias={-0.0005}
      />

      {/* Fill light from the opposite side, no shadows */}
      <directionalLight position={[-10, 10, -8]} intensity={0.25} />
    </>
  )
}
