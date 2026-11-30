"use client";

import {useEffect, useId, useRef, useState} from "react";
import {DEFAULT_OS_ORIGIN, OS_ORIGIN_EVENT, clearOsOrigin, normalizeOsOrigin, osHost, osStoreUrl, readOsOrigin, writeOsOrigin} from "@/lib/os";

function LinkIcon() {
  return <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.07 0l1.42-1.42a5 5 0 0 0-7.07-7.07L10.2 5.7" /><path d="M14 11a5 5 0 0 0-7.07 0L5.5 12.42a5 5 0 0 0 7.07 7.07l1.21-1.2" /></svg>;
}

export function OsAddressControl({variant = "bar"}: {variant?: "bar" | "menu"}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [origin, setOrigin] = useState<string | null>(null);
  const [value, setValue] = useState(DEFAULT_OS_ORIGIN);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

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

  const open = () => {
    setValue(readOsOrigin() ?? DEFAULT_OS_ORIGIN);
    setError("");
    setSaved(false);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    requestAnimationFrame(() => { inputRef.current?.focus(); inputRef.current?.select(); });
  };

  const close = () => {
    if (dialogRef.current?.open) dialogRef.current.close();
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = writeOsOrigin(value);
    if (!normalized) {
      setError("Enter a valid address, for example https://rumahl.local.");
      return;
    }
    setOrigin(normalized);
    setValue(normalized);
    setError("");
    setSaved(true);
    close();
  };

  const openStore = () => {
    const normalized = writeOsOrigin(value);
    if (!normalized) {
      setError("Enter a valid address, for example https://rumahl.local.");
      return;
    }
    setOrigin(normalized);
    close();
    window.location.assign(osStoreUrl(normalized));
  };

  const forget = () => {
    clearOsOrigin();
    setOrigin(null);
    setValue(DEFAULT_OS_ORIGIN);
    setSaved(false);
    close();
  };

  return <>
    <button type="button" className={`store-os-control store-os-control--${variant}`} data-configured={origin ? "true" : undefined} onClick={open} aria-label={origin ? `rumahl OS address: ${osHost(origin)}` : "Set rumahl OS address"}>
      <LinkIcon />
      <span className="store-os-control__label">{origin ? osHost(origin) : "Connect device"}</span>
      <span className="store-os-control__dot" data-on={origin ? "true" : undefined} aria-hidden="true" />
    </button>
    <dialog ref={dialogRef} className="rwds-dialog store-os-dialog" aria-labelledby={titleId} onClose={() => { setSaved(false); setError(""); }} onClick={(event) => { if (event.target === dialogRef.current) close(); }}>
      <div className="rwds-dialog__panel">
        <header className="rwds-dialog__head">
          <div>
            <span className="store-eyebrow">rumahl OS</span>
            <h2 id={titleId}>{origin ? "Your device" : "Connect your device"}</h2>
          </div>
          <button type="button" className="rwds-dialog__close" onClick={close} aria-label="Close">×</button>
        </header>
        <p className="store-os-dialog__lead">Open rumahl OS in this browser and copy the address from its address bar. It is stored only in this browser.</p>
        <form className="store-os-form" onSubmit={submit}>
          <label htmlFor={`${titleId}-origin`}>Address</label>
          <div className="store-os-form__row">
            <input ref={inputRef} id={`${titleId}-origin`} name="origin" type="text" inputMode="url" autoComplete="url" spellCheck={false} value={value} onChange={(event) => { setValue(event.target.value); setError(""); }} placeholder={DEFAULT_OS_ORIGIN} aria-invalid={error ? "true" : undefined} />
            <button type="submit" className="rwds-button" data-variant="secondary">{saved ? "Saved" : "Save"}</button>
          </div>
          {error ? <p className="store-os-form__error" role="alert">{error}</p> : <p className="store-os-form__hint">For example https://rumahl.local or https://192.168.1.20.</p>}
        </form>
        <div className="store-os-dialog__actions">
          {origin ? <button type="button" className="store-os-dialog__forget" onClick={forget}>Forget address</button> : <span />}
          <button type="button" className="rwds-button" data-variant="primary" onClick={openStore}>Open rumahl OS</button>
        </div>
      </div>
    </dialog>
  </>;
}
