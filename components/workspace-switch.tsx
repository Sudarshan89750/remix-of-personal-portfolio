"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { HourMode } from "@/lib/mode";

type Option = {
  value: HourMode;
  label: string;
  hint: string;
  ico: string;
};

const OPTIONS: Option[] = [
  {
    value: "talent",
    label: "Talent workspace",
    hint: "Find work and send proposals",
    ico: "◈",
  },
  {
    value: "business",
    label: "Business workspace",
    hint: "Post briefs and hire creators",
    ico: "▣",
  },
  {
    value: "admin",
    label: "Admin workspace",
    hint: "Members, moderation, health",
    ico: "⚙",
  },
];

export function WorkspaceSwitch({
  value,
  showAdmin,
  onChange,
}: {
  value: HourMode;
  showAdmin: boolean;
  onChange: (next: HourMode) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const options = OPTIONS.filter((o) => o.value !== "admin" || showAdmin);
  const current = options.find((o) => o.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent | TouchEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("touchstart", onDoc, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("touchstart", onDoc);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="ws-switch" ref={rootRef}>
      <button
        ref={btnRef}
        type="button"
        className="ws-switch-btn"
        aria-label="Switch workspace"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
      >
        <span
          className={`ws-dot${value === "business" ? " client" : value === "admin" ? " admin" : ""}`}
          aria-hidden="true"
        />
        <span className="ws-label-full">{current.label}</span>
        <span className="ws-label-short">
          {value === "business" ? "Business" : value === "admin" ? "Admin" : "Talent"}
        </span>
        <span className="ws-chevron" aria-hidden="true">
          ▾
        </span>
      </button>

      {open ? (
        <div className="ws-menu" id={menuId} role="listbox" aria-label="Workspaces">
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={active}
                className={`ws-option${active ? " is-active" : ""}`}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
              >
                <span className="ws-option-ico" aria-hidden="true">
                  {opt.ico}
                </span>
                <span>
                  <strong>{opt.label}</strong>
                  <small>{opt.hint}</small>
                </span>
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
