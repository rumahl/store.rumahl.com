"use client";

import {Suspense, useEffect, useRef, useState} from "react";
import Link from "next/link";
import {usePathname, useSearchParams} from "next/navigation";
import {BrandLogo} from "@/components/BrandLogo";
import {OsAddressControl} from "@/components/OsAddressControl";
import {SiteNav, navItems} from "@/components/SiteNav";
import {ThemeSwitch} from "@/components/ThemeSwitch";

function SearchIcon() {
  return <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4 4" /></svg>;
}
function MenuIcon() {
  return <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M3 6h14M3 10h14M3 14h14" /></svg>;
}
function CloseIcon() {
  return <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>;
}

function NavbarSearch({inCatalog}: {inCatalog: boolean}) {
  const params = useSearchParams();
  const query = inCatalog ? params.get("q")?.slice(0, 120) ?? "" : "";
  return <form action="/apps" method="get" role="search">
    <SearchIcon />
    <label className="visually-hidden" htmlFor="store-search-input">Search apps</label>
    <input key={query} id="store-search-input" name="q" type="search" maxLength={120} defaultValue={query} placeholder="Search apps" autoComplete="off" autoFocus />
    {inCatalog && ["category", "sort", "availability"].map((name) => {
      const value = params.get(name);
      return value ? <input key={name} type="hidden" name={name} value={value} /> : null;
    })}
    <button type="submit" className="rwds-button" data-variant="primary" data-size="sm">Search</button>
  </form>;
}

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [sheetDrag, setSheetDrag] = useState(0);
  const dragStart = useRef<number | null>(null);
  const dragDistance = useRef(0);
  const searchButton = useRef<HTMLButtonElement>(null);

  const closeMenu = () => {
    setMenuOpen(false);
    setSheetDrag(0);
    dragStart.current = null;
    dragDistance.current = 0;
  };

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setSheetDrag(0);
    dragStart.current = null;
    dragDistance.current = 0;
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    root.style.scrollBehavior = previous;
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
        setSearchOpen(false);
        if (searchOpen) searchButton.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  return <>
  <header className="store-navigation">
    <div className="store-navigation__inner">
      <Link href="/" className="store-brand" aria-label="rumahl store home">
        <BrandLogo />
        <span className="store-brand__label" aria-hidden="true">Store</span>
      </Link>

      <SiteNav />

      <div className="store-nav-actions">
        <button
          ref={searchButton}
          type="button"
          className="store-icon-button store-search-button"
          aria-label={searchOpen ? "Close search" : "Search apps"}
          aria-expanded={searchOpen}
          aria-controls="store-search-panel"
          onClick={() => { setSearchOpen((value) => !value); setMenuOpen(false); }}
        >
          {searchOpen ? <CloseIcon /> : <SearchIcon />}
          <span className="store-search-button__label">{searchOpen ? "Close" : "Search"}</span>
        </button>
        <ThemeSwitch />
        <OsAddressControl variant="bar" />
      </div>

      {searchOpen ? <div id="store-search-panel" className="store-panel store-search-panel">
        <Suspense><NavbarSearch inCatalog={pathname === "/apps"} /></Suspense>
      </div> : null}

    </div>
  </header>
  <button
    type="button"
    className="store-dock-toggle"
    aria-label={menuOpen ? "Close menu" : "Open menu"}
    aria-expanded={menuOpen}
    aria-controls="store-mobile-nav"
    onClick={() => { setSearchOpen(false); setMenuOpen((value) => !value); setSheetDrag(0); dragStart.current = null; dragDistance.current = 0; }}
  >
    {menuOpen ? <CloseIcon /> : <MenuIcon />}
    <span>{menuOpen ? "Close" : "Menu"}</span>
  </button>
  {menuOpen ? <>
    <div className="store-sheet-scrim" onClick={closeMenu} aria-hidden="true" />
    <nav
      id="store-mobile-nav"
      className="store-mobile-nav store-mobile-sheet"
      aria-label="Store navigation"
      style={sheetDrag ? {transform: `translateY(${sheetDrag}px)`} : undefined}
    >
      <div
        className="store-sheet-grab"
        aria-hidden="true"
        onPointerDown={(event) => {
          dragStart.current = event.clientY;
          dragDistance.current = 0;
          event.currentTarget.setPointerCapture?.(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (dragStart.current === null) return;
          const distance = Math.max(0, event.clientY - dragStart.current);
          dragDistance.current = distance;
          setSheetDrag(distance);
        }}
        onPointerUp={() => {
          const distance = dragDistance.current;
          dragStart.current = null;
          dragDistance.current = 0;
          if (distance > 90) closeMenu();
          else setSheetDrag(0);
        }}
        onPointerCancel={() => {
          dragStart.current = null;
          dragDistance.current = 0;
          setSheetDrag(0);
        }}
      />
      {navItems.map((item) => <Link
        key={item.href}
        href={item.href}
        aria-current={item.href === "/" ? pathname === "/" ? "page" : undefined : pathname === item.href || pathname.startsWith(`${item.href}/`) ? "page" : undefined}
      >{item.label}</Link>)}
      <OsAddressControl variant="menu" />
    </nav>
  </> : null}
  </>;
}
