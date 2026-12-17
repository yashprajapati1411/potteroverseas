"use client";
import { Canvas } from "@react-three/fiber";
import {
  OrbitControls,
  Center,
  Resize,
  Sparkles,
  Float,
  useGLTF,
  ContactShadows,
} from "@react-three/drei";
import { useMemo, Suspense } from "react";
import * as T from "three";
import type { Product } from "@/lib/schema";
function Fibre() {
  const texture = useMemo(() => {
    let a = new Uint8Array(256 * 256 * 4);
    for (let j = 0; j < a.length; j += 4) {
      a[j] = a[j + 1] = a[j + 2] = Math.random() * 255;
      a[j + 3] = 255;
    }
    let t = new T.DataTexture(a, 256, 256);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.repeat.set(6, 2);
    t.needsUpdate = true;
    return t;
  }, []);
  return (
    <meshStandardMaterial
      color="#f7e7cf"
      roughness={0.88}
      side={T.DoubleSide}
      bumpMap={texture}
      bumpScale={0.006}
    />
  );
}
function Dish({
  depth = 0.21,
  bowl = false,
}: {
  depth?: number;
  bowl?: boolean;
}) {
  const points = useMemo(() => {
    const r = bowl ? 0.48 : 0.65;
    const profile = [
      [0, 0],
      [r - 0.06, 0],
      [r, 0.01],
      [r + 0.045, 0.025],
      [0.865, depth * 0.81],
      [0.895, depth * 0.95],
      [0.92, depth],
      [0.988, depth],
      [1, depth - 0.012],
      [1, depth - 0.027],
      [0.985, depth - 0.03],
      [0.92, depth - 0.026],
      [0.904, depth - 0.05],
      [r + 0.06, 0.005],
      [r, -0.018],
      [r - 0.04, -0.026],
      [0, -0.026],
    ];
    return profile.map(([x, y]) => new T.Vector2(x, y - depth / 2));
  }, [depth, bowl]);
  return (
    <mesh>
      <latheGeometry args={[points, 112]} />
      <Fibre />
    </mesh>
  );
}
function Model({ src }: { src: string }) {
  const { scene } = useGLTF(src);
  return (
    <Resize scale={2.6}>
      <Center>
        <primitive object={scene} />
      </Center>
    </Resize>
  );
}
function Floating() {
  return (
    <>
      <group scale={0.86}>
        <Float speed={1.4} rotationIntensity={0.32} floatIntensity={0.42}>
          <group
            rotation={[0.95, 0.1, 0.32]}
            position={[-0.35, 0.62, 0]}
            scale={1.25}
          >
            <Dish />
          </group>
          <group position={[0.63, -0.72, 0.2]} rotation={[0.5, 0.1, -0.29]}>
            <Dish bowl depth={0.73} />
          </group>
        </Float>
      </group>
      <Sparkles size={2} count={38} scale={4} color="#be9553" />
    </>
  );
}
export default function Three({ product: p }: { product?: Product }) {
  let dims = p?.specs.Dimensions?.split(" × ").map(parseFloat);
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={p ? "demand" : "always"}
      camera={{ position: [0, p ? 2.75 : 0.3, 5], fov: 43 }}
      gl={{ alpha: true, antialias: true }}
    >
      <hemisphereLight args={["#fffdf5", "#998776", 1.65]} />
      <directionalLight position={[-4, 6, 4]} intensity={2.2} />
      <directionalLight position={[3, 1, -4]} intensity={1.4} />
      <Suspense fallback={null}>
        {p ? (
          <>
            <group scale={1.45}>
              {p.model ? (
                <Model src={p.model} />
              ) : (
                <Dish
                  bowl={p.category === "Bowls"}
                  depth={dims ? (2 * dims[2]) / dims[0] : 0.22}
                />
              )}
            </group>
            <OrbitControls
              makeDefault
              enablePan={false}
              minDistance={2.6}
              maxDistance={7}
            />
          </>
        ) : (
          <Floating />
        )}
        {!p && (
          <ContactShadows
            position={[0, -1.52, 0]}
            scale={7}
            resolution={128}
            opacity={0.28}
            blur={2.7}
          />
        )}
      </Suspense>
    </Canvas>
  );
}
