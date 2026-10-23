"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function wrapWordsPreserving(root: Element) {
  Array.from(root.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? "";
      if (!text.trim()) return;
      const frag = document.createDocumentFragment();
      const parts = text.split(" ").filter(Boolean);
      parts.forEach((word, i) => {
        const s = document.createElement("span");
        s.className = "inline-block will-change-[opacity]";
        s.textContent = word;
        frag.appendChild(s);
        if (i < parts.length - 1) frag.appendChild(document.createTextNode(" "));
      });
      root.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const elem = node as Element;
      if (elem.tagName.toLowerCase() === "br") return;
      wrapWordsPreserving(elem);
    }
  });
}

export function RevealEngine() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document
        .querySelectorAll("[data-reveal],[data-reveal-item],[data-word-reveal],[data-image-parallax]")
        .forEach((el) => {
          (el as HTMLElement).style.opacity = "1";
          (el as HTMLElement).style.transform = "none";
        });
      return;
    }

    const ctx = gsap.context(() => {
      /* ScrollTriggers created below are tracked by this context */
    });

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 }
    );

    const staggerObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.querySelectorAll("[data-reveal-item]").forEach((item, i) => {
              setTimeout(() => item.classList.add("visible"), i * 80);
            });
            staggerObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -15% 0px", threshold: 0.05 }
    );

    const wordRevealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          if (el.querySelector("em, i, br")) {
            el.classList.add("visible");
            wordRevealObserver.unobserve(el);
            return;
          }
          wrapWordsPreserving(el);
          const spans = el.querySelectorAll("span");
          ctx.add(() => {
            gsap.fromTo(
              spans,
              { opacity: 0.12 },
              {
                opacity: 1,
                ease: "none",
                stagger: 0.08,
                scrollTrigger: {
                  trigger: el,
                  start: "top 78%",
                  end: "top 40%",
                  scrub: true,
                },
              }
            );
          });
          wordRevealObserver.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -20% 0px", threshold: 0.05 }
    );

    const parallaxObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          ctx.add(() => {
            gsap.fromTo(
              el,
              { scale: 0.92, opacity: 0 },
              {
                scale: 1,
                opacity: 1,
                ease: "none",
                scrollTrigger: {
                  trigger: el,
                  start: "top 90%",
                  end: "bottom 40%",
                  scrub: true,
                },
              }
            );
          });
          parallaxObserver.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 }
    );

    document
      .querySelectorAll("[data-reveal]:not([data-word-reveal]):not([data-image-parallax])")
      .forEach((el) => revealObserver.observe(el));
    document.querySelectorAll("[data-stagger]").forEach((el) => staggerObserver.observe(el));
    document.querySelectorAll("[data-word-reveal]").forEach((el) => wordRevealObserver.observe(el));
    document.querySelectorAll("[data-image-parallax]").forEach((el) => parallaxObserver.observe(el));

    return () => {
      revealObserver.disconnect();
      staggerObserver.disconnect();
      wordRevealObserver.disconnect();
      parallaxObserver.disconnect();
      ctx.revert();
    };
  }, []);

  return null;
}
