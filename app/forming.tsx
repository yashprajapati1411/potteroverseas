"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as T from "three";
import { useMemo, useEffect, useRef } from "react";

type Load = (ready: boolean) => void;
// A rolled edge and a shallow pressed well, turned about the vertical axis.
const profile = [
  [0, 0],
  [0.64, 0],
  [0.69, 0.005],
  [0.735, 0.024],
  [0.837, 0.138],
  [0.858, 0.154],
  [0.89, 0.164],
  [0.98, 0.164],
  [0.997, 0.157],
  [1, 0.145],
  [0.99, 0.132],
  [0.889, 0.132],
  [0.868, 0.122],
  [0.761, 0.002],
  [0.708, -0.024],
  [0.663, -0.031],
  [0, -0.031],
].map(([r, y]) => new T.Vector2(r, y - 0.08));
const smooth = (value: number, low: number, high: number) =>
  T.MathUtils.smoothstep(value, low, high);

function Assembly({ loaded }: { loaded: Load }) {
  const canvas = useThree((state) => state.gl.domElement);
  const root = useRef<T.Group>(null!),
    time = useRef(0);
  const { lines, positions, particles, bump, finish } = useMemo(() => {
    let seed = 52003;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const count = 1850;
    const particles = Array.from({ length: count }, () => ({
      a: random() * Math.PI * 2,
      r: Math.sqrt(random()),
      height: random() - 0.5,
      offset: random() * 0.35,
      length: 0.015 + random() * 0.072,
      spin: random() * 8,
    }));
    const lines = new T.BufferGeometry(),
      positions = new T.BufferAttribute(
        new Float32Array(count * 6),
        3,
      ).setUsage(T.DynamicDrawUsage);
    const colors = new Float32Array(count * 6);
    particles.forEach((_, i) => {
      const color = new T.Color().lerpColors(
        new T.Color("#aa7142"),
        new T.Color("#ffe1b3"),
        random(),
      );
      color.toArray(colors, i * 6);
      color.toArray(colors, i * 6 + 3);
    });
    lines.setAttribute("position", positions);
    lines.setAttribute("color", new T.BufferAttribute(colors, 3));
    const grain = new Uint8Array(512 * 512);
    for (let i = 0; i < grain.length; i++)
      grain[i] = Math.floor(random() * 256);
    const bump = new T.DataTexture(grain, 512, 512, T.RedFormat);
    bump.wrapS = bump.wrapT = T.RepeatWrapping;
    bump.repeat.set(3, 1);
    bump.needsUpdate = true;
    const finish = new T.MeshStandardMaterial({
      color: "#e5c9a0",
      roughness: 0.96,
      side: T.DoubleSide,
      bumpMap: bump,
      bumpScale: 0.007,
      transparent: true,
    });
    return { lines, positions, particles, bump, finish };
  }, []);
  useEffect(() => {
    const lost = () => loaded(false),
      restore = () => loaded(true);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", restore);
    loaded(true);
    return () => {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", restore);
      lines.dispose();
      bump.dispose();
      finish.dispose();
    };
  }, [canvas, loaded, lines, bump, finish]);
  const strands = useRef<T.LineBasicMaterial>(null!);
  useFrame(({ pointer }, delta) => {
    const t = (time.current += Math.min(delta, 0.07));
    const cycle = t % 13;
    const press = smooth(cycle, 2.4, 6.2) * (1 - smooth(cycle, 10.7, 12.75));
    root.current.rotation.x =
      0.54 + 0.29 * press + 0.08 * Math.sin(t * 0.92) + 0.09 * pointer.y;
    root.current.rotation.z =
      -0.16 + 0.11 * Math.sin(t * 0.61) + 0.075 * pointer.x;
    root.current.position.y = 0.055 * Math.sin(t * 0.8);
    finish.opacity = smooth(press, 0.28, 0.91);
    strands.current.opacity = (1 - smooth(press, 0.5, 0.98)) * 0.8;
    if (press > 0.98) return;
    particles.forEach(({ a, r, height, offset, length, spin }, i) => {
      const gather =
        smooth(cycle, 0.25 + offset * 4, 4.1 + offset * 4) *
        (1 - smooth(cycle, 10.45 + offset, 12.8));
      const angle = a + gather * 2.7 + t * 0.24;
      const loose = 1 - gather;
      const radius = r * (1 + 0.29 * loose);
      const x = radius * Math.cos(angle);
      const z = radius * Math.sin(angle) * (1 - 0.49 * loose);
      const y =
        loose * (height * 0.86 + 0.16 * Math.sin(spin + t + x * 3)) +
        gather * (0.16 * smooth(r, 0.7, 0.88) - 0.08);
      const bend = angle + 1.57 + loose * Math.cos(spin + t);
      positions.setXYZ(i * 2, x, y, z);
      positions.setXYZ(
        i * 2 + 1,
        x + Math.cos(bend) * length,
        y + height * 0.07 * loose,
        z + Math.sin(bend) * length,
      );
    });
    positions.needsUpdate = true;
  });
  return (
    <group ref={root}>
      <mesh material={finish}>
        <latheGeometry args={[profile, 160]} />
      </mesh>
      <lineSegments geometry={lines} frustumCulled={false}>
        <lineBasicMaterial
          ref={strands}
          transparent
          vertexColors
          depthWrite={false}
        />
      </lineSegments>
    </group>
  );
}
export default function Forming({
  paused,
  loaded,
}: {
  paused: boolean;
  loaded: Load;
}) {
  return (
    <Canvas
      camera={{ position: [0, 0, 4.1], fov: 31 }}
      dpr={[1, 1.35]}
      gl={{ antialias: true, alpha: true }}
      frameloop={paused ? "demand" : "always"}
    >
      <hemisphereLight args={["#ffeeda", "#7b4b35", 1.05]} />
      <directionalLight
        position={[-3, 5, 1.2]}
        intensity={2.1}
        color="#fff3e2"
      />
      <directionalLight position={[3, 2, -3]} intensity={1.5} color="#ffdfb3" />
      <Assembly loaded={loaded} />
    </Canvas>
  );
}
