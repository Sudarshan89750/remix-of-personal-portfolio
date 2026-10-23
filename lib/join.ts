"use client";

export const JOIN_EVENT = "photogigs:open-join";

export function openJoinModal(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(JOIN_EVENT));
}
