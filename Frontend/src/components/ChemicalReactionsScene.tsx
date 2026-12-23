import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Html, OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";

export type ChemicalAction = "test-tube" | "bicarbonate" | "vinegar" | "observe";

interface ChemicalReactionsSceneProps {
  selectedAction: ChemicalAction | null;
  completedActions: ChemicalAction[];
  onAction: (action: ChemicalAction) => void;
  reactionActive: boolean;
  isDark: boolean;
}

type Vec = [number, number, number];

const S = 2.4;               // metres -> scene units (one scale for the whole room)
const FLOOR = -1.82;
const TOP = FLOOR + 0.89 * S; // bench worktop height
const Z = 1.4;                // experiment row on the front bench
const TUBE_Y = TOP + 1.11;    // tube bottom touches the worktop
const HALF = Math.PI / 2;
const K = 0.32;               // glassware size (bigger number = bigger)

// name, position (metres), rotation
const ASSETS: [string, Vec, number][] = [
  ["lab-bench", [0, 0, 0.38], 0],
  ["lab-bench", [0, 0, -0.4], Math.PI],
  ["lab-bench", [-4.11, 0, 0], HALF],
  ["fume-hood", [0, 0, -3.06], 0],
  ["flammables-cabinet", [-1.9, 0, -3.26], 0],
  ["lab-fridge", [-3.3, 0, -3.17], 0],
  ["eyewash-station", [4.38, 0, -1.8], -HALF],
  ["centrifuge", [-3.96, 0.89, -0.8], HALF],
  ["analytical-balance", [-3.96, 0.89, -0.2], HALF],
  ["microscope", [-3.96, 0.89, 0.35], HALF],
  ["hot-plate-stirrer", [-3.96, 0.89, 0.9], HALF],
  ["bunsen-burner", [-0.6, 0.89, -0.57], Math.PI],
  ["retort-stand", [0.3, 0.89, -0.57], Math.PI],
  ["test-tube-rack", [0.85, 0.89, -0.57], Math.PI],
];
ASSETS.forEach(([name]) => useGLTF.preload(`/models/lab/${name}.glb`));

function LabAsset({ name, position, turn, onPick }: { name: string; position: Vec; turn: number; onPick: (i: number) => void }) {
  const { scene } = useGLTF(`/models/lab/${name}.glb`);
  const model = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
    return clone;
  }, [scene]);
  const index = VIEWS.findIndex((v) => v.asset === name);
  return <primitive object={model} position={position} rotation={[0, turn, 0]}
    onClick={index < 0 ? undefined : (e: { stopPropagation: () => void }) => { e.stopPropagation(); onPick(index); }} />;
}

function Box({ size, at, color, glow }: { size: Vec; at: Vec; color: string; glow?: string }) {
  return (
    <mesh position={at} receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.6} emissive={glow ?? "#000000"} />
    </mesh>
  );
}

function Wall({ size, at, turn = 0, color }: { size: [number, number]; at: Vec; turn?: number; color: string }) {
  return (
    <mesh position={at} rotation={[0, turn, 0]} receiveShadow>
      <planeGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.9} />
    </mesh>
  );
}

function Poster({ title, lines, color, at, turn = 0 }: { title: string; lines: string[]; color: string; at: Vec; turn?: number }) {
  const map = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 640;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff"; g.fillRect(0, 0, 512, 640);
    g.fillStyle = color; g.fillRect(0, 0, 512, 110);
    g.fillStyle = "#fff"; g.font = "bold 46px sans-serif"; g.fillText(title, 30, 72);
    g.fillStyle = "#1c2b2e"; g.font = "34px sans-serif";
    lines.forEach((t, i) => g.fillText(t, 30, 180 + i * 70));
    return new THREE.CanvasTexture(c);
  }, [title, color, lines.join()]);
  return (
    <mesh position={at} rotation={[0, turn, 0]}>
      <planeGeometry args={[0.9, 1.12]} />
      <meshBasicMaterial map={map} />
    </mesh>
  );
}

