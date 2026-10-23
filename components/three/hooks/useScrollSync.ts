"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface ScrollUniforms {
  uProgress: { value: number; linkedTrigger?: ScrollTrigger };
  uTime: { value: number };
  uPointer: { value: THREE.Vector2 };
}

export function useScrollSync(uniforms: ScrollUniforms) {
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    let animationId: number;
    
    const tick = (time: number) => {
      if (lastTimeRef.current > 0) {
        const delta = (time - lastTimeRef.current) / 1000;
        uniforms.uTime.value += delta;
      }
      lastTimeRef.current = time;
      animationId = requestAnimationFrame(tick);
    };
    
    animationId = requestAnimationFrame(tick);
    
    return () => {
      if (animationId) cancelAnimationFrame(animationId);
    };
  }, [uniforms]);

  const link = (key: keyof ScrollUniforms, trigger: ScrollTrigger) => {
    if (key === "uProgress") {
      uniforms.uProgress.linkedTrigger = trigger;
    }
  };

  useEffect(() => {
    const updateUniforms = () => {
      if (uniforms.uProgress.linkedTrigger) {
        uniforms.uProgress.value = uniforms.uProgress.linkedTrigger.progress;
      }
    };

    rafRef.current = requestAnimationFrame(function loop() {
      updateUniforms();
      rafRef.current = requestAnimationFrame(loop);
    });

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [uniforms]);

  return { link };
}

export function usePointerUniform(uniform: { value: THREE.Vector2 }) {
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      uniform.value.x = (e.clientX / window.innerWidth) * 2 - 1;
      uniform.value.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onTouch = (e: TouchEvent) => {
      if (e.touches[0]) {
        uniform.value.x = (e.touches[0].clientX / window.innerWidth) * 2 - 1;
        uniform.value.y = -(e.touches[0].clientY / window.innerHeight) * 2 + 1;
      }
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onTouch);
    };
  }, [uniform]);
}

export function createScrollTimeline(
  trigger: string | Element,
  options: gsap.plugins.ScrollTriggerInstanceVars = {}
) {
  return gsap.timeline({
    scrollTrigger: {
      trigger,
      start: "top top",
      end: "bottom top",
      scrub: 1,
      ...options,
    },
  });
}