"use client";

export type HourMode = "talent" | "business";

const MODE_KEY = "pg_mode";

export const HOUR_MODE_CHANGE_EVENT = "hour:mode-change";

export function getMode(): HourMode {
  if (typeof window === "undefined") return "talent";
  const v = localStorage.getItem(MODE_KEY);
  return v === "business" ? "business" : "talent";
}

export function setMode(mode: HourMode): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(MODE_KEY, mode);
  window.dispatchEvent(new CustomEvent(HOUR_MODE_CHANGE_EVENT));
}

export function modeLabel(mode: HourMode): string {
  return mode === "business" ? "Business" : "Talent";
}
