import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Html, OrbitControls, RoundedBox, useGLTF } from "@react-three/drei";
import * as THREE from "three";

export type ChemicalAction = "test-tube" | "bicarbonate" | "vinegar" | "observe";


const GLB_ASSETS = {
  testTubeRack: "https://cdn.3dassets.dev/assets/37168/v1/model.glb",
  microscopeBench: "https://cdn.3dassets.dev/assets/16801/v1/model.glb",
  pipetteStand: "https://cdn.3dassets.dev/assets/30671/v1/model.glb",
} as const;

function RealLabAsset({
  url,
  position,
  scale,
  rotation = [0, 0, 0],
}: {
  url: string;
  position: [number, number, number];
  scale: number | [number, number, number];
  rotation?: [number, number, number];
}) {
  const { scene } = useGLTF(url);
  const model = useMemo(() => scene.clone(true), [scene]);

  return (
    <primitive
      object={model}
      position={position}
      rotation={rotation}
      scale={scale}
      castShadow
      receiveShadow
    />
  );
}

useGLTF.preload(GLB_ASSETS.testTubeRack);
useGLTF.preload(GLB_ASSETS.microscopeBench);
useGLTF.preload(GLB_ASSETS.pipetteStand);

interface ChemicalReactionsSceneProps {
  selectedAction: ChemicalAction | null;
  completedActions: ChemicalAction[];
  onAction: (action: ChemicalAction) => void;
  reactionActive: boolean;
}

function Label({ children, color = "#e2e8f0" }: { children: string; color?: string }) {
  return (
    <Html center distanceFactor={8} position={[0, 1.05, 0]}>
      <div
        style={{
          color,
          background: "rgba(2, 6, 23, 0.88)",
          border: "1px solid rgba(56, 189, 248, 0.35)",
          borderRadius: 8,
          padding: "5px 8px",
          fontSize: 11,
          fontWeight: 700,
          whiteSpace: "nowrap",
          pointerEvents: "none",
          boxShadow: "0 8px 24px rgba(0,0,0,.25)",
        }}
      >
        {children}
      </div>
    </Html>
  );
}


