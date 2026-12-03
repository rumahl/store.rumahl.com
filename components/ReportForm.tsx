"use client";

import {useMemo, useState} from "react";

const REASONS = [
  {id: "listing", label: "App or policy issue"},
  {id: "install", label: "Install or runtime problem"},
  {id: "security", label: "Security vulnerability"},
  {id: "other", label: "Something else"},
] as const;

type Reason = (typeof REASONS)[number]["id"];

export function ReportForm({appId, title, pageUrl, bare = false, showContext = true}: {appId?: string; title?: string; pageUrl?: string; bare?: boolean; showContext?: boolean}) {
  const [reason, setReason] = useState<Reason>("listing");
  const [details, setDetails] = useState("");
  const security = reason === "security";
  const email = security ? "security@rumahl.com" : "support@rumahl.com";
  const subject = `[report] ${title || appId || "rumahl store"}${appId ? ` (${appId})` : ""}`;
  const reportBody = useMemo(() => [
    `App: ${title || "—"}${appId ? ` (${appId})` : ""}`,
    `Page: ${pageUrl || "—"}`,
    `Reason: ${REASONS.find((entry) => entry.id === reason)?.label ?? reason}`,
    "",
    "Details:",
    details.trim() || "(describe what is wrong and how to reproduce it)",
    "",
    "Please do not include passwords, tokens, recovery codes or personal data.",
  ].join("\n"), [appId, details, pageUrl, reason, title]);
  const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(reportBody.slice(0, 6000))}`;
  const github = `https://github.com/rumahl/apps/issues/new?title=${encodeURIComponent(subject)}&body=${encodeURIComponent(reportBody.slice(0, 4000))}`;

  return <div className={`store-report-form${bare ? " store-report-form--bare" : ""}`}>
    <div className="store-report-form__grid">
      <label>
        <span>What is the problem?</span>
        <select value={reason} onChange={(event) => setReason(event.target.value as Reason)}>
          {REASONS.map((entry) => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
        </select>
      </label>
      {appId && showContext ? <div className="store-report-form__context">
        <span>App</span>
        <strong>{title || appId}</strong>
        <code>{appId}</code>
      </div> : null}
    </div>
    <label>
      <span>Details</span>
      <textarea
        value={details}
        onChange={(event) => setDetails(event.target.value)}
        rows={7}
        maxLength={4000}
        placeholder="What is wrong, where did you see it, and what should happen instead?"
      />
    </label>
    <div className="store-report-form__actions">
      <a className="rwds-button" data-variant="primary" href={mailto}>Open email report</a>
      {security
        ? <a className="store-section-link" href="https://www.rumahl.com/security">Security policy and private advisory</a>
        : <a className="store-section-link" href={github} target="_blank" rel="noreferrer noopener">Use GitHub instead</a>}
    </div>
    <p className="store-report-form__note">
      {security
        ? "Security reports go privately to security@rumahl.com. Do not open a public issue for a vulnerability."
        : "This opens your email app with the report already filled in. The store does not send or store it. No GitHub account is required."}
    </p>
  </div>;
}
