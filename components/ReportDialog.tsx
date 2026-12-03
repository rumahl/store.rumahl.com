"use client";

import {useId, useRef} from "react";
import {AppIcon} from "@/components/AppIcon";
import {ReportForm} from "@/components/ReportForm";
import type {StoreApp} from "@/lib/types";

/** Opens the email-first report form in a modal so the visitor never leaves
 * the app page. The `/report` page stays as a direct-link fallback. */
export function ReportDialog({
  app,
  variant = "button",
}: {
  app?: StoreApp;
  variant?: "button" | "footer";
}) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pageUrl = app
    ? `https://store.rumahl.com/apps/${encodeURIComponent(app.id)}`
    : "https://store.rumahl.com/apps";

  const close = () => {
    if (dialogRef.current?.open) dialogRef.current.close();
  };

  const open = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    requestAnimationFrame(() => dialog.querySelector<HTMLElement>("select, textarea")?.focus());
  };

  return <>
    <button
      type="button"
      className={variant === "footer" ? "store-footer__report" : "store-report-button"}
      onClick={open}
      aria-haspopup="dialog"
    >
      {variant === "footer"
        ? "Report an app"
        : <>
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 21V4.5c3-1.6 6-1.6 9 0s6 1.6 5 0V15c1 1.6-2 1.6-5 0s-6-1.6-9 0" />
          </svg>
          Report app
        </>}
    </button>
    <dialog
      ref={dialogRef}
      className="rwds-dialog store-report-dialog"
      aria-labelledby={titleId}
      aria-describedby={`${titleId}-lead`}
      onClick={(event) => { if (event.target === dialogRef.current) close(); }}
    >
      <div className="rwds-dialog__panel">
        <header className="rwds-dialog__head">
          <div className="store-report-dialog__heading">
            {app
              ? <div className="store-report-dialog__app">
                <AppIcon app={app.showcase ? {...app, showcase: false} : app} size="sm" />
                <span className="store-report-dialog__appcopy">
                  <strong>{app.title}</strong>
                  <code>{app.id}</code>
                </span>
              </div>
              : <span className="store-eyebrow">Report</span>}
            <h2 id={titleId}>Report an app</h2>
          </div>
          <button type="button" className="rwds-dialog__close" onClick={close} aria-label="Close">×</button>
        </header>
        <p className="store-report-dialog__lead" id={`${titleId}-lead`}>
          A misleading app, a policy or trademark problem, or an install that does not work.
          Email is enough; you do not need a GitHub account.
        </p>
        <ReportForm appId={app?.id} title={app?.title} pageUrl={pageUrl} bare showContext={false} />
      </div>
    </dialog>
  </>;
}
