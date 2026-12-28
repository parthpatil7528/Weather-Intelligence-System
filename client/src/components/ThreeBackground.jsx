import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeBackground() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 5, 15);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Mouse movement tracking for parallax and reactions
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handleMouseMove = (e) => {
      mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // 1. Undulating Particle Wave
    const particleCount = 600;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const colorCyan = new THREE.Color('#22D3EE');
    const colorViolet = new THREE.Color('#A855F7');

    for (let i = 0; i < particleCount; i++) {
      const x = (Math.random() - 0.5) * 35;
      const z = (Math.random() - 0.5) * 25;
      const y = (Math.random() - 0.5) * 5 - 2;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const mixed = Math.random() > 0.5 ? colorCyan : colorViolet;
      colors[i * 3] = mixed.r;
      colors[i * 3 + 1] = mixed.g;
      colors[i * 3 + 2] = mixed.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.15,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });

    const particleSystem = new THREE.Points(geometry, material);
    scene.add(particleSystem);

    // 2. Floating Luminous Bokeh Orbs
    const orbCount = 18;
    const orbs = [];
    const orbGroup = new THREE.Group();

    for (let i = 0; i < orbCount; i++) {
      const radius = 0.4 + Math.random() * 0.8;
      const orbGeo = new THREE.SphereGeometry(radius, 24, 24);
      const isCyan = Math.random() > 0.5;
      const orbMat = new THREE.MeshBasicMaterial({
        color: isCyan ? '#22D3EE' : '#A855F7',
        transparent: true,
        opacity: 0.25 + Math.random() * 0.25,
        blending: THREE.AdditiveBlending
      });

      const orb = new THREE.Mesh(orbGeo, orbMat);
      orb.position.set(
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 20 - 5
      );
      orb.userData = {
        speedX: (Math.random() - 0.5) * 0.01,
        speedY: 0.005 + Math.random() * 0.01,
        initialY: orb.position.y
      };
      orbGroup.add(orb);
      orbs.push(orb);
    }
    scene.add(orbGroup);

    // Animation loop
    let animationFrameId;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Smooth mouse damping
      mouse.x += (mouse.targetX - mouse.x) * 0.05;
      mouse.y += (mouse.targetY - mouse.y) * 0.05;

      camera.position.x = mouse.x * 2;
      camera.position.y = 5 + mouse.y * 2;
      camera.lookAt(0, 0, 0);

      // Undulate particle wave
      const posAttr = particleSystem.geometry.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < particleCount; i++) {
        const x = arr[i * 3];
        const z = arr[i * 3 + 2];
        arr[i * 3 + 1] = Math.sin(x * 0.3 + elapsedTime * 1.5) * Math.cos(z * 0.3 + elapsedTime * 1.2) * 1.5 - 2;
      }
      posAttr.needsUpdate = true;
      particleSystem.rotation.y = elapsedTime * 0.03 + mouse.x * 0.15;

      // Drift bokeh orbs
      orbs.forEach((orb) => {
        orb.position.y += Math.sin(elapsedTime + orb.position.x) * 0.008;
        orb.position.x += orb.userData.speedX;
        if (orb.position.x > 18) orb.position.x = -18;
        if (orb.position.x < -18) orb.position.x = 18;
      });
      orbGroup.rotation.y = -mouse.x * 0.1;

      renderer.render(scene, camera);
    };

    animate();

    // Window resize handler
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      renderer.dispose();
      geometry.dispose();
      material.dispose();
      orbs.forEach(orb => {
        orb.geometry.dispose();
        orb.material.dispose();
      });
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
      style={{ overflow: 'hidden' }}
    />
  );
}
