"use client";

import {useEffect, useState} from "react";
import {OS_ORIGIN_EVENT, readOsOrigin} from "@/lib/os";

/** Tracks the locally configured rumahl OS origin across tabs. */
export function useOsOrigin(): string | null {
  const [origin, setOrigin] = useState<string | null>(null);
  useEffect(() => {
    const sync = () => setOrigin(readOsOrigin());
    sync();
    window.addEventListener(OS_ORIGIN_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(OS_ORIGIN_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return origin;
}
