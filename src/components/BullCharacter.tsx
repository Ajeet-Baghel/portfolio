import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { Line, RoundedBox } from "@react-three/drei";
import { AnimatePresence, motion } from "framer-motion";
import * as THREE from "three";
import RailwayTicker from "./RailwayTicker";

/**
 * Original stylized bull head built from primitives, with a small
 * planet-hunting game around it: planets orbit the bull on tilted
 * ellipses; click one and the nearest horn stretches out, skewers it,
 * and snaps back. Head + pupils track the cursor; blinks on a timer.
 */

const COLORS = {
  head: "#2a303b",
  snout: "#3a4250",
  horn: "#e8eaed",
  sclera: "#e6edf3",
  pupil: "#0a0f1c",
  nostril: "#0a0f1c",
  ring: "#2dd4bf",
};

interface PlanetDef {
  name: string; // the tech this planet stands for
  rx: number; // orbit radius along x
  rz: number; // orbit radius along z
  tilt: [number, number]; // orbit plane rotation (x, z)
  speed: number; // rad/s, negative = retrograde
  phase: number;
  size: number;
  color: string;
  ringed?: boolean;
}

const PLANETS: PlanetDef[] = [
  { name: "Java", rx: 1.5, rz: 1.45, tilt: [0.35, 0.15], speed: 0.5, phase: 0, size: 0.17, color: "#f59e0b" },
  { name: "Spring Boot", rx: 1.8, rz: 1.65, tilt: [-0.25, -0.3], speed: 0.38, phase: 2.1, size: 0.16, color: "#84cc16" },
  { name: "Spring AI", rx: 2.1, rz: 1.85, tilt: [0.5, 0.25], speed: 0.28, phase: 4.0, size: 0.18, color: "#a78bfa", ringed: true },
  { name: "React", rx: 1.65, rz: 1.55, tilt: [-0.55, 0.4], speed: -0.42, phase: 1.2, size: 0.14, color: "#61dafb" },
  { name: "PostgreSQL", rx: 2.2, rz: 1.95, tilt: [0.15, -0.45], speed: 0.22, phase: 5.2, size: 0.15, color: "#60a5fa" },
  { name: "MongoDB", rx: 1.95, rz: 1.75, tilt: [-0.1, 0.55], speed: -0.3, phase: 3.3, size: 0.14, color: "#10b981" },
  { name: "Node.js", rx: 1.55, rz: 1.5, tilt: [0.7, -0.2], speed: 0.46, phase: 3.9, size: 0.13, color: "#f87171" },
];

/** Name tag drawn to a canvas — no font download needed in WebGL. */
function makeLabel(text: string, color: string) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.font = `500 54px "IBM Plex Sans", ui-sans-serif, sans-serif`;
  const w = Math.min(ctx.measureText(text).width + 56, 500);
  ctx.fillStyle = "rgba(22,25,31,0.82)";
  ctx.beginPath();
  ctx.roundRect((512 - w) / 2, 24, w, 80, 40);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#e8eaed";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const RESPAWN_S = 3;
const STRETCH_S = 0.16;
const RETRACT_S = 0.3;
const BURST_S = 0.8;
const BURST_N = 48;

// shared scratch objects — avoids per-frame allocations
const UP = new THREE.Vector3(0, 1, 0);
const tmpA = new THREE.Vector3();
const tmpB = new THREE.Vector3();
const tmpDir = new THREE.Vector3();

/** Mutable game state shared between the bull, planets and the lance. */
interface Game {
  aim: THREE.Vector3 | null; // where the head should look while hunting
  pulse: number; // head "snort" bump after a hit, decays to 0
  hunt: {
    planet: number;
    horn: 0 | 1;
    phase: "out" | "back";
    t: number;
    target: THREE.Vector3;
  } | null;
  hornTips: (THREE.Object3D | null)[];
  planets: (THREE.Object3D | null)[];
  deadUntil: number[]; // clock time each planet respawns at (0 = alive)
}

