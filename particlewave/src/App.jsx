import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'

function ParticleWave() {
  const meshRef = useRef()
  const materialRef = useRef()
  
  const gridSize = 100
  const spacing = 0.3
  const gridHalf = (gridSize * spacing) / 2
  
  const { positions, initialPositions, sizes } = useMemo(() => {
    const positions = new Float32Array(gridSize * gridSize * 3)
    const initialPositions = new Float32Array(gridSize * gridSize * 2)
    const sizes = new Float32Array(gridSize * gridSize)
    
    let index = 0
    let sizeIndex = 0
    
    for (let x = 0; x < gridSize; x++) {
      for (let z = 0; z < gridSize; z++) {
        const posX = x * spacing - gridHalf
        const posZ = z * spacing - gridHalf
        
        positions[index] = posX
        positions[index + 1] = 0
        positions[index + 2] = posZ
        
        initialPositions[index] = posX
        initialPositions[index + 1] = posZ
        
        sizes[sizeIndex] = 0.5
        
        index += 3
        sizeIndex += 1
      }
    }
    
    return { positions, initialPositions, sizes }
  }, [])
  
  useFrame((state) => {
    if (!meshRef.current || !materialRef.current) return
    
    const time = state.clock.getElapsedTime()
    const positionAttribute = meshRef.current.geometry.attributes.position
    const sizeAttribute = materialRef.current.uniforms.size.value
    
    for (let i = 0; i < gridSize * gridSize; i++) {
      const i3 = i * 3
      const x = initialPositions[i * 2]
      const z = initialPositions[i * 2 + 1]
      
      const wave1 = Math.sin(x * 0.5 + time * 0.8) * Math.cos(z * 0.5 + time * 0.6) * 1.5
      const wave2 = Math.sin(x * 0.8 - time * 1.2) * Math.cos(z * 0.3 + time * 0.9) * 0.8
      const wave3 = Math.sin((x + z) * 0.4 + time * 0.5) * 0.5
      
      const y = wave1 + wave2 + wave3
      positionAttribute.array[i3 + 1] = y
      
      const sizeScale = 0.3 + (y + 2.8) * 0.15
      sizeAttribute[i] = Math.max(0.2, sizeScale)
    }
    
    positionAttribute.needsUpdate = true
    materialRef.current.uniforms.size.needsUpdate = true
  })
  
  const uniforms = useMemo(() => ({
    size: { value: sizes },
    pointTexture: {
      value: new THREE.TextureLoader().load(
        'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2NCIgaGVpZ2h0PSI2NCI+PGNpcmNsZSBjeD0iMzIiIGN5PSIzMiIgcj0iMjgiIGZpbGw9IndoaXRlIi8+PC9zdmc+'
      )
    }
  }), [sizes])
  
  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={gridSize * gridSize}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={`
          attribute float size;
          varying vec3 vPosition;
          void main() {
            vPosition = position;
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = size * (300.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
          }
        `}
        fragmentShader={`
          uniform sampler2D pointTexture;
          varying vec3 vPosition;
          void main() {
            float alpha = 1.0;
            float depth = -vPosition.z / 40.0;
            alpha = 1.0 - smoothstep(0.3, 1.0, depth);
            gl_FragColor = vec4(1.0, 1.0, 1.0, alpha);
          }
        `}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

function App() {
  return (
    <Canvas
      camera={{ position: [5, 8, 15], fov: 60, near: 0.1, far: 100 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false }}
      style={{ background: '#000000' }}
    >
      <fog attach="fog" args={['#000000', 20, 60]} />
      <ParticleWave />
      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={5}
        maxDistance={50}
        maxPolarAngle={Math.PI / 2.1}
      />
    </Canvas>
  )
}

export default App
