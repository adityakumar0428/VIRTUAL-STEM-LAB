import { Component, Suspense, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, useGLTF, useProgress } from "@react-three/drei";
import * as THREE from "three";

type Vec = [number, number, number];

interface OhmLawSceneProps {
  onCircuitChange?: (correct: boolean) => void;
  voltage: number;
  resistance: number;
  isRunning: boolean;
  switchOn: boolean;
  onSwitchToggle: () => void;
}

const DIR = "/models/ohms-law/";
const FILES = {
  psu: "bench-dc-power-supply-two-channels.glb",
  board: "arduino_breadboard_-_low_poly.glb",
  resistor: "10k_ohm_resistor.glb",
  led: "led_light.glb",
  meter: "multimeter.glb",
  sw: "switch_electronic_constructor.glb",
  jumpers: "male-to-female-jumper-wire-bundle-10-wires-20-cm.glb",
  parts: "resistors_and_diodes.glb",
};

const VIEWS: { name: string; at: Vec; dist: number; note: string }[] = [
  { name: "Whole lab", at: [0, 0.5, 0], dist: 11, note: "Drag to look around. Click the switch to turn it on or off." },
  { name: "Power supply", at: [0, 0.8, -2.4], dist: 5, note: "Variable DC source. Channel 1 feeds the circuit, channel 2 the indicator LED." },
  { name: "Switch", at: [3.8, 0.3, 1], dist: 3.5, note: "Click it to open or close the circuit." },
  { name: "Resistor", at: [0, 0.5, 1], dist: 3.5, note: "Opposes the current. Its value is shown in ohms." },
  { name: "Ammeter", at: [-3.4, 1.2, -1.6], dist: 4, note: "Connected in series. Reads current in amperes." },
  { name: "Voltmeter", at: [3.4, 1.2, -1.6], dist: 4, note: "Connected in parallel with the resistor." },
  { name: "LED", at: [-2, 0.9, 1], dist: 3, note: "Glows while the circuit is running. It is only an indicator." },
  { name: "Spare parts", at: [-2.6, 0.2, 3], dist: 4, note: "Jumper wires and assorted resistors and diodes." },
];

// Scales any model to a chosen width or height, centres it and rests it on `at`
function Model({ file, at, size, by = "x", turn = 0, firstOnly = false }: {
  file: string; at: Vec; size: number; by?: "x" | "y" | "z"; turn?: number; firstOnly?: boolean;
}) {
  const { scene } = useGLTF(DIR + file);
  const { object, scale, offset } = useMemo(() => {
    const object = new THREE.Group();
    const clone = scene.clone(true);
    object.add(clone);
    object.rotation.y = turn;
    object.updateMatrixWorld(true);
    if (firstOnly) {
      // the multimeter file holds two meters; keep the straight one
      const extra: THREE.Object3D[] = [];
      clone.traverse((o) => {
        if ((o as THREE.Mesh).isMesh && new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).x > 0.2) extra.push(o);
      });
      extra.forEach((o) => o.removeFromParent());
    }
    clone.traverse((o) => { o.castShadow = true; o.receiveShadow = true; });
    const box = new THREE.Box3().setFromObject(object);
    const dim = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    const scale = size / dim[by];
    return { object, scale, offset: [-c.x * scale, -box.min.y * scale, -c.z * scale] as Vec };
  }, [scene, size, by, turn, firstOnly]);
  return (
    <group position={at}>
      <group position={offset} scale={scale}><primitive object={object} /></group>
    </group>
  );
}

// multimeter with a live LCD drawn over its static screen
function Meter({ at, text, unit }: { at: Vec; text: string; unit: string }) {
  const lcd = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 360; c.height = 200;
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace;
    return { c, map };
  }, []);
  useEffect(() => {
    const g = lcd.c.getContext("2d")!;
    g.fillStyle = "#c4ccc2"; g.fillRect(0, 0, 360, 200);
    g.fillStyle = "#101410"; g.textAlign = "right"; g.font = "bold 110px monospace"; g.fillText(text, 345, 140);
    g.font = "bold 36px sans-serif"; g.fillText(unit, 345, 45); g.textAlign = "left"; g.fillText("DC", 15, 45);
    lcd.map.needsUpdate = true;
  }, [text, unit, lcd]);
  return (
    <>
      <Model file={FILES.meter} at={at} size={2.2} by="y" firstOnly />
      <mesh position={[at[0], at[1] + 1.64, at[2] + 0.19]}>
        <planeGeometry args={[0.72, 0.4]} />
        <meshBasicMaterial map={lcd.map} />
      </mesh>
    </>
  );
}

