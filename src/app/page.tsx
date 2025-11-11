"use client";

import { useMemo, useRef, useState, useEffect, useCallback } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  MeshDistortMaterial,
  OrbitControls,
  Html,
  Billboard,
  Trail,
  Sparkles,
  AdaptiveDpr,
  AdaptiveEvents,
} from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import * as THREE from "three";

export default function SplashPortal() {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);
  const [pauseOrbit, setPauseOrbit] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [bloomOn, setBloomOn] = useState(true);

  // 🔋 MODO LITE (auto + manual)
  const [isLite, setIsLite] = useState(false);
  useEffect(() => {
    // heurística leve para mobile/low-end
    const isSmallScreen = typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches;
    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    const mem = (navigator as any).deviceMemory || 4;            // 1,2,4,8...
    const cores = (navigator as any).hardwareConcurrency || 4;   // nº de threads
    if (isSmallScreen || dpr > 2 || mem <= 4 || cores <= 4) setIsLite(true);
  }, []);

  const [quality, setQuality] = useState<"high" | "medium" | "low">("high");

  // atalhos
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        document.getElementById("open-palette")?.click();
      }
      if (e.key.toLowerCase() === "p") setPauseOrbit((v) => !v);
      if (e.key.toLowerCase() === "g") setShowGrid((v) => !v);
      if (e.key.toLowerCase() === "b") setBloomOn((v) => !v);
      if (e.key.toLowerCase() === "l") setIsLite((v) => !v); // toggle rápido
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleEnter = useCallback(() => {
    if (!leaving) setLeaving(true);
  }, [leaving]);

  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => router.push("/inicio"), 950);
    return () => clearTimeout(t);
  }, [leaving, router]);

  // —— Parâmetros por modo/qualidade —— //
  const sphereSegments = isLite ? 32 : quality === "high" ? 64 : quality === "medium" ? 48 : 32;
  const particleCount = isLite ? 320 : quality === "high" ? 900 : quality === "medium" ? 650 : 420;
  const enableBloom = !isLite && bloomOn && quality !== "low";
  const enableTrail = !isLite && quality !== "low";
  const enableSparkles = !isLite;
  const dprRange: [number, number] = isLite
    ? [1, 1]                                     // DPR travado em Lite
    : [1, quality === "high" ? 1.35 : quality === "medium" ? 1.2 : 1];

  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-[#0a0f14] text-white">
      {/* Backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_40%_at_50%_30%,rgba(16,185,129,0.15),transparent),radial-gradient(40%_30%_at_70%_70%,rgba(59,130,246,0.15),transparent)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_60%,#000_100%)] mix-blend-multiply opacity-70" />

      {/* Toggle Modo Lite (HUD flutuante) */}
      <div className="pointer-events-auto absolute right-4 top-4 z-20">
        <button
          onClick={() => setIsLite((v) => !v)}
          className="rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs backdrop-blur hover:bg-white/15"
        >
          Modo {isLite ? "Lite" : "Full"} (L)
        </button>
      </div>

      {/* 3D */}
      <div className="absolute inset-0">
        <Canvas
          camera={{ position: [0, 0, 3.6], fov: 45 }}
          dpr={dprRange}
          gl={{
            powerPreference: "high-performance",
            antialias: !isLite,         // sem AA em Lite → ganho bom no mobile
            preserveDrawingBuffer: false,
          }}
        >
          {/* controlador de FPS -> ajusta quality (só quando não está em Lite) */}
          {!isLite && <QualityController setQuality={setQuality} />}

          <color attach="background" args={["#0a0f14"]} />
          <ambientLight intensity={0.6} />
          <pointLight position={[5, 5, 5]} intensity={1.2} />
          <AdaptiveDpr pixelated />
          <AdaptiveEvents />

          {showGrid && <gridHelper args={[20, 40, "#1f2937", "#1f2937"]} />}

          <Particles count={particleCount} radius={2.6} />
          <PulsingSphere segments={sphereSegments} />
          <OrbitingChips pause={pauseOrbit} enableTrail={enableTrail} onSelect={(href) => router.push(href)} />

          {/* SFX */}
          {enableSparkles && <Sparkles count={quality === "low" ? 12 : 24} size={1.2} scale={6} speed={0.5} />}
          {enableBloom && (
            <EffectComposer multisampling={0}>
              <Bloom intensity={0.36} luminanceThreshold={0.3} mipmapBlur resolutionScale={0.6} />
              <Vignette eskil={false} offset={0.22} darkness={0.7} />
            </EffectComposer>
          )}

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate
            autoRotateSpeed={isLite ? 0.18 : quality === "low" ? 0.2 : 0.35}
            enableDamping
            dampingFactor={0.08}
          />
        </Canvas>
      </div>

      {/* HUD principal */}
      <div className="relative z-10 grid min-h-dvh place-items-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }}
          className="text-center px-6"
        >
          <p className="text-sm/6 tracking-wide text-emerald-300/80">Portfolio Synergy</p>
          <h1 className="mt-3 text-4xl md:text-6xl font-semibold tracking-tight">
            Um <span className="text-emerald-400">portal</span> para o meu portfólio
          </h1>
          <p className="mt-3 text-sm md:text-base text-white/70 max-w-xl mx-auto">
            Arte · 3D · Web · IoT · Automação — entra e explora as camadas do projeto.
          </p>
          <div className="mt-7 flex items-center justify-center gap-3">
            <motion.button
              onClick={handleEnter}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              className="rounded-2xl px-5 py-2.5 bg-white text-slate-900 font-medium shadow-[0_0_0_2px_rgba(16,185,129,0.35)] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80"
              aria-label="Entrar no portfólio"
            >
              Entrar →
            </motion.button>
            <button
              id="open-palette"
              onClick={() => document.querySelector<HTMLAnchorElement>("#palette")?.click()}
              className="rounded-2xl px-4 py-2 border border-white/20 text-white/80 hover:text-white hover:border-white/40 transition"
            >
              Abrir Palette ⌘K
            </button>
          </div>
          <p className="mt-4 text-xs text-white/50">
            atalhos: <kbd>P</kbd> pausar · <kbd>G</kbd> grade · <kbd>B</kbd> bloom · <kbd>L</kbd> modo {isLite ? "Full" : "Lite"}
          </p>
        </motion.div>
      </div>

      {/* Overlay de saída */}
      <AnimatePresence>
        {leaving && (
          <motion.div
            key="absorb"
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 45, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
            className="pointer-events-none absolute left-1/2 top-1/2 z-50 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.9),rgba(59,130,246,0.65),transparent_70%)] blur-[1px]"
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/** esfera central */
function PulsingSphere({ segments = 64 }: { segments?: number }) {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    ref.current.rotation.y = t * 0.3;
  });
  return (
    <mesh ref={ref} position={[0, 0, 0]}>
      <sphereGeometry args={[1, segments, segments]} />
      <MeshDistortMaterial
        speed={1.05}
        distort={0.22}
        color="#34d399"
        emissive="#0ea5e9"
        emissiveIntensity={0.2}
        roughness={0.12}
        metalness={0.34}
        envMapIntensity={0.34}
      />
    </mesh>
  );
}

/** partículas */
function Particles({ count = 600, radius = 2.4 }: { count?: number; radius?: number }) {
  const ref = useRef<THREE.Points>(null!);
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = radius * (0.6 + Math.random() * 0.6);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
    }
    return pos;
  }, [count, radius]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    ref.current.rotation.y = t * 0.05;
    ref.current.rotation.x = Math.sin(t * 0.16) * 0.06;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.012} sizeAttenuation color="#a7f3d0" transparent opacity={0.88} />
    </points>
  );
}