// Glass-door wall cabinet with reagent bottles
function Cabinet({ at, turn = 0 }: { at: Vec; turn?: number }) {
  return (
    <group position={at} rotation={[0, turn, 0]}>
      <Box size={[1, 0.8, 0.03]} at={[0, 0, 0]} color="#8b969c" />
      {[-0.4, 0, 0.4].map((y) => <Box key={y} size={[1, 0.03, 0.3]} at={[0, y, 0.15]} color="#f4f6f6" />)}
      {[-0.5, 0, 0.5].map((x) => <Box key={x} size={[0.03, 0.83, 0.3]} at={[x, 0, 0.15]} color="#f4f6f6" />)}
      {[-0.35, -0.15, 0.15, 0.35].flatMap((x, i) => [-0.3, 0.1].map((y, j) => (
        <Box key={`${x}${y}`} size={[0.09, 0.17, 0.09]} at={[x, y, 0.13]} color={["#8a5a2b", "#3f7fb5", "#d8dde0"][(i + j) % 3]} />
      )))}
      <mesh position={[0, 0, 0.31]}>
        <boxGeometry args={[0.98, 0.78, 0.01]} />
        <meshStandardMaterial color="#bfe3ee" transparent opacity={0.22} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Stool({ x }: { x: number }) {
  return (
    <group position={[x, 0, 1.3]}>
      {([[0.17, 0.07, 0.62, "#1f3f8f"], [0.03, 0.58, 0.3, "#aab2b6"], [0.19, 0.03, 0.015, "#555d61"]] as const).map(([r, h, y, c]) => (
        <mesh key={y} position={[0, y, 0]} castShadow>
          <cylinderGeometry args={[r, r, h, 24]} />
          <meshStandardMaterial color={c} />
        </mesh>
      ))}
    </group>
  );
}

function Room({ isDark, onPick }: { isDark: boolean; onPick: (i: number) => void }) {
  const left = useRef<THREE.Group>(null);
  const right = useRef<THREE.Group>(null);
  const back = useRef<THREE.Group>(null);
  // hide a wall's fittings when the camera moves behind it
  useFrame(({ camera }) => {
    if (left.current) left.current.visible = camera.position.x > -4.5 * S;
    if (right.current) right.current.visible = camera.position.x < 4.5 * S;
    if (back.current) back.current.visible = camera.position.z > -3.5 * S;
  });
  const wall = isDark ? "#56646e" : "#eef0ee";
  return (
    <group position={[0, FLOOR, 0]} scale={S}>
      <mesh rotation={[-HALF, 0, 0]} receiveShadow>
        <planeGeometry args={[9, 7]} />
        <meshStandardMaterial color={isDark ? "#39434a" : "#79838a"} roughness={0.5} />
      </mesh>
      <gridHelper args={[9, 18, "#5d666b", "#5d666b"]} position={[0, 0.002, 0]} scale={[1, 1, 7 / 9]} />

      <group ref={back}>
      <Wall size={[9, 3.2]} at={[0, 1.6, -3.5]} color={wall} />
      <Box size={[2.9, 0.84, 0.6]} at={[2.75, 0.42, -3.18]} color="#9aa3a8" />
      <Box size={[2.95, 0.05, 0.65]} at={[2.75, 0.87, -3.18]} color="#2b2f33" />
      {[1.75, 2.75, 3.75].map((x) => <Cabinet key={x} at={[x, 2.05, -3.47]} />)}
      <Poster title="FIRST AID" color="#1b8a4a" at={[-4, 2.2, -3.48]} lines={["Eyes: rinse 15 min", "Burns: cool water", "Tell your teacher"]} />
      </group>

      <group ref={left}>
        <Wall size={[7, 3.2]} at={[-4.5, 1.6, 0]} turn={HALF} color={wall} />
        {[-1.2, 0, 1.2].map((z) => <Cabinet key={z} at={[-4.47, 2.05, z]} turn={HALF} />)}
        {[-2.5, 2.4].map((z) => <Box key={z} size={[0.04, 1.1, 1.1]} at={[-4.47, 1.85, z]} color="#bfe4ff" glow="#557f9c" />)}
      </group>

      <group ref={right}>
        <Wall size={[7, 3.2]} at={[4.5, 1.6, 0]} turn={-HALF} color={wall} />
        <Poster title="LAB SAFETY RULES" color="#1c5fa8" at={[4.47, 1.75, 0.2]} turn={-HALF} lines={["• Wear goggles", "• Tie back hair", "• No food or drink", "• Label containers", "• Report spills", "• Wash hands"]} />
        <Poster title="DANGER" color="#c62828" at={[4.47, 1.75, 1.3]} turn={-HALF} lines={["Flammable and", "corrosive chemicals"]} />
        <Box size={[0.05, 2.2, 1]} at={[4.47, 1.1, 2.6]} color="#7d8a90" />
      </group>

      {ASSETS.map(([name, position, turn], i) => <LabAsset key={i} name={name} position={position} turn={turn} onPick={onPick} />)}
      {[-1.7, 1.7].map((x) => <Stool key={x} x={x} />)}
    </group>
  );
}

function Label({ children, isDark, y = 1.6 }: { children: string; isDark: boolean; y?: number }) {
  return (
    <Html center position={[0, y, 0]} distanceFactor={4} style={{ pointerEvents: "none" }}>
      <span style={{ whiteSpace: "nowrap", padding: "4px 8px", borderRadius: 6, fontSize: 11, fontWeight: 700,
        color: isDark ? "#e0f2fe" : "#0f172a", background: isDark ? "rgba(3,12,27,.88)" : "rgba(255,255,255,.94)" }}>
        {children}
      </span>
    </Html>
  );
}

function Glass({ opacity = 0.25 }: { opacity?: number }) {
  return <meshPhysicalMaterial color="#dff7ff" roughness={0.05} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />;
}

function Bottle({ x, label, name, cap, fill, onClick, pouring, isDark, labelY }: {
  x: number; label: string; name: string; cap: string; fill: string; onClick: () => void; pouring: boolean; isDark: boolean; labelY: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const restY = TOP + 0.675;
  // mouth of the tilted bottle ends up just above the test tube
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    g.position.x = THREE.MathUtils.damp(g.position.x, pouring ? -1.04 : x, 5, dt);
    g.position.y = THREE.MathUtils.damp(g.position.y, pouring ? TUBE_Y + 1.6 : restY, 5, dt);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, pouring ? -1.9 : 0, 5, dt);
  });
  return (
    <group ref={ref} position={[x, restY, Z]} onClick={(e) => { e.stopPropagation(); onClick(); }}>
      <mesh position={[0, 0.05, 0]}><cylinderGeometry args={[0.39, 0.42, 1.45, 40]} /><Glass opacity={0.35} /></mesh>
      <mesh position={[0, -0.38, 0]}><cylinderGeometry args={[0.37, 0.39, 0.55, 40]} /><meshStandardMaterial color={fill} /></mesh>
      <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.18, 0.2, 0.3, 28]} /><Glass opacity={0.4} /></mesh>
      {!pouring && <mesh position={[0, 1.1, 0]}><cylinderGeometry args={[0.22, 0.22, 0.14, 32]} /><meshStandardMaterial color={cap} /></mesh>}
      <Html center position={[0, 0.1, 0.45]} distanceFactor={3.5} style={{ pointerEvents: "none" }}>
        <span style={{ fontSize: 11, fontWeight: 800, color: "#0f172a", background: "#fff", padding: "2px 5px" }}>{label}</span>
      </Html>
      {!pouring && <Label isDark={isDark} y={labelY}>{name}</Label>}
    </group>
  );
}

