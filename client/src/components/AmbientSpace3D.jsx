import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function CosmicField() {
  const pointsRef = useRef();
  const terrainRef = useRef();

  // Generate particle motes (cyan & violet)
  const count = 350;
  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cyan = new THREE.Color('#22D3EE');
    const violet = new THREE.Color('#A855F7');

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 30;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20;

      const mixedColor = Math.random() > 0.5 ? cyan : violet;
      col[i * 3] = mixedColor.r;
      col[i * 3 + 1] = mixedColor.g;
      col[i * 3 + 2] = mixedColor.b;
    }
    return [pos, col];
  }, []);

  // Generate wireframe terrain wave
  const terrainGeometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(40, 30, 24, 18);
    geo.rotateX(-Math.PI / 2.2);
    return geo;
  }, []);

  useFrame(({ clock, pointer }) => {
    const time = clock.getElapsedTime() * 0.2;
    if (pointsRef.current) {
      pointsRef.current.rotation.y = time * 0.05 + pointer.x * 0.1;
      pointsRef.current.rotation.x = pointer.y * 0.1;
    }
    if (terrainRef.current) {
      const posAttribute = terrainRef.current.geometry.attributes.position;
      for (let i = 0; i < posAttribute.count; i++) {
        const x = posAttribute.getX(i);
        const z = posAttribute.getZ(i);
        const y = Math.sin(x * 0.4 + time * 1.5) * Math.cos(z * 0.4 + time * 1.2) * 1.2;
        posAttribute.setY(i, y - 4);
      }
      posAttribute.needsUpdate = true;
      terrainRef.current.rotation.z = time * 0.02;
    }
  });

  return (
    <>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={positions.length / 3}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={colors.length / 3}
            array={colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.12}
          vertexColors
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <mesh ref={terrainRef} geometry={terrainGeometry}>
        <meshBasicMaterial
          color="#22D3EE"
          wireframe
          transparent
          opacity={0.12}
        />
      </mesh>
    </>
  );
}

export default function AmbientSpace3D() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[#03050C]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(34,211,238,0.12)_0%,transparent_45%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_80%,rgba(168,85,247,0.12)_0%,transparent_45%)]" />
      <Canvas
        camera={{ position: [0, 4, 12], fov: 60 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
      >
        <CosmicField />
      </Canvas>
    </div>
  );
}
