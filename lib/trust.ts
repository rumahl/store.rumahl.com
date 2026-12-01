/**
 * Signed store trust metadata, served byte-for-byte.
 *
 * rumahl OS verifies the root signature over these exact bytes, so the routes
 * must not parse and re-serialize the document.
 */
const DEFAULT_TRUST_URL = "https://raw.githubusercontent.com/rumahl/apps/main/trust/store-trust.json";
const DEFAULT_SIGNATURE_URL = "https://raw.githubusercontent.com/rumahl/apps/main/trust/store-trust.sig.json";
const MAX_BYTES = 256 * 1024;

export class TrustUnavailableError extends Error {
  constructor(message = "The store trust document is unavailable.") {
    super(message);
    this.name = "TrustUnavailableError";
  }
}

async function fetchText(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: {accept: "application/json"},
    redirect: "manual",
    next: {revalidate: 300},
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok || response.status >= 300) throw new TrustUnavailableError();
  const text = await response.text();
  if (!text || new TextEncoder().encode(text).byteLength > MAX_BYTES) {
    throw new TrustUnavailableError();
  }
  return text;
}

export function trustUrl(): string {
  return process.env.RUMAHL_TRUST_URL || DEFAULT_TRUST_URL;
}

export function trustSignatureUrl(): string {
  return process.env.RUMAHL_TRUST_SIGNATURE_URL || DEFAULT_SIGNATURE_URL;
}

export async function trustDocument(): Promise<string> {
  return fetchText(trustUrl());
}

export async function trustSignature(): Promise<string> {
  return fetchText(trustSignatureUrl());
}
