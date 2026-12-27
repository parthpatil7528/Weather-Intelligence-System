import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function WeatherParticles({ weatherCode, isNight }) {
  const pointsRef = useRef();
  
  const count = 350;
  const [positions, speeds, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const col = new Float32Array(count * 3);

    const isRain = weatherCode >= 51 && weatherCode <= 82;
    const isSnow = weatherCode >= 71 && weatherCode <= 86;
    const isStorm = weatherCode >= 95;

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10;

      spd[i] = isRain ? 0.25 + Math.random() * 0.35 : isSnow ? 0.03 + Math.random() * 0.05 : 0.01 + Math.random() * 0.02;

      if (isRain || isStorm) {
        col[i * 3] = 0.35; col[i * 3 + 1] = 0.65; col[i * 3 + 2] = 0.95;
      } else if (isSnow) {
        col[i * 3] = 0.9; col[i * 3 + 1] = 0.95; col[i * 3 + 2] = 1.0;
      } else if (isNight) {
        col[i * 3] = 1.0; col[i * 3 + 1] = 1.0; col[i * 3 + 2] = 0.9;
      } else {
        // Sun rays & dust motes
        col[i * 3] = 1.0; col[i * 3 + 1] = 0.85; col[i * 3 + 2] = 0.45;
      }
    }
    return [pos, spd, col];
  }, [weatherCode, isNight]);

  useFrame(({ pointer, clock }) => {
    if (!pointsRef.current) return;
    const geom = pointsRef.current.geometry;
    const posAttr = geom.attributes.position;
    const arr = posAttr.array;

    const isRain = weatherCode >= 51 && weatherCode <= 82;
    const isSnow = weatherCode >= 71 && weatherCode <= 86;

    for (let i = 0; i < count; i++) {
      if (isRain) {
        arr[i * 3 + 1] -= speeds[i] * 2.2;
        arr[i * 3] += 0.025; // angled rain drift
        if (arr[i * 3 + 1] < -5) arr[i * 3 + 1] = 5;
      } else if (isSnow) {
        arr[i * 3 + 1] -= speeds[i];
        arr[i * 3] += Math.sin(clock.getElapsedTime() + i) * 0.012;
        if (arr[i * 3 + 1] < -5) arr[i * 3 + 1] = 5;
      } else {
        // Floating dust / golden sun-rays or twinkling stars
        arr[i * 3 + 1] += Math.sin(clock.getElapsedTime() * 0.6 + i) * 0.003;
        arr[i * 3] += pointer.x * 0.003;
        arr[i * 3 + 2] += pointer.y * 0.003;
      }
    }
    posAttr.needsUpdate = true;

    // Subtle parallax rotation
    pointsRef.current.rotation.y = pointer.x * 0.18;
    pointsRef.current.rotation.x = -pointer.y * 0.18;
  });

  return (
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
        size={weatherCode >= 51 && weatherCode <= 82 ? 0.085 : 0.13}
        vertexColors
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

export default function WeatherAtmosphere3D({ weatherCode = 0, isNight = false }) {
  const [webGlSupported, setWebGlSupported] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) setWebGlSupported(false);
    } catch {
      setWebGlSupported(false);
    }
  }, []);

  if (!webGlSupported) {
    return (
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', opacity: 0.4 }}>
        <div className="aurora-hero" style={{ width: '100%', height: '100%' }} />
      </div>
    );
  }

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', borderRadius: 'inherit' }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 60 }}
        gl={{ alpha: true, antialias: true }}
        style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <ambientLight intensity={1} />
        <WeatherParticles weatherCode={weatherCode} isNight={isNight} />
      </Canvas>
    </div>
  );
}
