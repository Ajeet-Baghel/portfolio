import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Site-wide 3D galaxy, fixed behind every section:
 *   - a spiral galaxy of additive point-stars (warm core → teal/violet arms)
 *   - a deep star sphere for parallax depth
 *   - a few soft nebula sprites
 * It spins slowly, leans toward the pointer, and the camera flies over
 * and through it as the page scrolls. Replaces the old hero particle
 * field, so the page doesn't gain another WebGL context.
 */

const GALAXY = {
  count: 14000,
  radius: 9,
  branches: 4,
  spin: 0.9,
  randomness: 0.35,
  randomnessPower: 3,
  inside: new THREE.Color("#ffe8c2"),
  outsideA: new THREE.Color("#2dd4bf"),
  outsideB: new THREE.Color("#8b5cf6"),
};

/** Round, soft-edged dot so stars aren't drawn as squares. */
function makeDot(soft = 0) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25 + soft, "rgba(255,255,255,0.85)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function Spiral({ dot }: { dot: THREE.Texture }) {
  const ref = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const { count, radius, branches, spin, randomness, randomnessPower } = GALAXY;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const tmp = new THREE.Color();
    const jitter = (r: number) =>
      Math.pow(Math.random(), randomnessPower) *
      (Math.random() < 0.5 ? 1 : -1) *
      randomness *
      r;

    for (let i = 0; i < count; i++) {
      // bias toward the core so it reads as a dense bright bulge
      const r = Math.pow(Math.random(), 1.6) * radius;
      const branch = ((i % branches) / branches) * Math.PI * 2;
      const angle = branch + r * spin;
      positions[i * 3] = Math.cos(angle) * r + jitter(r);
      positions[i * 3 + 1] = jitter(r) * 0.35;
      positions[i * 3 + 2] = Math.sin(angle) * r + jitter(r);

      const outer = i % 3 === 0 ? GALAXY.outsideB : GALAXY.outsideA;
      tmp.copy(GALAXY.inside).lerp(outer, Math.min(1, r / (radius * 0.75)));
      colors.set([tmp.r, tmp.g, tmp.b], i * 3);
    }
    return { positions, colors };
  }, []);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.03;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={dot}
        size={0.07}
        sizeAttenuation
        vertexColors
        transparent
        opacity={0.9}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function StarSphere({ dot }: { dot: THREE.Texture }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const n = 3000;
    const p = new Float32Array(n * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      v.randomDirection().multiplyScalar(25 + Math.random() * 35);
      p.set([v.x, v.y, v.z], i * 3);
    }
    return p;
  }, []);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y -= delta * 0.004;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={dot}
        color="#dbe7ff"
        size={0.22}
        sizeAttenuation
        transparent
        opacity={0.8}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

const CLOUDS: { pos: [number, number, number]; scale: number; color: string; opacity: number }[] = [
  { pos: [-9, 2, -14], scale: 18, color: "#2dd4bf", opacity: 0.1 },
  { pos: [10, -1, -16], scale: 20, color: "#8b5cf6", opacity: 0.12 },
  { pos: [2, -6, -12], scale: 16, color: "#2563eb", opacity: 0.1 },
  { pos: [0, 0, 0], scale: 7, color: "#ffd9a8", opacity: 0.1 }, // core glow
];

function Nebulae({ cloud }: { cloud: THREE.Texture }) {
  return (
    <>
      {CLOUDS.map((c, i) => (
        <sprite key={i} position={c.pos} scale={c.scale}>
          <spriteMaterial
            map={cloud}
            color={c.color}
            transparent
            opacity={c.opacity}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ))}
    </>
  );
}

/** Camera rig: scroll flies the camera around and down onto the disc; pointer adds parallax. */
function Rig({
  reduced,
  dimRef,
}: {
  reduced: boolean;
  dimRef: RefObject<HTMLDivElement | null>;
}) {
  const { camera, invalidate } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const target = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    // reduced motion renders on demand — repaint when the page scrolls
    const onScroll = () => invalidate();
    if (reduced) window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, [reduced, invalidate]);

  useFrame(() => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = window.scrollY / max; // 0 at the top → 1 at the bottom
    // start high and off to the side, sweep around and dive toward the disc
    const angle = 0.6 + p * Math.PI * 0.9;
    const dist = 11 - p * 5;
    const height = 6.5 - p * 5;
    const px = reduced ? 0 : pointer.current.x * 0.8;
    const py = reduced ? 0 : -pointer.current.y * 0.5;
    target.set(Math.sin(angle) * dist + px, height + py, Math.cos(angle) * dist);
    camera.position.lerp(target, reduced ? 1 : 0.05);
    // Look straight at the core, then shift the lens so the core always sits
    // ~70% across the screen (behind the bull, clear of the text column)
    // whatever angle the scroll has swung the camera to.
    camera.lookAt(0, 0, 0);
    const cam = camera as THREE.PerspectiveCamera;
    if (cam.filmOffset !== -7) {
      cam.filmOffset = -7;
      cam.updateProjectionMatrix();
    }

    // full brightness in the hero, dimmed behind the reading sections
    if (dimRef.current) {
      const k = Math.min(1, window.scrollY / (window.innerHeight * 0.8));
      dimRef.current.style.opacity = String(1 - k * 0.55);
    }
  });
  return null;
}

export default function GalaxyBackground() {
  const reduced = useMemo(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    []
  );
  const dot = useMemo(() => makeDot(), []);
  const cloud = useMemo(() => makeDot(0.2), []);
  const dim = useRef<HTMLDivElement>(null);
  useEffect(
    () => () => {
      dot.dispose();
      cloud.dispose();
    },
    [dot, cloud]
  );

  return (
    <div ref={dim} aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [7, 6.5, 10], fov: 60, near: 0.1, far: 200 }}
        gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
        frameloop={reduced ? "demand" : "always"}
      >
        <StarSphere dot={dot} />
        <Nebulae cloud={cloud} />
        <Spiral dot={dot} />
        <Rig reduced={reduced} dimRef={dim} />
      </Canvas>
      {/* vignette keeps text readable over the bright core */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(22,25,31,0.55)_100%)]" />
    </div>
  );
}
