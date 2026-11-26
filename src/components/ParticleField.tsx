import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Hero backdrop: a slowly rotating field of mint/slate points with a
 * subtle wave, tilting gently toward the pointer.
 */
const COUNT = 1800;

function Points() {
  const ref = useRef<THREE.Points>(null);
  const pointer = useRef({ x: 0, y: 0 });

  const { positions, colors, base } = useMemo(() => {
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const mint = new THREE.Color("#0f766e");
    const slate = new THREE.Color("#b8b2a3");
    for (let i = 0; i < COUNT; i++) {
      // distribute on a wide, shallow disc
      const r = Math.sqrt(Math.random()) * 9;
      const a = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(a) * r;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 1.2;
      positions[i * 3 + 2] = Math.sin(a) * r;
      const c = slate.clone().lerp(mint, Math.random() ** 3);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    return { positions, colors, base: positions.slice() };
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state) => {
    const pts = ref.current;
    if (!pts) return;
    const t = state.clock.elapsedTime;
    const pos = pts.geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < COUNT; i++) {
      const x = base[i * 3];
      const z = base[i * 3 + 2];
      arr[i * 3 + 1] =
        base[i * 3 + 1] +
        Math.sin(x * 0.6 + t * 0.6) * 0.25 +
        Math.cos(z * 0.5 + t * 0.4) * 0.25;
    }
    pos.needsUpdate = true;
    pts.rotation.y = t * 0.03;
    pts.rotation.x = THREE.MathUtils.lerp(
      pts.rotation.x,
      0.35 + pointer.current.y * 0.08,
      0.04,
    );
    pts.rotation.z = THREE.MathUtils.lerp(
      pts.rotation.z,
      pointer.current.x * 0.06,
      0.04,
    );
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.035}
        vertexColors
        transparent
        opacity={0.85}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  );
}

export default function ParticleField() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 1.2, 7], fov: 55 }}
      gl={{ alpha: true, antialias: false }}
    >
      <Points />
    </Canvas>
  );
}
