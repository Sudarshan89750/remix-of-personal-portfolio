"use client";

import { useEffect, useRef } from "react";

const FINE = "(hover: hover) and (pointer: fine)";
const REDUCE = "(prefers-reduced-motion: reduce)";

/** Physics cursor. Rotation follows travel. A brass ring marks a successful save. */
export function Cursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: -100, y: -100 });
  const pos = useRef({ x: -100, y: -100 });
  const rot = useRef(0);
  const rotTarget = useRef(0);
  const raf = useRef(0);
  const loupe = useRef<{
    src: string;
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);

  useEffect(() => {
    const el = cursorRef.current;
    if (!el) return;
    const fine = window.matchMedia(FINE);
    const reduce = window.matchMedia(REDUCE);
    if (!fine.matches || reduce.matches) return;

    document.documentElement.classList.add("has-smooth-cursor");

    const onMove = (e: MouseEvent) => {
      const dx = e.clientX - target.current.x;
      target.current.x = e.clientX;
      target.current.y = e.clientY;
      const node = e.target instanceof Element ? e.target : null;
      const img = node?.closest(".hero-visual")?.querySelector("img");
      if (img) {
        const rect = img.getBoundingClientRect();
        const over =
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom;
        if (over && rect.width > 0 && rect.height > 0) {
          loupe.current = {
            src: img.currentSrc || img.src,
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
          };
          rotTarget.current = 0;
          return;
        }
      }
      loupe.current = null;
      rotTarget.current = Math.max(-28, Math.min(28, dx * 0.8));
    };

    const tick = () => {
      pos.current.x += (target.current.x - pos.current.x) * 0.18;
      pos.current.y += (target.current.y - pos.current.y) * 0.18;
      const glass = loupe.current;
      if (glass) {
        el.classList.add("is-loupe");
        const zoom = 1.65;
        const bw = glass.width * zoom;
        const bh = glass.height * zoom;
        const x = (pos.current.x - glass.left) / glass.width;
        const y = (pos.current.y - glass.top) / glass.height;
        el.style.setProperty("--loupe-image", `url("${glass.src}")`);
        el.style.setProperty("--loupe-w", `${bw}px`);
        el.style.setProperty("--loupe-h", `${bh}px`);
        el.style.setProperty("--loupe-x", `${-(x * bw - 60)}px`);
        el.style.setProperty("--loupe-y", `${-(y * bh - 60)}px`);
        rot.current += (0 - rot.current) * 0.25;
      } else {
        el.classList.remove("is-loupe");
        rot.current += (rotTarget.current - rot.current) * 0.16;
        rotTarget.current *= 0.86;
      }
      el.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0) translate(-50%, -50%) rotate(${rot.current}deg)`;
      raf.current = requestAnimationFrame(tick);
    };

    const onSuccess = () => {
      el.classList.add("is-success");
      window.setTimeout(() => el.classList.remove("is-success"), 700);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("photogigs-success", onSuccess);
    raf.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("photogigs-success", onSuccess);
      document.documentElement.classList.remove("has-smooth-cursor");
    };
  }, []);

  return (
    <div ref={cursorRef} className="cursor" aria-hidden="true">
      <span className="cursor-mark" />
    </div>
  );
}
