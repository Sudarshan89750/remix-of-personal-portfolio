"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { JOIN_EVENT } from "@/lib/join";
import { setMode, type HourMode } from "@/lib/mode";
import { useAuth } from "@/lib/auth-context";

export function JoinModal() {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();
  const router = useRouter();
  const closeRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    const open = () => {
      if (user) {
        router.push("/dashboard");
        return;
      }
      previouslyFocused.current = document.activeElement as HTMLElement | null;
      setIsOpen(true);
      document.body.classList.add("modal-open");
    };

    window.addEventListener(JOIN_EVENT, open);

    const ids = ["openJoin", "heroJoin", "finalJoin"];
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    els.forEach((el) => el.addEventListener("click", open));

    return () => {
      window.removeEventListener(JOIN_EVENT, open);
      els.forEach((el) => el.removeEventListener("click", open));
    };
  }, [user, router]);

  const handleClose = () => {
    setIsOpen(false);
    document.body.classList.remove("modal-open");
    previouslyFocused.current?.focus?.();
  };

  const handleRoleSelect = (role: HourMode) => {
    setMode(role);
    handleClose();
    const next = role === "business" ? "/work/new" : "/work";
    router.push(`/signup?type=${role}&next=${encodeURIComponent(next)}`);
  };

  useEffect(() => {
    if (!isOpen) return;
    const t = window.setTimeout(() => closeRef.current?.focus(), 0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        handleClose();
        return;
      }
      if (e.key !== "Tab") return;
      const root = document.getElementById("joinModal");
      if (!root) return;
      const focusable = root.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="modal open"
      id="joinModal"
      onClick={(e) => e.target === e.currentTarget && handleClose()}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className="modal-box">
        <button ref={closeRef} type="button" className="modal-close" onClick={handleClose} aria-label="Close">
          ×
        </button>

        <div className="modal-label">Join the network</div>

        <h2 id={titleId} className="modal-title">
          What brings you
          <br />
          <em>here?</em>
        </h2>

        <div className="role-grid">
          <button type="button" className="role" onClick={() => handleRoleSelect("talent")}>
            <div className="role-small">For people</div>
            <div className="role-name">I&apos;m talent</div>
            <div className="role-arrow">↗</div>
          </button>

          <button type="button" className="role" onClick={() => handleRoleSelect("business")}>
            <div className="role-small">For businesses</div>
            <div className="role-name">I&apos;m a business</div>
            <div className="role-arrow">↗</div>
          </button>
        </div>
      </div>
    </div>
  );
}
