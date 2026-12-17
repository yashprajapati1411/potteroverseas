"use client";
import { useState, useRef, useEffect, Component, type ReactNode } from "react";
import dynamic from "next/dynamic";
import type { Product, Market } from "@/lib/schema";
const Three = dynamic(() => import("./three"), { ssr: false });
type Props = {
  kind: "product" | "hero" | "earth";
  product?: Product;
  market?: Market;
};
class Boundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
export function Stage(props: Props) {
  let ref = useRef<HTMLDivElement>(null),
    [on, show] = useState(false);
  const fallback =
    props.kind === "earth" ? (
      <svg
        className="fallback"
        viewBox="0 0 400 400"
        role="img"
        aria-label="Illustrative global trade routes from India"
      >
        <defs>
          <radialGradient id="globeGlow" cx="42%" cy="38%" r="55%">
            <stop offset="0%" stopColor="#6b4435" />
            <stop offset="68%" stopColor="#3c2218" />
            <stop offset="100%" stopColor="#211610" />
          </radialGradient>
        </defs>
        <circle
          cx="200"
          cy="200"
          r="156"
          fill="url(#globeGlow)"
          stroke="#9f5948"
          strokeOpacity="0.45"
          strokeWidth="1.5"
        />
        <ellipse
          cx="200"
          cy="200"
          rx="156"
          ry="58"
          fill="none"
          stroke="#f2dbc8"
          strokeOpacity="0.16"
        />
        <ellipse
          cx="200"
          cy="200"
          rx="74"
          ry="156"
          fill="none"
          stroke="#f2dbc8"
          strokeOpacity="0.16"
        />
        <path
          d="M236 184 Q188 112 126 154"
          fill="none"
          stroke="#f5a869"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="236" cy="184" r="5" fill="#ffd18f" />
        <circle cx="126" cy="154" r="5" fill="#ffd18f" />
      </svg>
    ) : (
      <img
        className="fallback"
        src={
          props.product?.images[0] ||
          {
            hero: "/plates.webp",
            product: "/plate.webp",
          }[props.kind]
        }
        alt=""
      />
    );
  useEffect(() => {
    let el = ref.current!,
      manual = props.kind === "product";
    if (
      !manual &&
      (matchMedia("(prefers-reduced-motion: reduce)").matches ||
        (navigator as Navigator & { connection?: { saveData?: boolean } })
          .connection?.saveData)
    )
      return;
    if (!document.createElement("canvas").getContext("webgl2")) return;
    let observer = new IntersectionObserver(([entry]) =>
      show(entry.isIntersecting),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [props.kind]);
  return (
    <div
      ref={ref}
      className={"stage " + (props.kind === "hero" ? "floating" : props.kind)}
    >
      <Boundary fallback={fallback}>
        {!on ? (
          fallback
        ) : props.kind === "earth" ? (
          <Earth market={props.market} />
        ) : (
          <Three {...props} />
        )}
      </Boundary>
    </div>
  );
}
function Earth({ market }: { market?: Market }) {
  const hostRef = useRef<HTMLDivElement>(null),
    angle = useRef(0),
    drag = useRef<number | null>(null);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let active = true,
      frame = 0,
      remove = () => {};
    const canvas = document.createElement("canvas");
    canvas.setAttribute(
      "aria-label",
      "Interactive globe with an illustrative route",
    );
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    host.replaceChildren(canvas);
    import("cobe").then(({ default: create }) => {
      if (!active) return;
      const width = Math.max(host.clientWidth, 320) * 1.5,
        from: [number, number] = [23.02, 72.57],
        to: [number, number] = [market?.lat || 25, market?.lng || 55];
      angle.current = -(((to[1] + from[1]) * Math.PI) / 360) - Math.PI / 2;
      const started = performance.now();
      const globe = create(canvas, {
        width,
        height: width,
        devicePixelRatio: 1.5,
        phi: angle.current,
        theta: 0.38,
        dark: 1,
        diffuse: 1.4,
        mapSamples: 42000,
        mapBrightness: 3.4,
        baseColor: [0.38, 0.235, 0.17],
        glowColor: [0.24, 0.125, 0.08],
        arcColor: [0.96, 0.66, 0.41],
        arcHeight: 0.22,
        arcWidth: 0.65,
        scale: 0.91,
        markerColor: [1, 0.82, 0.56],
        markers: [
          { location: from, size: 0.033 },
          { location: to, size: 0.032 },
        ],
      });
      remove = () => globe.destroy();
      function loop(ms: number) {
        if (!active) return;
        const t = (ms - started) * 0.001;
        const progress = (t % 7) / 7;
        globe.update({
          phi: angle.current + Math.sin(t * 0.35) * 0.25,
          theta: 0.39 + 0.055 * Math.sin(t * 0.3),
          arcs: market
            ? [
                {
                  from,
                  to,
                  progress: [
                    Math.max(0, (progress - 0.68) / 0.32),
                    Math.min(1, progress / 0.56),
                  ],
                },
              ]
            : [],
        });
        frame = requestAnimationFrame(loop);
      }
      frame = requestAnimationFrame(loop);
    });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      remove();
      host.replaceChildren();
    };
  }, [market]);
  return (
    <div
      ref={hostRef}
      style={{ width: "100%", height: "100%" }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = e.clientX;
      }}
      onPointerMove={(e) => {
        if (drag.current !== null) {
          angle.current += (e.clientX - drag.current) * 0.012;
          drag.current = e.clientX;
        }
      }}
      onLostPointerCapture={() => (drag.current = null)}
    />
  );
}
