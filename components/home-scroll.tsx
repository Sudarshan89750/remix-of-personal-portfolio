"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const MOBILE_MQ = "(max-width: 850px)";
const REDUCE_MQ = "(prefers-reduced-motion: reduce)";

/** Split text nodes into word spans; preserve <em>, <i>, <br>. */
function wrapWordsPreserving(root: Element) {
  Array.from(root.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent ?? "";
      if (!text.trim()) return;
      const frag = document.createDocumentFragment();
      const parts = text.split(/(\s+)/);
      parts.forEach((part) => {
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
          return;
        }
        if (!part) return;
        const s = document.createElement("span");
        s.className = "home-word";
        s.textContent = part;
        frag.appendChild(s);
      });
      root.replaceChild(frag, node);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const elem = node as Element;
      if (elem.tagName.toLowerCase() === "br") return;
      if (elem.classList.contains("home-word")) return;
      wrapWordsPreserving(elem);
    }
  });
}

function collectWords(el: Element): HTMLElement[] {
  wrapWordsPreserving(el);
  return Array.from(el.querySelectorAll<HTMLElement>(".home-word"));
}

type HomeScrollProps = {
  children: ReactNode;
};

export function HomeScroll({ children }: HomeScrollProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;

      const reduce = window.matchMedia(REDUCE_MQ).matches;
      const mobile = window.matchMedia(MOBILE_MQ).matches;
      const plates = root.querySelectorAll<HTMLElement>(
        ".hero-visual, .network-tile, .editorial-image"
      );
      let plateObserver: IntersectionObserver | null = null;
      if (reduce) {
        plates.forEach((plate) => plate.classList.add("is-registered"));
      } else {
        plateObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              entry.target.classList.add("is-registered");
              plateObserver?.unobserve(entry.target);
            });
          },
          { threshold: 0.25 }
        );
        plates.forEach((plate) => plateObserver?.observe(plate));
      }

      if (reduce) {
        root
          .querySelectorAll<HTMLElement>(
            "[data-word-scrub], [data-scale-scrub], [data-rise], .home-word"
          )
          .forEach((el) => {
            el.style.opacity = "1";
            el.style.transform = "none";
          });
        return;
      }

      const ctx = gsap.context(() => {
        // ── Word opacity scrub (preserves em/br) ─────────────────
        root.querySelectorAll<HTMLElement>("[data-word-scrub]").forEach((el) => {
          const words = collectWords(el);
          if (!words.length) return;
          gsap.set(words, { opacity: 0.12 });
          gsap.to(words, {
            opacity: 1,
            ease: "none",
            stagger: 0.05,
            scrollTrigger: {
              trigger: el,
              start: "top 78%",
              end: "top 28%",
              scrub: 0.6,
            },
          });
        });

        // ── Network image scale scrub ────────────────────────────
        root.querySelectorAll<HTMLElement>("[data-scale-scrub]").forEach((img) => {
          gsap.fromTo(
            img,
            { scale: 0.88, opacity: 0.85 },
            {
              scale: 1,
              opacity: 1,
              ease: "none",
              scrollTrigger: {
                trigger: img.closest(".network-tile") ?? img,
                start: "top 90%",
                end: "bottom 15%",
                scrub: 0.6,
                onLeave: () => {
                  gsap.to(img, { opacity: 0.35, duration: 0.4, overwrite: "auto" });
                },
                onEnterBack: () => {
                  gsap.to(img, { opacity: 1, duration: 0.4, overwrite: "auto" });
                },
              },
            }
          );
        });

        // ── Business entry cards: one-shot rise + fade ───────────
        root.querySelectorAll<HTMLElement>("[data-rise]").forEach((el) => {
          gsap.fromTo(
            el,
            { y: 48, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger: {
                trigger: el,
                start: "top 85%",
                toggleActions: "play none none none",
              },
            }
          );
        });

        // Desktop-only pin + horizontal scrub
        if (!mobile) {
          // ── Talent editorial: pin section, scrub image + stagger ─
          const talent = root.querySelector<HTMLElement>("#talent");
          const talentImg = talent?.querySelector<HTMLElement>(".editorial-image img");
          const talentCopy = talent?.querySelector<HTMLElement>(".editorial-copy");

          if (talent && talentImg && talentCopy) {
            gsap.set(talentImg, { scale: 0.92 });
            const talentTl = gsap.timeline({
              scrollTrigger: {
                trigger: talent,
                start: "top top",
                end: "+=180%",
                pin: true,
                scrub: 0.6,
                anticipatePin: 1,
              },
            });
            talentTl
              .to(talentImg, { scale: 1, ease: "none", duration: 1 }, 0)
              .fromTo(
                talentCopy.children,
                { y: 36, opacity: 0.2 },
                { y: 0, opacity: 1, stagger: 0.1, ease: "none", duration: 1 },
                0
              );
          }

          // ── Work types: pin + horizontal scrub ─────────────────
          const work = root.querySelector<HTMLElement>("#work");
          const track = work?.querySelector<HTMLElement>(".home-hscroll-track");
          const wrap = work?.querySelector<HTMLElement>(".home-hscroll-wrap");

          if (work && track && wrap) {
            const getScroll = () =>
              Math.max(0, track.scrollWidth - wrap.clientWidth);

            gsap.to(track, {
              x: () => -getScroll(),
              ease: "none",
              scrollTrigger: {
                trigger: work,
                start: "top top",
                end: () => `+=${Math.max(getScroll() * 1.15, window.innerHeight * 1.5)}`,
                pin: true,
                scrub: 0.6,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              },
            });
          }
        }
      }, root);

      const refresh = () => ScrollTrigger.refresh();
      if (document.fonts?.ready) {
        document.fonts.ready.then(refresh).catch(() => refresh());
      }
      window.addEventListener("load", refresh, { once: true });
      requestAnimationFrame(refresh);

      return () => {
        plateObserver?.disconnect();
        window.removeEventListener("load", refresh);
        ctx.revert();
      };
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef} className="home-scroll bb-home overflow-x-hidden w-full max-w-full">
      {children}
    </div>
  );
}
