"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useMemo } from "react";
import * as THREE from "three";

interface ThreeCanvasProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  className?: string;
  camera?: { position?: [number, number, number]; fov?: number; near?: number; far?: number };
  gl?: Partial<THREE.WebGLRendererParameters>;
}

export function ThreeCanvas({
  children,
  fallback = <CanvasFallback />,
  className,
  camera = { position: [0, 0, 5], fov: 45, near: 0.1, far: 100 },
  gl = { antialias: true, alpha: true, powerPreference: "high-performance" },
}: ThreeCanvasProps) {
  const dpr = useMemo(() => [1, 2] as [number, number], []);

  return (
    <div className={clsx("relative w-full h-full", className)}>
      <Canvas
        camera={camera}
        gl={gl}
        shadows={false}
        dpr={dpr}
        style={{ width: "100%", height: "100%", display: "block" }}
        onCreated={({ gl: renderer }) => {
          renderer.setClearColor(0x000000, 0);
        }}
      >
        <Suspense fallback={fallback}>{children}</Suspense>
      </Canvas>
    </div>
  );
}

function CanvasFallback() {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center bg-ink-950"
      aria-hidden="true"
    >
      <div className="w-8 h-8 border-2 border-brass-500/30 border-t-brass-500 rounded-full animate-spin" />
    </div>
  );
}

function clsx(...args: (string | undefined | false | Record<string, boolean>)[]) {
  return args
    .flatMap((arg) =>
      typeof arg === "string"
        ? arg.split(" ")
        : arg && typeof arg === "object"
        ? Object.entries(arg).filter(([, v]) => v).map(([k]) => k)
        : []
    )
    .filter(Boolean)
    .join(" ");
}