/** dados dos “satélites” */
const CHIP_DATA = [
  { label: "Web / Rails", href: "/area/web", hint: "Hotwire, Tailwind, Supabase" },
  { label: "3D / Renders", href: "/area/3d", hint: "Three.js, Blender" },
  { label: "IoT / AgriloT", href: "/area/iot", hint: "ESP32, MQTT, Mapbox" },
  { label: "Automação", href: "/area/automacao", hint: "n8n, Scripts, Pipelines" },
  { label: "Design / Arte", href: "/area/arte", hint: "Ilustração, Logos, UI" },
  { label: "Vídeo", href: "/area/video", hint: "Edição, FX, Motion" },
];

/** chips orbitais */
function OrbitingChips({
  radius = 1.8,
  pause = false,
  enableTrail = true,
  onSelect,
}: {
  radius?: number;
  pause?: boolean;
  enableTrail?: boolean;
  onSelect: (href: string) => void;
}) {
  const group = useRef<THREE.Group>(null!);
  const t0 = useRef(Math.random() * Math.PI * 2);
  const { camera } = useThree();
  const speeds = useMemo(() => CHIP_DATA.map((_, i) => 0.22 + (i % 3) * 0.05), []);
  const offsets = useMemo(() => CHIP_DATA.map((_, i) => (i / CHIP_DATA.length) * Math.PI * 2), []);
  const yBands = useMemo(
    () => CHIP_DATA.map((_, i) => THREE.MathUtils.mapLinear(i, 0, CHIP_DATA.length - 1, -0.6, 0.6)),
    []
  );

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.getElapsedTime();
    group.current.children.forEach((child, i) => {
      const ang = t0.current + (pause ? offsets[i] : offsets[i] + t * speeds[i] * 0.45);
      const r = radius + Math.sin(t * 0.55 + i) * 0.07;
      const x = Math.cos(ang) * r;
      const z = Math.sin(ang) * r;
      child.position.set(x, yBands[i], z);
      child.lookAt(camera.position);
    });
  });

  return (
    <group ref={group}>
      {CHIP_DATA.map((chip) => (
        <ChipBillboard
          key={chip.href}
          label={chip.label}
          hint={chip.hint}
          onClick={() => onSelect(chip.href)}
          enableTrail={enableTrail}
        />
      ))}
    </group>
  );
}

