"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const ThreeCanvas = dynamic(
  () => import("./ThreeCanvas").then((m) => m.ThreeCanvas),
  { ssr: false, loading: () => null }
);

const HeroScene = dynamic(
  () => import("./scenes/HeroScene").then((m) => m.HeroScene),
  { ssr: false, loading: () => null }
);

type HeroVisual3DProps = {
  imageUrl: string;
  alt: string;
};

/**
 * Engaging hero visual: photo fallback + WebGL reactive plate,
 * magnetic cards, cursor trail, iris intro.
 */
export function HeroVisual3D({ imageUrl, alt }: HeroVisual3DProps) {
  const [enable3d, setEnable3d] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.requestAnimationFrame(() => setEnable3d(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  return (
    <>
      <img
        src={imageUrl}
        alt={alt}
        className={`hero-image${ready ? " hero-image-under-3d" : ""}`}
      />

      {enable3d ? (
        <div className={`hero-3d${ready ? " is-ready" : ""}`} aria-hidden="true">
          <ThreeCanvas
            camera={{ position: [0, 0, 2.85], fov: 40, near: 0.1, far: 40 }}
            className="hero-3d-canvas"
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "high-performance",
              preserveDrawingBuffer: false,
            }}
          >
            <HeroScene
              imageUrl={imageUrl}
              triggerSelector=".hero"
              onReady={() => setReady(true)}
            />
          </ThreeCanvas>
        </div>
      ) : null}

      <div className="hero-index">Mumbai / India</div>
      <div className="hero-caption">Talent / Creator / Campaign</div>
    </>
  );
}
