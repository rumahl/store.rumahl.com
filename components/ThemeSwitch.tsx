"use client";

import {useEffect, useState} from "react";

type ThemeMode = "light" | "dark" | "system";

const STORAGE_KEY = "rumahl.store.theme";

const MODES: {mode: ThemeMode; label: string; icon: React.ReactNode}[] = [
  {mode: "light", label: "Light theme", icon: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2 12h2M20 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" /></svg>},
  {mode: "dark", label: "Dark theme", icon: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 15.2A8.5 8.5 0 0 1 8.8 4 8.5 8.5 0 1 0 20 15.2Z" /></svg>},
  {mode: "system", label: "System theme", icon: <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>},
];

function apply(mode: ThemeMode) {
  if (mode === "system") delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = mode;
}

export function ThemeSwitch() {
  const [mode, setMode] = useState<ThemeMode>("system");

  useEffect(() => {
    const applied = document.documentElement.dataset.theme;
    setMode(applied === "light" || applied === "dark" ? applied : "system");
  }, []);

  const choose = (next: ThemeMode) => {
    setMode(next);
    apply(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* private mode */ }
  };

  return <div className="store-theme-switch" role="group" aria-label="Color theme">
    {MODES.map((item) => <button
      key={item.mode}
      type="button"
      data-active={mode === item.mode}
      aria-pressed={mode === item.mode}
      aria-label={item.label}
      title={item.label}
      onClick={() => choose(item.mode)}
    >{item.icon}</button>)}
  </div>;
}