function LabRoom() {
  const shelfBottles = [
    ["#22d3ee", -4.5, 2.0],
    ["#a855f7", -3.8, 2.0],
    ["#38bdf8", 3.7, 2.0],
    ["#ec4899", 4.4, 2.0],
    ["#22c55e", -4.5, 1.25],
    ["#f59e0b", -3.8, 1.25],
    ["#06b6d4", 3.7, 1.25],
    ["#8b5cf6", 4.4, 1.25],
  ] as const;

  return (
    <group>
      {/* Laboratory floor */}
      <mesh position={[0, -1.72, 0]} receiveShadow>
        <boxGeometry args={[18, 0.25, 13]} />
        <meshStandardMaterial color="#0b1220" metalness={0.25} roughness={0.72} />
      </mesh>

      {/* Back wall */}
      <mesh position={[0, 2.0, -4.15]} receiveShadow>
        <boxGeometry args={[18, 7.5, 0.35]} />
        <meshStandardMaterial color="#111c2d" roughness={0.7} />
      </mesh>

      {/* Side walls */}
      <mesh position={[-8.85, 2.0, 0]} receiveShadow>
        <boxGeometry args={[0.3, 7.5, 8.6]} />
        <meshStandardMaterial color="#0b1525" roughness={0.72} />
      </mesh>
      <mesh position={[8.85, 2.0, 0]} receiveShadow>
        <boxGeometry args={[0.3, 7.5, 8.6]} />
        <meshStandardMaterial color="#0b1525" roughness={0.72} />
      </mesh>

      {/* Back-wall cyan light strips */}
      <mesh position={[-6.5, 3.55, -3.94]}>
        <boxGeometry args={[2.8, 0.035, 0.035]} />
        <meshBasicMaterial color="#22d3ee" />
      </mesh>
      <mesh position={[6.5, 3.55, -3.94]}>
        <boxGeometry args={[2.8, 0.035, 0.035]} />
        <meshBasicMaterial color="#38bdf8" />
      </mesh>

      {/* Wall shelves */}
      <RoundedBox args={[3.6, 0.16, 0.5]} radius={0.03} smoothness={3} position={[-4.1, 2.05, -3.88]}>
        <meshStandardMaterial color="#263449" metalness={0.35} roughness={0.45} />
      </RoundedBox>
      <RoundedBox args={[3.6, 0.16, 0.5]} radius={0.03} smoothness={3} position={[-4.1, 1.3, -3.88]}>
        <meshStandardMaterial color="#263449" metalness={0.35} roughness={0.45} />
      </RoundedBox>
      <RoundedBox args={[3.6, 0.16, 0.5]} radius={0.03} smoothness={3} position={[4.1, 2.05, -3.88]}>
        <meshStandardMaterial color="#263449" metalness={0.35} roughness={0.45} />
      </RoundedBox>
      <RoundedBox args={[3.6, 0.16, 0.5]} radius={0.03} smoothness={3} position={[4.1, 1.3, -3.88]}>
        <meshStandardMaterial color="#263449" metalness={0.35} roughness={0.45} />
      </RoundedBox>

      {shelfBottles.map(([color, x, y], index) => (
        <group key={index} position={[x, y + 0.28, -3.55]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.13, 0.15, 0.5, 18]} />
            <meshStandardMaterial color="#dbeafe" transparent opacity={0.7} roughness={0.15} />
          </mesh>
          <mesh position={[0, -0.04, 0.15]}>
            <cylinderGeometry args={[0.095, 0.095, 0.3, 16]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.18} transparent opacity={0.9} />
          </mesh>
        </group>
      ))}

      {/* Central digital laboratory display */}
      <group position={[0, 2.45, -3.92]}>
        <RoundedBox args={[4.4, 1.8, 0.22]} radius={0.08} smoothness={4}>
          <meshStandardMaterial color="#172033" metalness={0.7} roughness={0.25} />
        </RoundedBox>
        <mesh position={[0, 0, 0.13]}>
          <planeGeometry args={[3.85, 1.35]} />
          <meshBasicMaterial color="#061b31" />
        </mesh>
        <mesh position={[-1.15, 0.1, 0.15]}>
          <torusGeometry args={[0.38, 0.035, 10, 32]} />
          <meshBasicMaterial color="#22d3ee" />
        </mesh>
        <mesh position={[-1.15, 0.1, 0.15]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.19, 0.025, 10, 24]} />
          <meshBasicMaterial color="#a855f7" />
        </mesh>
        <mesh position={[0.75, 0.1, 0.15]}>
          <planeGeometry args={[1.35, 0.035]} />
          <meshBasicMaterial color="#22d3ee" />
        </mesh>
        <mesh position={[0.75, -0.18, 0.15]}>
          <planeGeometry args={[0.9, 0.035]} />
          <meshBasicMaterial color="#8b5cf6" />
        </mesh>
        <Html center distanceFactor={10} position={[0, -0.62, 0.2]}>
          <div style={{ color: "#67e8f9", fontSize: 9, fontWeight: 800, letterSpacing: "0.14em", whiteSpace: "nowrap", pointerEvents: "none" }}>
            VIRTUAL CHEMISTRY LAB
          </div>
        </Html>
      </group>

      {/* Cabinets under shelves */}
      {[-4.1, 4.1].map((x) => (
        <group key={x} position={[x, -0.05, -3.55]}>
          <RoundedBox args={[3.8, 1.65, 0.72]} radius={0.05} smoothness={3}>
            <meshStandardMaterial color="#162235" metalness={0.4} roughness={0.5} />
          </RoundedBox>
          {[-0.9, 0.9].map((dx) => (
            <mesh key={dx} position={[dx, 0, 0.38]}>
              <boxGeometry args={[0.04, 0.65, 0.02]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
          ))}
        </group>
      ))}

      {/* Overhead light panels */}
      {[-4.6, 0, 4.6].map((x) => (
        <group key={x} position={[x, 5.35, -0.8]}>
          <RoundedBox args={[2.4, 0.08, 0.9]} radius={0.03} smoothness={3}>
            <meshStandardMaterial color="#dbeafe" emissive="#67e8f9" emissiveIntensity={0.7} />
          </RoundedBox>
          <pointLight position={[0, -0.2, 0]} color="#bfefff" intensity={2.1} distance={6} />
        </group>
      ))}

      {/* Small lab monitor / equipment on rear bench */}
      <group position={[6.25, 0.65, -3.35]}>
        <RoundedBox args={[1.55, 1.0, 0.28]} radius={0.05} smoothness={3}>
          <meshStandardMaterial color="#111827" metalness={0.6} roughness={0.28} />
        </RoundedBox>
        <mesh position={[0, 0, 0.17]}>
          <planeGeometry args={[1.25, 0.72]} />
          <meshBasicMaterial color="#062338" />
        </mesh>
        <mesh position={[0, 0.02, 0.19]}>
          <planeGeometry args={[0.7, 0.025]} />
          <meshBasicMaterial color="#22d3ee" />
        </mesh>
      </group>
    </group>
  );
}