function ChipBillboard({
  label,
  hint,
  onClick,
  enableTrail,
}: {
  label: string;
  hint?: string;
  onClick?: () => void;
  enableTrail?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <Billboard follow>
      {enableTrail && (
        <Trail width={0.07} color={new THREE.Color("#34d399")} length={1.4} decay={0.9} attenuation={(t) => t}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.02, 16, 16]} />
            <meshStandardMaterial emissive={"#34d399"} emissiveIntensity={hovered ? 1.1 : 0.55} color={"#052e2b"} />
          </mesh>
        </Trail>
      )}

      <Html transform distanceFactor={1.5}>
        <button
          onClick={onClick}
          className={`select-none rounded-xl border px-3 py-1.5 text-[12px] md:text-[13px] shadow-sm backdrop-blur ${
            hovered ? "border-emerald-400/60 bg-white/10" : "border-white/15 bg-white/5"
          } focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/80`}
          style={{ whiteSpace: "nowrap" }}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <span className="font-medium">{label}</span>
          {hint && <span className="ml-2 opacity-60">· {hint}</span>}
        </button>
      </Html>
    </Billboard>
  );
}

/** Controlador de FPS (só usado quando não está em Lite) */
function QualityController({
  setQuality,
}: {
  setQuality: React.Dispatch<React.SetStateAction<"high" | "medium" | "low">>;
}) {
  const lowStreak = useRef(0);
  const highStreak = useRef(0);
  const acc = useRef(0);
  const frames = useRef(0);
  const last = useRef(performance.now());

  useFrame(() => {
    const now = performance.now();
    const dt = (now - last.current) / 1000;
    last.current = now;

    const fps = 1 / Math.max(1e-4, dt);
    acc.current += fps;
    frames.current += 1;

    if (frames.current >= 30) {
      const avg = acc.current / frames.current;
      acc.current = 0;
      frames.current = 0;

      if (avg < 35) {
        lowStreak.current++; highStreak.current = 0;
      } else if (avg > 52) {
        highStreak.current++; lowStreak.current = 0;
      } else {
        lowStreak.current = 0; highStreak.current = 0;
      }

      if (lowStreak.current >= 3) {
        setQuality((q) => (q === "high" ? "medium" : "low"));
        lowStreak.current = 0;
      }
      if (highStreak.current >= 6) {
        setQuality((q) => (q === "low" ? "medium" : "high"));
        highStreak.current = 0;
      }
    }
  });
  return null;
}
