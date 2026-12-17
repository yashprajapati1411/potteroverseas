"use client";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { Pause, Play } from "lucide-react";
const Forming = dynamic(() => import("./forming"), { ssr: false });
class Guard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export function FibrePlate() {
  const area = useRef<HTMLDivElement>(null);
  const [active, show] = useState(false),
    [ready, loaded] = useState(false),
    [paused, pause] = useState(false);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const device = navigator as Navigator & {
      connection?: { saveData?: boolean };
      deviceMemory?: number;
    };
    if (
      device.connection?.saveData ||
      (device.deviceMemory ?? 8) <= 2 ||
      !window.WebGL2RenderingContext
    )
      return;
    let inView = false;
    const sync = () => {
      show(inView && !media.matches);
      if (!inView || media.matches) loaded(false);
    };
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    io.observe(area.current!);
    media.addEventListener("change", sync);
    return () => {
      io.disconnect();
      media.removeEventListener("change", sync);
    };
  }, []);
  return (
    <div className={"fibreArt" + (ready ? " ready" : "")} ref={area}>
      <img
        loading="lazy"
        src="/fibre.webp"
        alt="Loose sugarcane fibre being formed into a round bagasse plate"
      />
      {active && (
        <Guard>
          <div className="plateCanvas" aria-hidden="true">
            <Forming paused={paused} loaded={loaded} />
          </div>
        </Guard>
      )}
      {ready && (
        <button
          aria-label={
            paused ? "Resume plate animation" : "Pause plate animation"
          }
          onClick={() => pause(!paused)}
        >
          {paused ? <Play /> : <Pause />}
        </button>
      )}
    </div>
  );
}
