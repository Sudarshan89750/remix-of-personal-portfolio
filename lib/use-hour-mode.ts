"use client";

import { useEffect, useState } from "react";
import { getMode, HOUR_MODE_CHANGE_EVENT, type HourMode } from "./mode";

export function useHourMode(): HourMode {
  const [mode, setModeState] = useState<HourMode>("talent");

  useEffect(() => {
    const sync = () => setModeState(getMode());
    sync();

    const onStorage = (e: StorageEvent) => {
      if (e.key === "pg_mode" || e.key === null) sync();
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener(HOUR_MODE_CHANGE_EVENT, sync);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(HOUR_MODE_CHANGE_EVENT, sync);
    };
  }, []);

  return mode;
}