function curve(points: Vec[]) {
  return new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.15);
}

function Wire({ points, color, onRemove }: { points: Vec[]; color: string; onRemove?: () => void }) {
  const path = useMemo(() => curve(points), [JSON.stringify(points)]);
  return <mesh onClick={onRemove && ((e) => { e.stopPropagation(); onRemove(); })}><tubeGeometry args={[path, 80, 0.05, 8]} /><meshStandardMaterial color={color} /></mesh>;
}

function Flow({ points, speed }: { points: Vec[]; speed: number }) {
  const path = useMemo(() => curve(points), [JSON.stringify(points)]);
  const dots = useRef<THREE.Group>(null);
  const t = useRef(0);
  useFrame((_, dt) => {
    t.current = (t.current + dt * speed) % 1;
    dots.current?.children.forEach((d, k, all) => d.position.copy(path.getPointAt((t.current + k / all.length) % 1)));
  });
  return (
    <group ref={dots} visible={speed > 0}>
      {Array.from({ length: 40 }, (_, k) => (
        <mesh key={k}><sphereGeometry args={[0.065, 8, 8]} /><meshBasicMaterial color="#ffd60a" /></mesh>
      ))}
    </group>
  );
}

function Tag({ at, text }: { at: Vec; text: string }) {
  return (
    <Html center position={at} distanceFactor={9} style={{ pointerEvents: "none" }}>
      <span style={{ whiteSpace: "nowrap", background: "rgba(3,12,27,.85)", color: "#e0f2fe", padding: "3px 8px", borderRadius: 6, fontSize: 12, fontWeight: 700 }}>{text}</span>
    </Html>
  );
}

function CameraRig({ pick }: { pick: { k: number } }) {
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as any;
  const goal = useRef<{ pos: THREE.Vector3; at: THREE.Vector3 } | null>(null);
  useEffect(() => {
    if (!controls) return;
    const v = VIEWS[pick.k];
    const at = new THREE.Vector3(...v.at);
    goal.current = { at, pos: new THREE.Vector3(0, 0.55, 0.84).multiplyScalar(v.dist).add(at) };
    const stop = () => { goal.current = null; };
    controls.addEventListener("start", stop);
    return () => controls.removeEventListener("start", stop);
  }, [pick, controls]);
  useFrame((_, dt) => {
    if (!goal.current || !controls) return;
    const a = 1 - Math.exp(-5 * dt);
    camera.position.lerp(goal.current.pos, a);
    controls.target.lerp(goal.current.at, a);
    controls.update();
    if (camera.position.distanceTo(goal.current.pos) < 0.02) goal.current = null;
  });
  return null;
}

function Loading() {
  const { progress } = useProgress();
  return <Html center><span style={{ color: "#38bdf8", whiteSpace: "nowrap" }}>Loading models… {progress.toFixed(0)}%</span></Html>;
}

// shows the error on the page instead of leaving a white screen
class SceneError extends Component<{ children: ReactNode }, { message: string }> {
  state = { message: "" };
  static getDerivedStateFromError(error: Error) { return { message: error.message }; }
  render() {
    if (!this.state.message) return this.props.children;
    return (
      <div className="p-6 text-sm">
        <p className="mb-2 font-bold text-red-400">3D lab load nahi ho paaya</p>
        <p className="break-all">{this.state.message}</p>
        <p className="mt-2 opacity-70">Check karein ki saari .glb files public/models/ohms-law/ mein hain.</p>
      </div>
    );
  }
}

// terminals the student can join; every pair (0,1), (2,3)... belongs to one component
const TERMINALS: { name: string; at: Vec; color: string }[] = [
  { name: "Supply +", at: [-0.75, 0.3, -0.9], color: "#ef4444" },
  { name: "Supply −", at: [-0.35, 0.3, -0.9], color: "#111111" },
  { name: "Switch (left)", at: [3.15, 0.25, 1], color: "#f59e0b" },
  { name: "Switch (right)", at: [4.45, 0.25, 1], color: "#f59e0b" },
  { name: "Resistor (left)", at: [-0.6, 0.45, 1], color: "#22c55e" },
  { name: "Resistor (right)", at: [0.6, 0.45, 1], color: "#22c55e" },
  { name: "Ammeter mA", at: [-3.7, 0.4, -1.4], color: "#ef4444" },
  { name: "Ammeter COM", at: [-3.4, 0.2, -1.4], color: "#111111" },
  { name: "Voltmeter V", at: [3.1, 0.4, -1.4], color: "#ef4444" },
  { name: "Voltmeter COM", at: [3.4, 0.2, -1.4], color: "#111111" },
];