function LabBench() {
  return (
    <group>
      <RoundedBox args={[14, 0.45, 5.4]} radius={0.12} smoothness={5} position={[0, -1.25, 0]} receiveShadow>
        <meshStandardMaterial color="#172033" metalness={0.55} roughness={0.32} />
      </RoundedBox>
      <RoundedBox args={[14.3, 0.16, 5.7]} radius={0.05} smoothness={3} position={[0, -1.0, 0]}>
        <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.38} />
      </RoundedBox>
      <mesh position={[-5.6, -3.2, 0]} castShadow>
        <boxGeometry args={[0.35, 4, 4.6]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[5.6, -3.2, 0]} castShadow>
        <boxGeometry args={[0.35, 4, 4.6]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[0, -3.2, -2.1]} castShadow>
        <boxGeometry args={[11, 4, 0.35]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
    </group>
  );
}

function TestTube({ active, completed, onClick }: { active: boolean; completed: boolean; onClick: () => void }) {
  const bubbles = useMemo(() => Array.from({ length: 7 }, (_, i) => i), []);

  return (
    <group position={[0, -0.18, 0.15]} onClick={(event) => { event.stopPropagation(); onClick(); }}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.32, 1.85, 32, 1, true]} />
        <meshPhysicalMaterial color="#dbeafe" transmission={0.75} roughness={0.08} thickness={0.18} transparent opacity={0.48} />
      </mesh>
      <mesh position={[0, -0.48, 0]}>
        <sphereGeometry args={[0.32, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={completed ? "#c084fc" : "#f8fafc"} transparent opacity={0.72} />
      </mesh>
      <mesh position={[0, 1.35, 0]}>
        <torusGeometry args={[0.37, 0.035, 12, 32]} />
        <meshStandardMaterial color={active ? "#22d3ee" : "#64748b"} emissive={active ? "#06b6d4" : "#000000"} emissiveIntensity={active ? 0.8 : 0} />
      </mesh>
      {completed && bubbles.map((bubble) => (
        <ReactionBubble key={bubble} index={bubble} active={active} />
      ))}
      <Label color={active ? "#67e8f9" : "#cbd5e1"}>{active ? "CLICKED" : "TEST TUBE"}</Label>
    </group>
  );
}

function ReactionBubble({ index, active }: { index: number; active: boolean }) {
  const ref = useRef<THREE.Mesh>(null);
  const baseY = -0.15 + (index % 3) * 0.22;
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * (active ? 1.7 : 0.7) + index;
    ref.current.position.y = baseY + (Math.sin(t) * 0.15 + 0.35);
    ref.current.position.x = Math.sin(t * 0.8) * (0.12 + (index % 2) * 0.08);
    const scale = 0.7 + (Math.sin(t * 1.3) + 1) * 0.18;
    ref.current.scale.setScalar(scale);
  });
  return (
    <mesh ref={ref} position={[0, baseY, 0]}>
      <sphereGeometry args={[0.055 + (index % 3) * 0.012, 16, 16]} />
      <meshStandardMaterial color="#e9d5ff" emissive="#a855f7" emissiveIntensity={0.7} transparent opacity={0.82} />
    </mesh>
  );
}

function Bottle({ position, label, color, action, active, onClick }: { position: [number, number, number]; label: string; color: string; action: ChemicalAction; active: boolean; onClick: () => void }) {
  return (
    <group position={position} onClick={(event) => { event.stopPropagation(); onClick(); }}>
      <RoundedBox args={[0.95, 1.7, 0.95]} radius={0.16} smoothness={5} castShadow>
        <meshStandardMaterial color="#e2e8f0" roughness={0.18} metalness={0.08} />
      </RoundedBox>
      <mesh position={[0, 0.98, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.42, 24]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.06, 0.49]}>
        <planeGeometry args={[0.68, 0.42]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <Html center distanceFactor={7} position={[0, 0.06, 0.52]}>
        <div style={{ color: "#fff", fontSize: 9, fontWeight: 800, whiteSpace: "nowrap", pointerEvents: "none" }}>{label}</div>
      </Html>
      {active && <pointLight color={color} intensity={1.2} distance={2.5} />}
      <Html center distanceFactor={8} position={[0, -1.18, 0]}>
        <div style={{ color: active ? "#67e8f9" : "#cbd5e1", fontSize: 10, fontWeight: 700, whiteSpace: "nowrap", pointerEvents: "none" }}>
          {action === "bicarbonate" ? "SODIUM BICARBONATE" : "VINEGAR"}
        </div>
      </Html>
    </group>
  );
}