function Bubble({ index, active }: { index: number; active: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime * (active ? 1.5 : 0.4) + index * 1.73;
    ref.current.position.set(Math.sin(t * 1.4) * 0.15, -0.75 + ((t * 0.34) % (active ? 1.4 : 0.6)), Math.cos(t + index) * 0.1);
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.035 + (index % 3) * 0.012, 12, 12]} />
      <meshStandardMaterial color="#ffffff" transparent opacity={0.85} />
    </mesh>
  );
}

function Experiment({ selectedAction, completedActions, onAction, reactionActive, isDark }: ChemicalReactionsSceneProps) {
  const done = (a: ChemicalAction) => completedActions.includes(a);
  const bicarbonate = done("bicarbonate");
  const pouring = (a: ChemicalAction) => done(a) && selectedAction === a;
  const click = (a: ChemicalAction) => (e: { stopPropagation: () => void }) => { e.stopPropagation(); onAction(a); };
  const bubbleCount = reactionActive ? 34 : bicarbonate ? 5 : 0;
  // shrink all glassware towards the worktop, so it still rests on the bench
  return (
    <group position={[0, TOP * (1 - K), Z * (1 - K)]} scale={K}>
      <group position={[0, TUBE_Y, Z]} onClick={click(done("vinegar") ? "observe" : "test-tube")}>
        <mesh position={[0, 0.11, 0]}><cylinderGeometry args={[0.34, 0.34, 1.86, 48, 1, true]} /><Glass /></mesh>
        <mesh position={[0, -0.82, 0]} rotation={[Math.PI, 0, 0]} scale={[1, 0.85, 1]}>
          <sphereGeometry args={[0.34, 32, 16, 0, Math.PI * 2, 0, HALF]} /><Glass />
        </mesh>
        <mesh position={[0, 1.04, 0]} rotation={[HALF, 0, 0]}>
          <torusGeometry args={[0.34, 0.03, 12, 48]} />
          <meshStandardMaterial color={done("test-tube") ? "#22d3ee" : "#b7d7e8"} />
        </mesh>
        <mesh position={[0, -1.06, 0]}><cylinderGeometry args={[0.45, 0.5, 0.1, 32]} /><meshStandardMaterial color="#9a6a3a" /></mesh>
        <mesh position={[0, bicarbonate ? -0.46 : -0.72, 0]}>
          <cylinderGeometry args={[0.31, 0.31, bicarbonate ? 0.72 : 0.2, 40]} />
          <meshStandardMaterial color={reactionActive ? "#d9fbff" : "#cbd5e1"} transparent opacity={0.65} depthWrite={false} />
        </mesh>
        {Array.from({ length: bubbleCount }, (_, i) => <Bubble key={i} index={i} active={reactionActive} />)}
        {reactionActive && (
          <mesh position={[0, 0.65, 0]} scale={[1, 0.7, 1]}>
            <sphereGeometry args={[0.31, 24, 18]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.8} />
          </mesh>
        )}
        <Label isDark={isDark}>{done("observe") ? "OBSERVATION COMPLETE" : "TEST TUBE"}</Label>
      </group>

      {(pouring("bicarbonate") || pouring("vinegar")) && (
        <mesh position={[0, TUBE_Y + 0.55, Z]}>
          <cylinderGeometry args={[0.03, 0.04, 1.4, 12]} />
          <meshStandardMaterial color={pouring("vinegar") ? "#fda4af" : "#f8fafc"} transparent opacity={0.85} />
        </mesh>
      )}

      <Bottle x={-3.4} labelY={2.3} label="NaHCO₃" name="SODIUM BICARBONATE" cap="#2563eb" fill="#f8fafc" isDark={isDark}
        pouring={pouring("bicarbonate")} onClick={() => onAction("bicarbonate")} />
      <Bottle x={-1.7} labelY={1.5} label="CH₃COOH" name="VINEGAR" cap="#e11d48" fill="#f5d0a9" isDark={isDark}
        pouring={pouring("vinegar")} onClick={() => onAction("vinegar")} />

      <group position={[2.6, TOP + 0.64, Z]}>
        <mesh><cylinderGeometry args={[0.6, 0.55, 1.28, 48, 1, true]} /><Glass /></mesh>
        <mesh position={[0, -0.42, 0]}><cylinderGeometry args={[0.54, 0.54, 0.42, 40]} /><meshStandardMaterial color="#a5f3fc" transparent opacity={0.6} /></mesh>
        <mesh position={[0, 0.64, 0]} rotation={[HALF, 0, 0]}><torusGeometry args={[0.6, 0.03, 12, 48]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
        <Label isDark={isDark}>BEAKER</Label>
      </group>

      {/* pipette lying on the bench */}
      <mesh position={[1.3, TOP + 0.05, Z + 0.3]} rotation={[0, 0, HALF]}>
        <cylinderGeometry args={[0.045, 0.045, 0.8, 16]} /><Glass opacity={0.6} />
      </mesh>
    </group>
  );
}

// items in the side list: name, what to look at, camera distance, camera side, note
type View = { name: string; asset?: string; at: Vec; dist: number; turn: number; note: string };
const m = (x: number, y: number, z: number): Vec => [x * S, FLOOR + y * S, z * S];            // room item
const g = (x: number, y: number): Vec => [x * K, TOP + (y - TOP) * K, Z];                       // glassware
const VIEWS: View[] = [
  { name: "Whole lab", at: [0, 0.6, 0.8], dist: 6.5, turn: 0, note: "Drag to look around and scroll to zoom." },
  { name: "Test tube", at: g(0, TUBE_Y), dist: 2, turn: 0, note: "The reaction happens inside this tube." },
  { name: "Sodium bicarbonate", at: g(-3.4, TOP + 0.68), dist: 2, turn: 0, note: "NaHCO₃, a mild base. It releases CO₂ with acids." },
  { name: "Vinegar", at: g(-1.7, TOP + 0.68), dist: 2, turn: 0, note: "A dilute solution of ethanoic acid, CH₃COOH." },
  { name: "Beaker", at: g(2.6, TOP + 0.64), dist: 2, turn: 0, note: "Holds and mixes liquids." },
  { name: "Fume hood", asset: "fume-hood", at: m(0, 1.3, -3.06), dist: 8, turn: 0, note: "Draws harmful vapours away." },
  { name: "Flammables cabinet", asset: "flammables-cabinet", at: m(-1.9, 0.83, -3.26), dist: 6, turn: 0, note: "Stores flammable liquids." },
  { name: "Lab fridge", asset: "lab-fridge", at: m(-3.3, 0.93, -3.17), dist: 6.5, turn: 0, note: "Keeps samples cold." },
  { name: "Eyewash station", asset: "eyewash-station", at: m(4.38, 1.1, -1.8), dist: 7, turn: -HALF, note: "Rinse splashed eyes for at least 15 minutes." },
  { name: "Centrifuge", asset: "centrifuge", at: m(-3.96, 1.2, -0.8), dist: 3, turn: HALF, note: "Spins samples to separate solids from liquids." },
  { name: "Analytical balance", asset: "analytical-balance", at: m(-3.96, 1.05, -0.2), dist: 2, turn: HALF, note: "Weighs small masses accurately." },
  { name: "Microscope", asset: "microscope", at: m(-3.96, 1.08, 0.35), dist: 2.2, turn: HALF, note: "Magnifies small specimens." },
  { name: "Hot plate stirrer", asset: "hot-plate-stirrer", at: m(-3.96, 1.05, 0.9), dist: 2, turn: HALF, note: "Heats and stirs together." },
  { name: "Bunsen burner", asset: "bunsen-burner", at: m(-0.6, 1.06, -0.57), dist: 2.5, turn: Math.PI, note: "Gas flame for heating." },
  { name: "Retort stand", asset: "retort-stand", at: m(0.3, 1.29, -0.57), dist: 3.5, turn: Math.PI, note: "Clamps burettes and flasks." },
  { name: "Test tube rack", asset: "test-tube-rack", at: m(0.85, 0.98, -0.57), dist: 1.6, turn: Math.PI, note: "Holds test tubes upright." },
];

// flies the camera to the picked item; dragging takes control back
function CameraRig({ pick }: { pick: { i: number } | null }) {
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as any;
  const fly = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  useEffect(() => {
    if (!pick || !controls) return;
    const v = VIEWS[pick.i];
    const target = new THREE.Vector3(...v.at);
    const pos = new THREE.Vector3(Math.sin(v.turn), 0.45, Math.cos(v.turn)).normalize().multiplyScalar(v.dist).add(target);
    fly.current = { pos, target };
    const stop = () => { fly.current = null; };
    controls.addEventListener("start", stop);
    return () => controls.removeEventListener("start", stop);
  }, [pick, controls]);
  useFrame((_, dt) => {
    if (!fly.current || !controls) return;
    const a = 1 - Math.exp(-5 * dt);
    camera.position.lerp(fly.current.pos, a);
    controls.target.lerp(fly.current.target, a);
    controls.update();
    if (camera.position.distanceTo(fly.current.pos) < 0.02) fly.current = null;
  });
  return null;
}

export default function ChemicalReactionsScene(props: ChemicalReactionsSceneProps) {
  const [pick, setPick] = useState<{ i: number } | null>(null);
  const choose = (i: number) => setPick({ i });
  const current = pick?.i ?? 0;
  const bg = props.isDark ? "#071321" : "#dbeafe";
  return (
    <div className={`flex h-[560px] w-full flex-col-reverse overflow-hidden rounded-2xl border shadow-2xl sm:flex-row ${props.isDark ? "border-cyan-500/20 bg-[#0b1a2e] text-slate-100" : "border-blue-200 bg-white text-slate-800"}`}>
      <aside className="shrink-0 overflow-auto p-3 sm:w-52">
        <h3 className="mb-1 font-bold">Chemistry lab</h3>
        <p className="mb-2 text-xs opacity-70">{VIEWS[current].note}</p>
        <div className="flex gap-1 overflow-x-auto sm:flex-col">
          {VIEWS.map((v, i) => (
            <button key={v.name} type="button" aria-pressed={i === current} onClick={() => choose(i)}
              className={`whitespace-nowrap rounded-md border-l-4 px-2 py-1 text-left text-sm ${i === current ? "border-cyan-500 font-bold text-cyan-500" : "border-transparent"}`}>
              {v.name}
            </button>
          ))}
        </div>
      </aside>
      <div className="min-h-0 min-w-0 flex-1">
      <Canvas shadows camera={{ position: [0, 3.2, 6.8], fov: 42 }}>
        <color attach="background" args={[bg]} />
        <ambientLight intensity={props.isDark ? 0.45 : 0.65} />
        <directionalLight position={[4, 10, 8]} intensity={props.isDark ? 1 : 1.3} castShadow shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-normalBias={0.04} />
        <Room isDark={props.isDark} onPick={choose} />
        <CameraRig pick={pick} />
        <Experiment {...props} />
        <ContactShadows position={[0, TOP + 0.005, Z]} opacity={0.35} scale={4} blur={2} far={1} />
        <Environment preset="apartment" />
        <OrbitControls makeDefault enablePan={false} target={[0, 0.6, 0.8]} minDistance={1.2} maxDistance={18}
          minPolarAngle={Math.PI / 4} maxPolarAngle={Math.PI / 2.05} />
      </Canvas>
      </div>
    </div>
  );
}