type Link = [number, number];
const ANSWER: Link[] = [[0, 2], [3, 5], [4, 6], [7, 1], [8, 5], [9, 4]];

const midPoint = (a: number, b: number): Vec => {
  const p = TERMINALS[a].at, q = TERMINALS[b].at;
  return [(p[0] + q[0]) / 2, 0.09, (p[2] + q[2]) / 2 + 0.35];
};

// joins connected terminals into nodes, then checks series and parallel rules
function checkCircuit(links: Link[]) {
  const parent = TERMINALS.map((_, i) => i);
  const node = (i: number): number => (parent[i] === i ? i : node(parent[i]));
  links.forEach(([a, b]) => { parent[node(a)] = node(b); });
  const same = (a: number, b: number) => node(a) === node(b);
  const parallel = (a: number, b: number) =>
    !same(a, a + 1) && ((same(a, b) && same(a + 1, b + 1)) || (same(a, b + 1) && same(a + 1, b)));
  const fail = (message: string) => ({ ok: false, message, path: [] as number[] });

  if (same(0, 1)) return fail("⚠ Short circuit: supply ke + aur − seedhe jud gaye hain.");
  if (same(6, 7)) return fail("⚠ Ammeter ke dono sire aapas mein jude hain.");
  if (parallel(6, 4) || parallel(6, 0)) return fail("⚠ Ammeter parallel mein hai, ye jal sakta hai. Ise series mein jodo.");

  // walk the series loop: supply +, through switch, resistor and ammeter, back to supply −
  const path = [0];
  const used = new Set<number>([0]);
  let at = 0;
  while (at !== 1) {
    const next = [1, 2, 3, 4, 5, 6, 7].filter((t) => t !== at && same(t, at));
    if (next.length !== 1) break;
    const t = next[0];
    if (t === 1) { path.push(1); at = 1; break; }
    const out = t ^ 1; // the other terminal of the same component
    if (used.has(t >> 1)) break;
    used.add(t >> 1);
    path.push(t, out);
    at = out;
  }
  if (at !== 1 || used.size !== 4) {
    return fail("Series loop adhoora ya galat hai: Supply +, switch, resistor, ammeter, Supply − ek hi raaste mein jodo.");
  }
  if (!parallel(8, 4)) return fail("Loop sahi hai. Ab voltmeter ko resistor ke parallel jodo.");
  return { ok: true, message: "✅ Circuit sahi hai. Ab switch ON karo.", path };
}

