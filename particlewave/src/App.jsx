import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

const MAX_POLAR_ANGLE = 1.53;

function ParticleWave() {
  const meshRef = useRef(null);
  const materialRef = useRef(null);
  
  const gridSize = 300;
  const spacing = 0.12;
  const gridHalf = (gridSize * spacing) / 2;
  
  const { positions, initialPositions, sizes } = useMemo(() => {
    const positions = new Float32Array(gridSize * gridSize * 3);
    const initialPositions = new Float32Array(gridSize * gridSize * 2);
    const sizes = new Float32Array(gridSize * gridSize);
    
    let index = 0;
    let sizeIndex = 0;
    
    for (let x = 0; x < gridSize; x++) {
      for (let z = 0; z < gridSize; z++) {
        const posX = x * spacing - gridHalf;
        const posZ = z * spacing - gridHalf;
        
        positions[index] = posX;
        positions[index + 1] = 0;
        positions[index + 2] = posZ;
        
        initialPositions[index] = posX;
        initialPositions[index + 1] = posZ;
        
        sizes[sizeIndex] = 1.0;
        
        index += 3;
        sizeIndex += 1;
      }
    }
    
    return { positions, initialPositions, sizes };
  }, []);
  
  useFrame((state) => {
    if (!meshRef.current || !materialRef.current) return;
    
    const time = state.clock.getElapsedTime();
    const positionAttribute = meshRef.current.geometry.attributes.position;
    const sizeAttribute = materialRef.current.uniforms.size.value;
    
    for (let i = 0; i < gridSize * gridSize; i++) {
      const i3 = i * 3;
      const x = initialPositions[i * 2];
      const z = initialPositions[i * 2 + 1];
      
      const wave1 = Math.sin(x * 0.3 + time * 0.6) * Math.cos(z * 0.3 + time * 0.4) * 2.0;
      const wave2 = Math.sin(x * 0.5 - time * 0.8) * Math.cos(z * 0.2 + time * 0.5) * 1.2;
      const wave3 = Math.sin((x + z) * 0.25 + time * 0.3) * 0.8;
      const wave4 = Math.sin((x - z) * 0.15 - time * 0.2) * 0.6;
      
      const y = wave1 + wave2 + wave3 + wave4;
      positionAttribute.array[i3 + 1] = y;
      
      const baseSize = 0.8;
      const heightBonus = (y + 4.6) * 0.15;
      sizeAttribute[i] = Math.max(0.3, baseSize + heightBonus);
    }
    
    positionAttribute.needsUpdate = true;
    materialRef.current.uniforms.size.needsUpdate = true;
  });
  
  const uniforms = useMemo(() => ({
    size: { value: sizes }
  }), [sizes]);
  
  const vertexShader = 'attribute float size; varying float vHeight; varying float vDepth; void main() { vHeight = position.y; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); vDepth = -mvPosition.z; gl_PointSize = size * (400.0 / -mvPosition.z); gl_Position = projectionMatrix * mvPosition; }';
  
  const fragmentShader = 'varying float vHeight; varying float vDepth; void main() { vec2 center = gl_PointCoord - vec2(0.5); float dist = length(center); if (dist > 0.5) { discard; } float alpha = 1.0 - smoothstep(0.35, 0.5, dist); float brightness = 0.6 + vHeight * 0.08; brightness = clamp(brightness, 0.4, 1.0); float depthFade = 1.0 - smoothstep(20.0, 80.0, vDepth); depthFade = max(depthFade, 0.15); float finalAlpha = alpha * brightness * depthFade; finalAlpha = max(finalAlpha, 0.05); gl_FragColor = vec4(1.0, 1.0, 1.0, finalAlpha); }';
  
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
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function App() {
  const controlsProps = {
    enableDamping: true,
    dampingFactor: 0.05,
    minDistance: 5,
    maxDistance: 80,
    maxPolarAngle: MAX_POLAR_ANGLE,
    autoRotate: false
  };
  
  return (
    <Canvas
      camera={{ position: [8, 12, 25], fov: 55, near: 0.1, far: 200 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      style={{ background: '#000000' }}
    >
      <fog attach="fog" args={['#000000', 30, 100]} />
      <ParticleWave />
      <OrbitControls {...controlsProps} />
    </Canvas>
  );
}

export default App;
