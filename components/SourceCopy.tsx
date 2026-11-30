"use client";

import {useState} from "react";

export function SourceCopy({label = "Copy store URL", value}: {label?: string; value: string}) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }
  return <div className="store-source-copy">
    <code>{value}</code>
    <button type="button" className="rwds-button" data-variant="secondary" data-size="sm" onClick={() => void copy()}>
      {copied ? "Copied" : label}
    </button>
  </div>;
}