function Beaker({ active, onClick }: { active: boolean; onClick: () => void }) {
  return (
    <group position={[3.2, -0.08, 0]} onClick={(event) => { event.stopPropagation(); onClick(); }}>
      <mesh castShadow>
        <cylinderGeometry args={[0.72, 0.58, 1.45, 32, 1, true]} />
        <meshPhysicalMaterial color="#dbeafe" transmission={0.72} roughness={0.08} thickness={0.15} transparent opacity={0.45} />
      </mesh>
      <mesh position={[0, -0.45, 0]}>
        <cylinderGeometry args={[0.57, 0.57, 0.48, 32]} />
        <meshStandardMaterial color="#67e8f9" transparent opacity={0.5} />
      </mesh>
      <mesh position={[0, 0.74, 0]}>
        <torusGeometry args={[0.68, 0.045, 12, 32]} />
        <meshStandardMaterial color={active ? "#22d3ee" : "#64748b"} emissive={active ? "#06b6d4" : "#000000"} emissiveIntensity={active ? 0.8 : 0} />
      </mesh>
      <Label color={active ? "#67e8f9" : "#cbd5e1"}>{active ? "REACTION OBSERVED" : "BEAKER"}</Label>
    </group>
  );
}

function Scene({ selectedAction, completedActions, onAction, reactionActive }: ChemicalReactionsSceneProps) {
  const testTubeDone = completedActions.includes("test-tube");
  const observeDone = completedActions.includes("observe");

  return (
    <>
      <color attach="background" args={["#050b16"]} />
      <fog attach="fog" args={["#050b16", 11, 22]} />
      <ambientLight intensity={0.82} />
      <directionalLight position={[4, 8, 6]} intensity={2.1} castShadow shadow-mapSize={[2048, 2048]} />
      <pointLight position={[-5, 2.5, 1]} color="#22d3ee" intensity={3.2} distance={10} />
      <pointLight position={[5, 2.2, -2]} color="#8b5cf6" intensity={2.4} distance={9} />

      <LabRoom />
      <LabBench />

      {/* Real GLB laboratory assets. These are CC0 models loaded from a CORS-enabled CDN. */}
      <RealLabAsset
        url={GLB_ASSETS.microscopeBench}
        position={[-5.35, -0.98, -2.55]}
        scale={1.35}
        rotation={[0, 0.18, 0]}
      />
      <RealLabAsset
        url={GLB_ASSETS.testTubeRack}
        position={[-4.05, -0.94, -0.95]}
        scale={3.15}
        rotation={[0, 0.12, 0]}
      />
      <RealLabAsset
        url={GLB_ASSETS.pipetteStand}
        position={[2.15, -0.98, -1.55]}
        scale={3.4}
        rotation={[0, -0.18, 0]}
      />
      <TestTube active={selectedAction === "test-tube"} completed={testTubeDone} onClick={() => onAction("test-tube")} />
      <Bottle position={[-3.1, -0.1, 0]} label="NaHCO₃" color="#2563eb" action="bicarbonate" active={selectedAction === "bicarbonate"} onClick={() => onAction("bicarbonate")} />
      <Bottle position={[-1.7, -0.1, 0]} label="CH₃COOH" color="#db2777" action="vinegar" active={selectedAction === "vinegar"} onClick={() => onAction("vinegar")} />
      <Beaker active={selectedAction === "observe" || observeDone} onClick={() => onAction("observe")} />

      <group position={[4.9, 0.15, -0.1]}>
        <RoundedBox args={[2.1, 1.4, 1.25]} radius={0.12} smoothness={5} castShadow>
          <meshStandardMaterial color="#172033" metalness={0.65} roughness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0.2, 0.66]}>
          <planeGeometry args={[1.35, 0.48]} />
          <meshBasicMaterial color="#020617" />
        </mesh>
        <Html center distanceFactor={8} position={[0, 0.2, 0.69]}>
          <div style={{ color: reactionActive ? "#34d399" : "#64748b", fontSize: 10, fontWeight: 800, whiteSpace: "nowrap", pointerEvents: "none" }}>
            {reactionActive ? "REACTION ACTIVE" : "READY"}
          </div>
        </Html>
      </group>

      <ContactShadows position={[0, -1.0, 0]} opacity={0.5} scale={15} blur={2.5} far={5} />
      <Environment preset="warehouse" />
      <OrbitControls enablePan={false} minDistance={8} maxDistance={17} minPolarAngle={Math.PI / 4.5} maxPolarAngle={Math.PI / 2.05} target={[0, 0.05, -0.4]} />
    </>
  );
}

export default function ChemicalReactionsScene(props: ChemicalReactionsSceneProps) {
  return (
    <div className="h-[560px] w-full overflow-hidden rounded-2xl border border-cyan-500/20 bg-[#07111f] shadow-2xl">
      <Canvas shadows camera={{ position: [0, 3.0, 12.8], fov: 43 }} gl={{ antialias: true, powerPreference: "high-performance" }}>
        <Scene {...props} />
      </Canvas>
    </div>
  );
}
