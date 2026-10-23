"use client";

import { useEffect, useRef } from "react";

const REDUCE = "(prefers-reduced-motion: reduce)";

function Row({
  items,
  direction,
}: {
  items: string[];
  direction: 1 | -1;
}) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    if (window.matchMedia(REDUCE).matches) return;

    let offset = 0;
    let velocity = 0.35;
    let lastY = window.scrollY;
    let frame = 0;
    let visible = true;

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(el);

    const onScroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      velocity += dy * 0.02 * direction;
    };

    const tick = () => {
      if (visible && document.visibilityState === "visible") {
        velocity += (0.35 * direction - velocity) * 0.04;
        offset += velocity;
        const width = el.scrollWidth / 2;
        if (width > 0) {
          if (offset > 0) offset -= width;
          if (offset < -width) offset += width;
        }
        el.style.transform = `translate3d(${offset}px, 0, 0)`;
      }
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, [direction]);

  const line = [...items, ...items];
  return (
    <div className="velocity-row" aria-hidden="true">
      <div className="velocity-track" ref={track}>
        {line.map((item, i) => (
          <span className="category" key={`${item}-${i}`}>
            {item}
            <i />
          </span>
        ))}
      </div>
    </div>
  );
}

export function VelocityMarquee({ items }: { items: string[] }) {
  return (
    <div className="categories velocity-marquee">
      <p className="sr-only">{items.join(", ")}</p>
      <Row items={items} direction={1} />
      <Row items={[...items].reverse()} direction={-1} />
    </div>
  );
}
