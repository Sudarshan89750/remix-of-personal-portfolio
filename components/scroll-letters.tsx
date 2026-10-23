"use client";

import { useEffect, useRef } from "react";

const REDUCE = "(prefers-reduced-motion: reduce)";

export function ScrollLetters({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia(REDUCE).matches) return;

    let frame = 0;
    const paint = () => {
      const mid = window.innerHeight * 0.5;
      root.querySelectorAll<HTMLElement>("span").forEach((letter) => {
        const box = letter.getBoundingClientRect();
        const delta = (box.top + box.height / 2 - mid) / window.innerHeight;
        const turn = Math.max(-16, Math.min(16, delta * -36));
        letter.style.transform = `rotateX(${turn}deg)`;
      });
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <p className="scroll-letters" ref={ref} aria-label={text}>
      {text.split("").map((char, i) => (
        <span key={`${char}-${i}`}>{char === " " ? "\u00a0" : char}</span>
      ))}
    </p>
  );
}
