export function signalSuccess() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("photogigs-success"));
}
