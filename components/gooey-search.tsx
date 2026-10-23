"use client";

import { FormEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const SUGGESTIONS = ["Weddings", "Portraits", "Editorial", "Events", "Commercial", "Mumbai"];

export function GooeySearch() {
  const router = useRouter();
  const panelId = useId();
  const rootRef = useRef<HTMLFormElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const hits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SUGGESTIONS.slice(0, 4);
    return SUGGESTIONS.filter((item) => item.toLowerCase().includes(q)).slice(0, 4);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function go(value: string) {
    const next = value.trim();
    if (!next) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(next)}`);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    go(query);
  }

  return (
    <form
      ref={rootRef}
      className={`gooey-search${open ? " is-open" : ""}`}
      onSubmit={onSubmit}
      role="search"
    >
      <button
        type="button"
        className="gooey-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
      >
        Search
      </button>
      {open ? (
        <div className="gooey-panel" id={panelId}>
          <input
            className="gooey-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="City or shoot"
            aria-label="Search jobs or talent"
            autoFocus
          />
          <div className="gooey-hits">
            {hits.length === 0 ? (
              <p className="gooey-empty">Nothing matches that.</p>
            ) : (
              hits.map((hit) => (
                <button key={hit} type="button" className="gooey-hit" onClick={() => go(hit)}>
                  {hit}
                </button>
              ))
            )}
          </div>
        </div>
      ) : null}
    </form>
  );
}
