import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  BallCollider,
  Physics,
  RigidBody,
  type RapierRigidBody,
} from "@react-three/rapier";
import * as THREE from "three";

/**
 * Physics playground for the tech stack: labelled spheres are pulled
 * toward the centre, collide with each other, and get shoved around by
 * an invisible collider that follows the pointer.
 */

const TECH = [
  "Java",
  "Spring Boot",
  "Spring AI",
  "RAG",
  "Gemini",
  "pgvector",
  "Postgres",
  "MongoDB",
  "React",
  "Next.js",
  "Node.js",
  "Express",
  "Tailwind",
  "NATS",
  "Keycloak",
  "JWT",
  "SQL",
  "Git",
  "AWS",
];

const PALETTE = [
  { bg: "#262b34", fg: "#5eead4" },
  { bg: "#2dd4bf", fg: "#16191f" },
  { bg: "#e8eaed", fg: "#16191f" },
];

/** Equirectangular label texture — text sits at u=0.25, which faces +z. */
function makeTexture(label: string, bg: string, fg: string) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let size = 96;
  const font = (s: number) =>
    `600 ${s}px "IBM Plex Sans", ui-sans-serif, sans-serif`;
  ctx.font = font(size);
  while (ctx.measureText(label).width > 250 && size > 36) {
    size -= 4;
    ctx.font = font(size);
  }
  ctx.fillText(label, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

const sphere = new THREE.SphereGeometry(1, 48, 48);
const PULL = new THREE.Vector3(-40, -110, -40);
const rand = (spread: number) => (Math.random() - 0.5) * spread;

function Bubble({
  material,
  scale,
}: {
  material: THREE.Material;
  scale: number;
}) {
  const body = useRef<RapierRigidBody>(null);
  const v = useMemo(() => new THREE.Vector3(), []);
  // spawn off-screen so they rush in when the section appears
  const start = useMemo<[number, number, number]>(
    () => [rand(40), rand(30) - 20, rand(10) - 5],
    [],
  );

  useFrame((_, dt) => {
    const b = body.current;
    if (!b) return;
    const p = b.translation();
    v.set(p.x, p.y, p.z)
      .normalize()
      .multiply(PULL)
      .multiplyScalar(Math.min(dt, 0.1) * scale);
    b.applyImpulse(v, true);
  });

  return (
    <RigidBody
      ref={body}
      position={start}
      colliders={false}
      linearDamping={0.75}
      friction={0.2}
      restitution={0.4}
      lockRotations
    >
      <BallCollider args={[scale]} />
      <mesh geometry={sphere} material={material} scale={scale} />
    </RigidBody>
  );
}

type PointerRef = RefObject<{ x: number; y: number; active: boolean }>;

function Pointer({ pointer }: { pointer: PointerRef }) {
  const body = useRef<RapierRigidBody>(null);
  const target = useMemo(() => new THREE.Vector3(0, 0, 50), []);
  useFrame(({ viewport }) => {
    const p = pointer.current;
    if (p.active) {
      target.set((p.x * viewport.width) / 2, (p.y * viewport.height) / 2, 0);
    } else {
      target.set(0, 0, 50); // park it far away
    }
    body.current?.setNextKinematicTranslation(target);
  });
  return (
    <RigidBody
      ref={body}
      type="kinematicPosition"
      colliders={false}
      position={[0, 0, 50]}
    >
      <BallCollider args={[1.4]} />
    </RigidBody>
  );
}

function Scene({ pointer, paused }: { pointer: PointerRef; paused: boolean }) {
  const bubbles = useMemo(
    () =>
      TECH.map((label, i) => {
        const { bg, fg } = PALETTE[i % PALETTE.length];
        const map = makeTexture(label, bg, fg);
        return {
          label,
          scale: 0.8 + Math.random() * 0.4,
          material: new THREE.MeshStandardMaterial({
            map,
            roughness: 0.35,
            metalness: 0.1,
            emissiveMap: map,
            emissive: new THREE.Color("#ffffff"),
            emissiveIntensity: 0.18,
          }),
        };
      }),
    [],
  );

  useEffect(
    () => () =>
      bubbles.forEach(({ material }) => {
        material.map?.dispose();
        material.dispose();
      }),
    [bubbles],
  );

  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[6, 10, 12]} intensity={1.6} />
      <pointLight position={[-10, -4, 8]} intensity={60} color="#2dd4bf" />
      <Physics gravity={[0, 0, 0]} paused={paused}>
        <Pointer pointer={pointer} />
        {bubbles.map((b) => (
          <Bubble key={b.label} material={b.material} scale={b.scale} />
        ))}
      </Physics>
    </>
  );
}

export default function TechBubbles() {
  const wrap = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0, active: false });
  const [seen, setSeen] = useState(false);
  const [inView, setInView] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    document.fonts.ready.then(() => setFontsReady(true));
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setSeen(true);
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onMove = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    pointer.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.current.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    pointer.current.active = true;
  };

  return (
    <div
      ref={wrap}
      onPointerMove={onMove}
      onPointerLeave={() => (pointer.current.active = false)}
      className="absolute inset-0"
      data-cursor
    >
      {seen && fontsReady && (
        <Canvas
          dpr={[1, 1.75]}
          frameloop={inView ? "always" : "never"}
          camera={{ position: [0, 0, 20], fov: 32 }}
          gl={{ alpha: true, antialias: true }}
        >
          <Scene pointer={pointer} paused={!inView} />
        </Canvas>
      )}
    </div>
  );
}
