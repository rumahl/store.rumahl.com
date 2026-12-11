"use client";

import Link from "next/link";
import {usePathname, useRouter, useSearchParams} from "next/navigation";
import {useEffect, useRef, useState, type FormEvent, type KeyboardEvent} from "react";
import {MAX_SEARCH_QUERY} from "@/lib/search";

interface SearchResult {
  id: string;
  title: string;
  summary: string;
  iconUrl: string | null;
  categories: string[];
  publisher: string;
  signed: boolean;
  showcase: boolean;
  system: "app" | "service" | null;
}

function SearchIcon() {
  return <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4 4" /></svg>;
}

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function parseResults(value: unknown): SearchResult[] {
  const payload = record(value);
  const results = payload?.results;
  if (!Array.isArray(results) || results.length > 8) throw new Error("invalid search response");
  return results.map((item): SearchResult => {
    const result = record(item);
    if (!result
      || typeof result.id !== "string" || !result.id
      || typeof result.title !== "string" || !result.title
      || typeof result.summary !== "string"
      || (result.iconUrl !== null && typeof result.iconUrl !== "string")
      || !Array.isArray(result.categories)
      || result.categories.some((category) => typeof category !== "string")
      || typeof result.publisher !== "string"
      || typeof result.signed !== "boolean"
      || typeof result.showcase !== "boolean"
      || (result.system !== null && result.system !== "app" && result.system !== "service")) {
      throw new Error("invalid search result");
    }
    return {
      id: result.id,
      title: result.title,
      summary: result.summary,
      iconUrl: result.iconUrl,
      categories: result.categories.slice(0, 2) as string[],
      publisher: result.publisher,
      signed: result.signed,
      showcase: result.showcase,
      system: result.system,
    };
  });
}

function resultLabel(result: SearchResult): string {
  if (result.system === "service") return "System service";
  if (result.system === "app") return "System app";
  if (result.showcase) return "Upcoming";
  return result.categories[0] ?? result.publisher;
}

export function LiveSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const initialQuery = pathname === "/apps" ? (params.get("q") ?? "").slice(0, MAX_SEARCH_QUERY) : "";
  const [query, setQuery] = useState(initialQuery);
  const urlQuery = useRef(initialQuery);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    const next = pathname === "/apps" ? (params.get("q") ?? "").slice(0, MAX_SEARCH_QUERY) : "";
    if (next === urlQuery.current) return;
    urlQuery.current = next;
    setQuery(next);
  }, [pathname, params]);

  useEffect(() => {
    const trimmed = query.trim();
    request.current?.abort();
    setActive(-1);
    setFailed(false);
    if (!trimmed) {
      setResults([]);
      setOpen(false);
      setLoading(false);
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    const timer = window.setTimeout(() => {
      void fetch(`/api/search?q=${encodeURIComponent(trimmed)}`, {
        cache: "no-store",
        headers: {Accept: "application/json"},
        signal: controller.signal,
      }).then(async (response) => {
        if (!response.ok) throw new Error("search unavailable");
        const parsed = parseResults(await response.json());
        if (controller.signal.aborted) return;
        setResults(parsed);
        setOpen(true);
      }).catch((error: unknown) => {
        if (controller.signal.aborted || (error instanceof DOMException && error.name === "AbortError")) return;
        setResults([]);
        setFailed(true);
        setOpen(true);
      }).finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    }, 140);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && root.current?.contains(target)) return;
      setOpen(false);
      setActive(-1);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const searchHref = (value: string) => {
    const next = new URLSearchParams();
    next.set("q", value);
    if (pathname === "/apps") {
      for (const name of ["category", "sort", "availability"]) {
        const current = params.get(name);
        if (current) next.set(name, current);
      }
    }
    return `/apps?${next}`;
  };

  const submit = (event?: FormEvent) => {
    event?.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setOpen(false);
    setActive(-1);
    router.push(searchHref(trimmed));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) {
        setOpen(Boolean(query.trim()));
        setActive(-1);
        return;
      }
      if (!results.length) return;
      setActive((index) => event.key === "ArrowDown"
        ? index >= results.length - 1 ? 0 : index + 1
        : index <= 0 ? results.length - 1 : index - 1);
      return;
    }
    if (event.key === "Enter" && active >= 0 && results[active]) {
      event.preventDefault();
      const selected = results[active];
      setOpen(false);
      setActive(-1);
      router.push(`/apps/${encodeURIComponent(selected.id)}`);
    }
  };

  const showResults = open && Boolean(query.trim());

  return <div className="store-live-search" ref={root}>
    <form action="/apps" method="get" role="search" onSubmit={submit}>
      <SearchIcon />
      <label className="visually-hidden" htmlFor="store-search-input">Search apps</label>
      <input
        id="store-search-input"
        name="q"
        type="search"
        maxLength={MAX_SEARCH_QUERY}
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onFocus={() => setOpen(Boolean(query.trim()))}
        onKeyDown={onKeyDown}
        placeholder="Search apps"
        autoComplete="off"
        autoFocus
        aria-expanded={showResults}
        aria-controls="store-live-search-results"
        aria-activedescendant={active >= 0 && results[active] ? `store-live-result-${active}` : undefined}
      />
      <button type="submit" className="rwds-button" data-variant="primary" data-size="sm">Search</button>
    </form>

    {showResults ? <div id="store-live-search-results" className="store-live-search__results" role="listbox" aria-label="Search suggestions">
      {loading ? <p className="store-live-search__status" role="status">Searching…</p> : failed ? <p className="store-live-search__status" role="status">Search is unavailable.</p> : results.length ? results.map((result, index) => <Link
        key={result.id}
        id={`store-live-result-${index}`}
        href={`/apps/${encodeURIComponent(result.id)}`}
        className={index === active ? "store-live-search__item is-active" : "store-live-search__item"}
        role="option"
        aria-selected={index === active}
        onMouseEnter={() => setActive(index)}
        onClick={() => { setOpen(false); setActive(-1); }}
      >
        <span className="store-live-search__art" aria-hidden="true">
          {result.iconUrl ? <img src={result.iconUrl} alt="" loading="lazy" /> : (result.title.trim().slice(0, 1).toLocaleUpperCase() || "·")}
        </span>
        <span className="store-live-search__copy">
          <strong>{result.title}</strong>
          <small>{result.summary || result.publisher || resultLabel(result)}</small>
        </span>
        <span className="store-live-search__tags">
          {result.system ? <span className="store-search-badge store-search-badge--system">{resultLabel(result)}</span> : null}
          {result.system && !result.signed ? <span className="store-search-badge store-search-badge--warning">Unverified</span> : null}
          {result.signed && !result.showcase && !result.system ? <span className="store-search-badge">Signed</span> : null}
        </span>
      </Link>) : <p className="store-live-search__status" role="status">No apps match “{query.trim()}”.</p>}
      <Link href={searchHref(query.trim())} className="store-live-search__all" onClick={() => setOpen(false)}>
        <span>View all results</span><span aria-hidden="true">→</span>
      </Link>
    </div> : null}
  </div>;
}