export default function OhmLawScene({ voltage, resistance, isRunning, switchOn, onSwitchToggle, onCircuitChange }: OhmLawSceneProps) {
  const [pick, setPick] = useState({ k: 0 });
  const [links, setLinks] = useState<Link[]>([]);
  const [from, setFrom] = useState<number | null>(null);
  const circuit = useMemo(() => checkCircuit(links), [links]);
  const live = isRunning && circuit.ok; // current flows only in a correct circuit
  const current = live && resistance > 0 ? voltage / resistance : 0;
  const lit = live && voltage > 0;
  useEffect(() => { onCircuitChange?.(circuit.ok); }, [circuit.ok]);

  const pickTerminal = (i: number) => {
    if (from === null) return setFrom(i);
    const exists = links.some(([a, b]) => (a === from && b === i) || (a === i && b === from));
    if (from !== i && !exists) setLinks([...links, [from, i]]);
    setFrom(null);
  };
  const flow: Vec[] = [];
  circuit.path.forEach((t, k) => {
    flow.push(TERMINALS[t].at);
    const next = circuit.path[k + 1];
    if (next !== undefined && k % 2 === 0) flow.push(midPoint(t, next));
  });

  return (
    <div className="flex h-[600px] w-full flex-col-reverse overflow-hidden rounded-2xl border border-slate-700 bg-[#0b1a2e] text-slate-100 shadow-2xl sm:flex-row">
      <aside className="shrink-0 overflow-auto p-3 sm:w-48">
        <p className="mb-2 text-xs opacity-70">{VIEWS[pick.k].note}</p>
        <div className="flex gap-1 overflow-x-auto sm:flex-col">
          {VIEWS.map((v, k) => (
            <button key={v.name} type="button" aria-pressed={k === pick.k} onClick={() => setPick({ k })}
              className={`whitespace-nowrap rounded-md border-l-4 px-2 py-1 text-left text-sm ${k === pick.k ? "border-cyan-500 font-bold text-cyan-400" : "border-transparent"}`}>
              {v.name}
            </button>
          ))}
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-2 p-2 text-sm" aria-live="polite">
          <span className={`w-full ${circuit.ok ? "text-green-400" : "text-amber-300"}`}>
            {from !== null ? `${TERMINALS[from].name} chuna. Ab doosra terminal click karo.` : links.length ? circuit.message : "Do terminals (gol dots) par click karke wire jodo. Wire hatane ke liye us par click karo."}
          </span>
          {([["Undo", () => setLinks(links.slice(0, -1))], ["Clear", () => setLinks([])], ["Solution", () => setLinks(ANSWER)]] as const).map(([label, run]) => (
            <button key={label} type="button" onClick={() => { setFrom(null); run(); }} className="rounded-md border border-cyan-500/50 px-3 py-1">{label}</button>
          ))}
        </div>
        <div className="min-h-0 flex-1">
        <SceneError>
        <Canvas dpr={1} camera={{ position: [0, 6.6, 9.3], fov: 42 }}>
          <color attach="background" args={["#071321"]} />
          <hemisphereLight args={["#ffffff", "#778899", 1.6]} />
          <directionalLight position={[3, 8, 5]} intensity={2} />
          <mesh position={[0, -0.16, 0]} receiveShadow>
            <boxGeometry args={[11, 0.3, 8.4]} />
            <meshStandardMaterial color="#9b7653" roughness={0.7} />
          </mesh>
          <Suspense fallback={<Loading />}>
            <Model file={FILES.psu} at={[0, 0, -2.4]} size={2.4} />
            <Model file={FILES.board} at={[0, 0, 1]} size={5} />
            <Model file={FILES.resistor} at={[0, 0.3, 1]} size={1.1} />
            <Model file={FILES.led} at={[-2, 0.3, 1]} size={1.1} by="y" />
            <Meter at={[-3.4, 0, -1.6]} text={current.toFixed(2)} unit="A" />
            <Meter at={[3.4, 0, -1.6]} text={(live ? voltage : 0).toFixed(2)} unit="V" />
            <group onClick={(e) => { e.stopPropagation(); onSwitchToggle(); }}>
              <Model file={FILES.sw} at={[3.8, 0, 1]} size={1.8} turn={Math.PI / 2} />
            </group>
            <Model file={FILES.jumpers} at={[-2.8, 0, 3]} size={2.4} />
            <Model file={FILES.parts} at={[1.5, 0, 3.1]} size={2.6} turn={Math.PI / 2} />

            {links.map(([a, b]) => (
              <Wire key={`${a}-${b}`} color={a >= 8 || b >= 8 ? "#1d4ed8" : "#d32f2f"} onRemove={() => setLinks(links.filter(([x, y]) => x !== a || y !== b))}
                points={[TERMINALS[a].at, midPoint(a, b), TERMINALS[b].at]} />
            ))}
            {TERMINALS.map((t, i) => (
              <mesh key={t.name} position={t.at} scale={from === i ? 1.5 : 1} onClick={(e) => { e.stopPropagation(); pickTerminal(i); }}>
                <sphereGeometry args={[0.13, 16, 16]} />
                <meshStandardMaterial color={t.color} emissive={from === i ? "#38bdf8" : "#000000"} />
              </mesh>
            ))}
            <Wire color="#2e7d32" points={[[0.35, 0.3, -0.9], [-0.5, 0.08, 0], [-1.95, 0.35, 0.95]]} />
            <Wire color="#2e7d32" points={[[0.75, 0.3, -0.9], [-0.2, 0.08, 0.2], [-2.05, 0.35, 1.05]]} />
            {current > 0 && <Flow points={flow} speed={0.05 + Math.min(current, 10) * 0.02} />}

            {lit && (
              <group position={[-2, 1.3, 1]}>
                <mesh><sphereGeometry args={[0.17, 16, 16]} /><meshBasicMaterial color="#ff5252" transparent opacity={Math.min(0.9, 0.25 + voltage / 20)} /></mesh>
                <pointLight color="#ff3b30" intensity={Math.min(6, 1 + voltage / 3)} distance={3} />
              </group>
            )}
            <Tag at={[0, 2, -2.4]} text={`${voltage} V`} />
            <Tag at={[0, 1, 1]} text={`${resistance} Ω`} />
            <Tag at={[3.8, 1.2, 1]} text={switchOn ? "Switch ON" : "Switch OFF"} />
          </Suspense>
          <CameraRig pick={pick} />
          <OrbitControls makeDefault enablePan={false} target={[0, 0.5, 0]} minDistance={2.5} maxDistance={17} maxPolarAngle={1.45} />
        </Canvas>
        </SceneError>
        </div>
      </div>
    </div>
  );
}