"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

type ViewTransitionHandle = { finished: Promise<void> };

function canLeaveHome(path: string) {
  return path === "/signup" || path === "/work" || path.startsWith("/work/");
}

/** Crop frame holds while the home page leaves for a job or for sign-up. */
export function SheetTransition() {
  const router = useRouter();

  useEffect(() => {
    const start = (
      document as Document & {
        startViewTransition?: (update: () => void | Promise<void>) => ViewTransitionHandle;
      }
    ).startViewTransition?.bind(document);
    if (!start) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a");
      if (!link || link.getAttribute("target") === "_blank") return;
      const raw = link.getAttribute("href");
      if (!raw || raw.startsWith("#")) return;
      let url: URL;
      try {
        url = new URL(raw, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (window.location.pathname !== "/") return;
      if (!canLeaveHome(url.pathname)) return;

      event.preventDefault();
      event.stopPropagation();
      const next = `${url.pathname}${url.search}`;
      const path = url.pathname;
      document.documentElement.classList.add("is-sheet");
      const tx = start(() => {
        router.push(next);
        return new Promise<void>((resolve) => {
          const started = performance.now();
          const check = () => {
            if (window.location.pathname === path || performance.now() - started > 1500) {
              resolve();
              return;
            }
            window.requestAnimationFrame(check);
          };
          window.requestAnimationFrame(check);
        });
      });
      tx.finished.finally(() => {
        document.documentElement.classList.remove("is-sheet");
      });
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <div className="sheet-frame" aria-hidden="true">
      <span className="sheet-tick sheet-tl" />
      <span className="sheet-tick sheet-tr" />
      <span className="sheet-tick sheet-bl" />
      <span className="sheet-tick sheet-br" />
    </div>
  );
}