function Horn({ tipRef }: { tipRef: (o: THREE.Object3D | null) => void }) {
  return (
    <mesh position={[0.55, 0.62, 0]} rotation={[0, 0, -0.1]}>
      <torusGeometry args={[0.3, 0.055, 12, 32, Math.PI * 0.75]} />
      <meshStandardMaterial color={COLORS.horn} roughness={0.35} />
      {/* end of the arc (angle 0.75π) — where the lance launches from */}
      <group ref={tipRef} position={[-0.212, 0.212, 0]} />
    </mesh>
  );
}

function Bull({ game }: { game: Game }) {
  const head = useRef<THREE.Group>(null);
  const leftPupil = useRef<THREE.Group>(null);
  const rightPupil = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);

  const pointer = useRef({ x: 0, y: 0 });
  const blinkClock = useRef(0);
  const nextBlink = useRef(2 + Math.random() * 2);
  const blinkPhase = useRef<number | null>(null);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const { x, y } = pointer.current;
    const t = state.clock.elapsedTime;

    if (head.current) {
      // while hunting, snap toward the prey; otherwise follow the cursor
      const yaw = game.aim
        ? THREE.MathUtils.clamp(game.aim.x * 0.4, -0.8, 0.8)
        : x * 0.45;
      const pitch = game.aim
        ? THREE.MathUtils.clamp(-game.aim.y * 0.35, -0.6, 0.6)
        : y * 0.25;
      const k = game.aim ? 0.25 : 0.06;
      head.current.rotation.y = THREE.MathUtils.lerp(head.current.rotation.y, yaw, k);
      head.current.rotation.x = THREE.MathUtils.lerp(head.current.rotation.x, pitch, k);
      head.current.position.y = Math.sin(t * 1.2) * 0.045;

      game.pulse = Math.max(0, game.pulse - delta * 4);
      head.current.scale.setScalar(1 + Math.sin(game.pulse * Math.PI) * 0.06);
    }

    // pupils drift toward cursor
    const px = THREE.MathUtils.clamp(x * 0.05, -0.045, 0.045);
    const py = THREE.MathUtils.clamp(-y * 0.04, -0.04, 0.04);
    for (const p of [leftPupil.current, rightPupil.current]) {
      if (p) {
        p.position.x = THREE.MathUtils.lerp(p.position.x, px, 0.2);
        p.position.y = THREE.MathUtils.lerp(p.position.y, py, 0.2);
      }
    }

    // randomized blink
    blinkClock.current += delta;
    if (blinkPhase.current === null && blinkClock.current > nextBlink.current) {
      blinkPhase.current = 0;
    }
    if (blinkPhase.current !== null && eyes.current) {
      blinkPhase.current += delta / 0.22;
      eyes.current.scale.y = Math.max(
        0.08,
        Math.abs(Math.cos(Math.PI * Math.min(blinkPhase.current, 1)))
      );
      if (blinkPhase.current >= 1) {
        blinkPhase.current = null;
        blinkClock.current = 0;
        nextBlink.current = 2 + Math.random() * 2.5;
        eyes.current.scale.y = 1;
      }
    }
  });

  return (
    <group ref={head}>
      {/* skull */}
      <RoundedBox args={[1.5, 1.15, 1.1]} radius={0.18} smoothness={4}>
        <meshStandardMaterial color={COLORS.head} roughness={0.5} metalness={0.1} />
      </RoundedBox>

      {/* snout */}
      <RoundedBox args={[0.8, 0.5, 0.5]} radius={0.14} smoothness={4} position={[0, -0.28, 0.55]}>
        <meshStandardMaterial color={COLORS.snout} roughness={0.6} />
      </RoundedBox>

      {/* nostrils */}
      {[-0.18, 0.18].map((x) => (
        <mesh key={x} position={[x, -0.3, 0.82]}>
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshStandardMaterial color={COLORS.nostril} roughness={0.4} />
        </mesh>
      ))}

      {/* nose ring */}
      <mesh position={[0, -0.48, 0.8]} rotation={[Math.PI / 6, 0, 0]}>
        <torusGeometry args={[0.09, 0.018, 12, 32]} />
        <meshStandardMaterial
          color={COLORS.ring}
          emissive={COLORS.ring}
          emissiveIntensity={0.5}
          metalness={0.8}
          roughness={0.25}
        />
      </mesh>

      {/* horns — mirrored pair; index 0 = right (+x), 1 = left */}
      <Horn tipRef={(o) => (game.hornTips[0] = o)} />
      <group scale={[-1, 1, 1]}>
        <Horn tipRef={(o) => (game.hornTips[1] = o)} />
      </group>

      {/* ears */}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[s * 0.72, 0.15, -0.05]}
          rotation={[0, 0, s * 0.35]}
          scale={[0.45, 0.22, 0.3]}
        >
          <sphereGeometry args={[0.28, 16, 16]} />
          <meshStandardMaterial color={COLORS.head} roughness={0.55} />
        </mesh>
      ))}

      {/* eyes */}
      <group ref={eyes}>
        {[-1, 1].map((s) => {
          const pupil = s < 0 ? leftPupil : rightPupil;
          return (
            <group key={s} position={[s * 0.32, 0.12, 0.5]}>
              <mesh>
                <sphereGeometry args={[0.14, 24, 24]} />
                <meshStandardMaterial color={COLORS.sclera} roughness={0.25} />
              </mesh>
              <group ref={pupil}>
                <mesh position={[0, 0, 0.115]}>
                  <sphereGeometry args={[0.055, 16, 16]} />
                  <meshStandardMaterial color={COLORS.pupil} roughness={0.15} />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
}

function Planet({
  def,
  index,
  game,
  onHunt,
  onHover,
}: {
  def: PlanetDef;
  index: number;
  game: Game;
  onHunt: (i: number) => void;
  onHover: (i: number, on: boolean) => void;
}) {
  const body = useRef<THREE.Group>(null);
  const hovered = useRef(false);

  const orbit = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      pts.push([Math.cos(a) * def.rx, 0, Math.sin(a) * def.rz]);
    }
    return pts;
  }, [def.rx, def.rz]);

  const label = useMemo(() => makeLabel(def.name, def.color), [def.name, def.color]);
  useEffect(() => () => label.dispose(), [label]);

  useFrame((state, delta) => {
    const g = body.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const a = def.phase + t * def.speed;
    g.position.set(Math.cos(a) * def.rx, 0, Math.sin(a) * def.rz);
    g.rotation.y += delta * 0.8;

    const dead = game.deadUntil[index];
    if (dead && t >= dead) game.deadUntil[index] = 0;
    const goal = game.deadUntil[index] ? 0 : hovered.current ? 1.3 : 1;
    // pop out instantly when hit, grow back smoothly on respawn
    const s = goal === 0 ? 0 : THREE.MathUtils.lerp(g.scale.x, goal, 0.12);
    g.scale.setScalar(s);
  });

  const alive = () => !game.deadUntil[index];

  return (
    <group rotation={[def.tilt[0], 0, def.tilt[1]]}>
      <Line points={orbit} color="#2dd4bf" transparent opacity={0.12} lineWidth={1} />
      <group
        ref={(o) => {
          body.current = o;
          game.planets[index] = o;
        }}
      >
        <mesh>
          <sphereGeometry args={[def.size, 32, 32]} />
          <meshStandardMaterial
            color={def.color}
            emissive={def.color}
            emissiveIntensity={0.35}
            roughness={0.55}
          />
        </mesh>
        {def.ringed && (
          <mesh rotation={[Math.PI / 2.3, 0, 0]}>
            <ringGeometry args={[def.size * 1.45, def.size * 2.1, 48]} />
            <meshStandardMaterial
              color={def.color}
              side={THREE.DoubleSide}
              transparent
              opacity={0.55}
            />
          </mesh>
        )}
        {/* tech name tag — sprites always face the camera */}
        <sprite position={[0, -(def.size + 0.13), 0]} scale={[0.72, 0.18, 1]}>
          <spriteMaterial map={label} transparent depthWrite={false} />
        </sprite>
        {/* oversized invisible hit area — small planets are hard to click */}
        <mesh
          onPointerDown={(e: ThreeEvent<PointerEvent>) => {
            if (!alive()) return;
            e.stopPropagation();
            onHunt(index);
          }}
          onPointerOver={(e: ThreeEvent<PointerEvent>) => {
            e.stopPropagation();
            hovered.current = true;
            onHover(index, true);
          }}
          onPointerOut={() => {
            hovered.current = false;
            onHover(index, false);
          }}
        >
          <sphereGeometry args={[Math.max(def.size * 2.2, 0.32), 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

/** Particle pop at the hit point. Two-slot pool so quick hunts don't cut off a burst. */
function Bursts({ fireRef }: { fireRef: MutableRefObject<(p: THREE.Vector3, c: string) => void> }) {
  const slots = useMemo(
    () =>
      [0, 1].map(() => {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(BURST_N * 3), 3));
        const mat = new THREE.PointsMaterial({
          size: 0.06,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        return { geo, mat, vel: new Float32Array(BURST_N * 3), age: BURST_S };
      }),
    []
  );
  const next = useRef(0);

  useEffect(() => {
    fireRef.current = (p, color) => {
      const s = slots[next.current];
      next.current = (next.current + 1) % slots.length;
      const pos = s.geo.attributes.position.array as Float32Array;
      for (let i = 0; i < BURST_N; i++) {
        tmpDir.randomDirection().multiplyScalar(1.2 + Math.random() * 1.8);
        pos.set([p.x, p.y, p.z], i * 3);
        s.vel.set([tmpDir.x, tmpDir.y, tmpDir.z], i * 3);
      }
      s.geo.attributes.position.needsUpdate = true;
      s.mat.color.set(color);
      s.age = 0;
    };
    return () => slots.forEach((s) => (s.geo.dispose(), s.mat.dispose()));
  }, [fireRef, slots]);

  useFrame((_, delta) => {
    for (const s of slots) {
      if (s.age >= BURST_S) continue;
      s.age += delta;
      const pos = s.geo.attributes.position.array as Float32Array;
      const drag = Math.pow(0.04, delta);
      for (let i = 0; i < pos.length; i++) {
        pos[i] += s.vel[i] * delta;
        s.vel[i] *= drag;
      }
      s.geo.attributes.position.needsUpdate = true;
      s.mat.opacity = Math.max(0, 1 - s.age / BURST_S);
    }
  });

  return (
    <>
      {slots.map((s, i) => (
        <points key={i} geometry={s.geo} material={s.mat} frustumCulled={false} />
      ))}
    </>
  );
}

/** The stretched horn: a tapered spike from the horn tip to the prey. */
function Lance({ game, onHit }: { game: Game; onHit: (i: number, at: THREE.Vector3) => void }) {
  const mesh = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    const m = mesh.current;
    const h = game.hunt;
    if (!m) return;
    if (!h) {
      m.visible = false;
      return;
    }
    const tip = game.hornTips[h.horn];
    const planet = game.planets[h.planet];
    if (!tip || !planet) return;

    // track the moving planet on the way out; freeze the point after the hit
    if (h.phase === "out") planet.getWorldPosition(h.target);
    game.aim = h.target;

    if (h.phase === "out") {
      h.t = Math.min(1, h.t + delta / STRETCH_S);
      if (h.t >= 1) {
        h.phase = "back";
        onHit(h.planet, h.target);
      }
    } else {
      h.t = Math.max(0, h.t - delta / RETRACT_S);
      if (h.t <= 0) {
        game.hunt = null;
        game.aim = null;
        m.visible = false;
        return;
      }
    }

    tip.getWorldPosition(tmpA);
    tmpDir.subVectors(h.target, tmpA);
    const len = tmpDir.length() * h.t;
    tmpDir.normalize();
    tmpB.copy(tmpA).addScaledVector(tmpDir, len / 2);
    m.position.copy(tmpB);
    m.quaternion.setFromUnitVectors(UP, tmpDir);
    m.scale.set(1, Math.max(len, 0.001), 1);
    m.visible = true;
  });

  return (
    <mesh ref={mesh} visible={false}>
      {/* unit-height cone, sharp end at +y (toward the prey) */}
      <cylinderGeometry args={[0.008, 0.05, 1, 12]} />
      <meshStandardMaterial
        color={COLORS.horn}
        emissive={COLORS.ring}
        emissiveIntensity={0.7}
        roughness={0.3}
      />
    </mesh>
  );
}

function Scene({
  onScore,
  onHoverChange,
}: {
  onScore: () => void;
  onHoverChange: (on: boolean) => void;
}) {
  const game = useRef<Game>({
    aim: null,
    pulse: 0,
    hunt: null,
    hornTips: [null, null],
    planets: [],
    deadUntil: PLANETS.map(() => 0),
  }).current;
  const fire = useRef<(p: THREE.Vector3, c: string) => void>(() => {});
  const clock = useRef(0);
  const hovering = useRef(new Set<number>());

  useFrame((state) => {
    clock.current = state.clock.elapsedTime;
  });

  const hunt = useCallback(
    (i: number) => {
      if (game.hunt) return; // one hunt at a time
      const planet = game.planets[i];
      if (!planet) return;
      planet.getWorldPosition(tmpA);
      game.hunt = {
        planet: i,
        horn: tmpA.x >= 0 ? 0 : 1, // use the horn on the planet's side
        phase: "out",
        t: 0,
        target: tmpA.clone(),
      };
    },
    [game]
  );

  const hit = useCallback(
    (i: number, at: THREE.Vector3) => {
      game.deadUntil[i] = clock.current + RESPAWN_S;
      game.pulse = 1;
      fire.current(at, PLANETS[i].color);
      hovering.current.delete(i);
      onHoverChange(hovering.current.size > 0);
      onScore();
    },
    [game, onScore, onHoverChange]
  );

  const hover = useCallback(
    (i: number, on: boolean) => {
      if (on) hovering.current.add(i);
      else hovering.current.delete(i);
      onHoverChange(hovering.current.size > 0);
    },
    [onHoverChange]
  );

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 5]} intensity={1.4} />
      <pointLight position={[-3, 2, 3]} intensity={12} color={COLORS.ring} />
      <group scale={1.2}>
        <Bull game={game} />
      </group>
      {PLANETS.map((def, i) => (
        <Planet key={i} def={def} index={i} game={game} onHunt={hunt} onHover={hover} />
      ))}
      <Lance game={game} onHit={hit} />
      <Bursts fireRef={fire} />
    </>
  );
}

export default function BullCharacter() {
  const [score, setScore] = useState(0);
  const [planetHover, setPlanetHover] = useState(false);

  const onScore = useCallback(() => setScore((s) => s + 1), []);

  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-3">
      <RailwayTicker />

      <div
        className="relative min-h-0 flex-1"
        // lets the custom cursor grow over planets, like it does over links
        {...(planetHover ? { "data-cursor": "" } : {})}
      >
        <Canvas
          dpr={[1, 2]}
          camera={{ position: [0, 0, 6.2], fov: 40 }}
          gl={{ alpha: true, antialias: true }}
        >
          <Scene onScore={onScore} onHoverChange={setPlanetHover} />
        </Canvas>

        <div className="pointer-events-none absolute left-2 top-1 font-mono text-xs text-muted">
          <span className="uppercase tracking-[0.2em]">Planets hunted</span>{" "}
          <AnimatePresence mode="popLayout">
            <motion.span
              key={score}
              initial={{ y: -10, opacity: 0, scale: 1.6 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              className="inline-block font-display text-xl text-accent"
            >
              {score}
            </motion.span>
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {score === 0 && (
            <motion.p
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.2em] text-muted"
            >
              Click a planet — the bull hunts it with its horns
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
