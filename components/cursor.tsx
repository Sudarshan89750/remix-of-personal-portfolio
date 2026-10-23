"use client";

import { useEffect, useRef } from "react";

/** Custom cursor — mutates DOM via rAF, no React re-renders on mousemove. */
export function Cursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const raf = useRef<number>(0);

  useEffect(() => {
    const el = cursorRef.current;
    if (!el) return;

    const onMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
    };

    const tick = () => {
      pos.current.x += (mouse.current.x - pos.current.x) * 0.14;
      pos.current.y += (mouse.current.y - pos.current.y) * 0.14;
      el.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0) translate(-50%, -50%)`;
      raf.current = requestAnimationFrame(tick);
    };

    const onEnter = () => el.classList.add("active");
    const onLeave = () => {
      el.classList.remove("active", "work-hover");
    };
    const onWorkEnter = () => el.classList.add("work-hover");
    const onWorkLeave = () => el.classList.remove("work-hover");

    window.addEventListener("mousemove", onMove, { passive: true });
    raf.current = requestAnimationFrame(tick);

    const interactive = document.querySelectorAll(
      "a, button, .editorial-image, .work-item, .entry-card, .role-btn, .network-float, .hero-visual"
    );
    interactive.forEach((node) => {
      node.addEventListener("mouseenter", onEnter);
      node.addEventListener("mouseleave", onLeave);
    });
    document.querySelectorAll(".work-item").forEach((node) => {
      node.addEventListener("mouseenter", onWorkEnter);
      node.addEventListener("mouseleave", onWorkLeave);
    });

    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener("mousemove", onMove);
      interactive.forEach((node) => {
        node.removeEventListener("mouseenter", onEnter);
        node.removeEventListener("mouseleave", onLeave);
      });
      document.querySelectorAll(".work-item").forEach((node) => {
        node.removeEventListener("mouseenter", onWorkEnter);
        node.removeEventListener("mouseleave", onWorkLeave);
      });
    };
  }, []);

  return <div ref={cursorRef} className="cursor" aria-hidden="true" />;
}
