"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useShop } from "./shell";
export function Coffee() {
  const { settings: s } = useShop();
  const [second, set] = useState(false);
  const [visited, markVisited] = useState(false);
  useEffect(() => {
    if (second) markVisited(true);
  }, [second]);
  const el = useRef<HTMLElement>(null);
  const start = useRef<number | null>(null);
  const first = s.hero === "/hero.webp" ? "/coffee-bar.webp" : s.hero;
  useEffect(() => {
    const hero = el.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (
      motion.matches ||
      !matchMedia("(hover:hover) and (pointer:fine)").matches
    )
      return;
    let stop = () => {},
      gone = false;
    import("gsap").then(({ gsap }) => {
      if (gone) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          hero.querySelectorAll(".roastCopy > *"),
          { y: 17 },
          { y: 0, stagger: 0.075, duration: 1, ease: "power3.out" },
        );
        const pictures = hero.querySelectorAll("picture");
        const move = (e: PointerEvent) => {
          if (e.pointerType === "mouse" && !motion.matches)
            gsap.to(pictures, {
              xPercent: 1 - (2 * e.clientX) / innerWidth,
              yPercent: 0.6 - (1.2 * e.clientY) / innerHeight,
              duration: 1.5,
              overwrite: "auto",
            });
        };
        hero.addEventListener("pointermove", move);
        return () => hero.removeEventListener("pointermove", move);
      });
      stop = () => mm.revert();
    });
    return () => {
      gone = true;
      stop();
    };
  }, []);
  return (
    <section
      className="roast"
      ref={el}
      aria-label="Food packaging collections"
      onTouchStart={(e) => {
        start.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (
          start.current !== null &&
          Math.abs(e.changedTouches[0].clientX - start.current) > 65
        )
          set(!second);
        start.current = null;
      }}
    >
      <div className="roastPhotos" aria-hidden="true">
        <picture className={!second ? "on" : ""}>
          {first === "/coffee-bar.webp" && (
            <source media="(max-width:700px)" srcSet="/coffee-mobile.webp" />
          )}
          <img
            fetchPriority="high"
            src={first}
            alt=""
            width="1880"
            height="836"
          />
        </picture>
        <picture className={second ? "on" : ""}>
          {(second || visited) && <img src="/cafe.webp" alt="" />}
        </picture>
      </div>
      <div className="roastCopy" aria-live="polite">
        <h1 className="roastTag">
          {s.banner || "Bagasse tableware & paper cup exporter"}
        </h1>
        <div className="roastHeadline">
          {second ? (
            <>
              Packed for
              <br />
              the journey.
            </>
          ) : s.headline === "Sustainable Products. Global Possibilities." ? (
            <>
              From first sip
              <br />
              to last bite.
            </>
          ) : (
            s.headline
          )}
        </div>
        <p>
          {second
            ? "Explore moulded plates, bowls and takeaway boxes for your menu."
            : s.subheading.startsWith("Connecting international markets")
              ? "Potter Overseas exports sugarcane plates, bowls, clamshell boxes and paper cups from Ahmedabad, Gujarat, India."
              : s.subheading}
        </p>
        <Link
          className="shopBtn"
          href={second ? "/category/clamshells" : "/products"}
        >
          {second ? "Explore takeaway boxes" : "Explore our products"}
          <span>
            <ArrowRight />
          </span>
        </Link>
      </div>
      <div className="roastNav">
        <button aria-label="Previous slide" onClick={() => set(!second)}>
          <ChevronLeft />
        </button>
        {[false, true].map((v, i) => (
          <button
            className="dot"
            key={i}
            aria-pressed={v === second}
            aria-label={v ? "Takeaway boxes" : "Paper cups and tableware"}
            onClick={() => set(v)}
          />
        ))}
        <button aria-label="Next slide" onClick={() => set(!second)}>
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
