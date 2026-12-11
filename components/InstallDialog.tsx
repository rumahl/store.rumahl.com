"use client";

import {ArrowIcon} from "@/components/ArrowIcon";
import {useEffect, useId, useRef, useState} from "react";
import {useOsOrigin} from "@/components/useOsOrigin";
import {DEFAULT_OS_ORIGIN, osHost, osInstallUrl, readOsOrigin, writeOsOrigin} from "@/lib/os";

const REDIRECT_DELAY = 1800;

function DeviceIcon() {
  return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>;
}

export function InstallDialog({
  appId,
  themeId,
  appTitle,
  version,
  system,
  signed = true,
  label,
  variant = "primary",
  size = "md",
}: {
  appId?: string;
  themeId?: string;
  appTitle?: string;
  version?: string;
  system?: "app" | "service" | undefined;
  signed?: boolean;
  label?: string;
  variant?: "primary" | "secondary" | "ghost" | "inverse";
  size?: "md" | "sm";
}) {
  const configuredOrigin = useOsOrigin();
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);
  const [mode, setMode] = useState<"warning" | "address" | "redirect">("address");
  const [value, setValue] = useState(DEFAULT_OS_ORIGIN);
  const [error, setError] = useState("");
  const [target, setTarget] = useState("");
  const [navigating, setNavigating] = useState(false);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  const beginRedirect = (url: string) => {
    clearTimer();
    setTarget(url);
    setMode("redirect");
    setError("");
    setNavigating(false);
    timerRef.current = window.setTimeout(() => {
      setNavigating(true);
      window.location.assign(url);
    }, REDIRECT_DELAY);
  };

  const show = () => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  };

  const focusInput = () => {
    requestAnimationFrame(() => { inputRef.current?.focus(); inputRef.current?.select(); });
  };

  const startInstall = () => {
    const stored = readOsOrigin();
    setError("");
    setNavigating(false);
    setTarget("");
    setValue(stored ?? DEFAULT_OS_ORIGIN);
    if (stored) {
      beginRedirect(osInstallUrl(stored, {appId, themeId, version}));
      show();
      return;
    }
    setMode("address");
    show();
    focusInput();
  };

  const open = () => {
    if (system && !signed) {
      setMode("warning");
      setError("");
      setTarget("");
      show();
      return;
    }
    startInstall();
  };

  const continueAnyway = () => {
    startInstall();
  };

  const close = () => {
    clearTimer();
    if (dialogRef.current?.open) dialogRef.current.close();
  };

  const changeAddress = () => {
    clearTimer();
    setTarget("");
    setNavigating(false);
    setMode("address");
    setValue(readOsOrigin() ?? DEFAULT_OS_ORIGIN);
    focusInput();
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = writeOsOrigin(value);
    if (!normalized) {
      setError("Enter a valid address, for example https://rumahl.local.");
      return;
    }
    setValue(normalized);
    beginRedirect(osInstallUrl(normalized, {appId, themeId, version}));
  };

  return <>
    <button type="button" className="rwds-button" data-variant={variant} data-size={size} onClick={open}>
      {label ?? (configuredOrigin ? "Install" : "Get it on rumahl OS")}<ArrowIcon />
    </button>
    <dialog
      ref={dialogRef}
      className="rwds-dialog store-install-dialog"
      aria-labelledby={titleId}
      onClose={() => { clearTimer(); setNavigating(false); setError(""); setTarget(""); setMode("address"); }}
      onClick={(event) => { if (event.target === dialogRef.current) close(); }}
    >
      <div className="rwds-dialog__panel">
        <header className="rwds-dialog__head">
          <span className="store-install-dialog__symbol" aria-hidden="true"><DeviceIcon /></span>
          <div>
            <span className="store-eyebrow">rumahl OS</span>
            <h2 id={titleId}>{mode === "warning" ? "Unverified system app" : mode === "redirect" ? "Opening rumahl OS" : "Get it on rumahl OS"}</h2>
          </div>
          <button type="button" className="rwds-dialog__close" onClick={close} aria-label="Close">×</button>
        </header>

        {mode === "warning"
          ? <>
            <p className="store-install-dialog__lead" role="alert">
              {appTitle ? <><strong>{appTitle}</strong> could not be verified as an official rumahl system app.</> : "This system app could not be verified as official rumahl software."}
            </p>
            <p className="store-install-dialog__lead">
              System apps have full access to this device and are a security risk if they do not come from rumahl. Only continue if you trust the source that provided the package.
            </p>
            <div className="store-install-dialog__actions">
              <button type="button" className="rwds-button" data-variant="secondary" onClick={close}>Cancel</button>
              <button type="button" className="rwds-button" data-variant="primary" onClick={continueAnyway}>Continue anyway</button>
            </div>
          </>
          : mode === "redirect"
          ? <>
            <p className="store-install-dialog__lead" role="status" aria-live="polite">
              {navigating ? "Opening now…" : `Redirecting to ${osHost(target)} automatically.`}
            </p>
            <div className="store-redirect">
              <div className="store-redirect__address"><DeviceIcon /><code>{target}</code></div>
              <span className="store-redirect__track" aria-hidden="true"><span /></span>
            </div>
            {appTitle ? <p className="store-install-dialog__target">{appTitle}</p> : null}
            <div className="store-install-dialog__actions">
              <button type="button" className="rwds-button" data-variant="secondary" onClick={changeAddress}>Change address</button>
              <button type="button" className="rwds-button" data-variant="primary" onClick={() => { setNavigating(true); window.location.assign(target); }}>{navigating ? "Opening…" : "Open now"}</button>
            </div>
          </>
          : <>
            <p className="store-install-dialog__lead">
              {themeId ? "The OS theme manager opens on your device." : appTitle ? `${appTitle}${version ? ` v${version}` : ""} installs from the signed catalog.` : "The OS Store opens on your device."}
            </p>
            <form className="store-os-form" onSubmit={submit}>
              <label htmlFor={`${titleId}-origin`}>rumahl OS address</label>
              <div className="store-os-form__row">
                <input
                  ref={inputRef}
                  id={`${titleId}-origin`}
                  name="origin"
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  spellCheck={false}
                  value={value}
                  onChange={(event) => { setValue(event.target.value); setError(""); }}
                  placeholder={DEFAULT_OS_ORIGIN}
                  aria-invalid={error ? "true" : undefined}
                />
                <button type="submit" className="rwds-button" data-variant="primary">Continue</button>
              </div>
              {error ? <p className="store-os-form__error" role="alert">{error}</p> : <p className="store-os-form__hint">Copy the address from your rumahl OS browser tab, for example <code>https://rumahl.local</code>.</p>}
            </form>
            <p className="store-install-dialog__privacy">The device address is saved in this browser.</p>
          </>}
      </div>
    </dialog>
  </>;
}
