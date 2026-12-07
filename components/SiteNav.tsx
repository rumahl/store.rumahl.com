"use client";

import Link from "next/link";
import {usePathname} from "next/navigation";

export const navItems = [
  {href: "/", label: "Discover"},
  {href: "/apps", label: "Apps"},
  {href: "/services", label: "Services"},
  {href: "/themes", label: "Themes"},
  {href: "/permissions", label: "Permissions"},
  {href: "/submit", label: "Submit"},
] as const;

export function SiteNav() {
  const pathname = usePathname();
  const active = (href: string) => href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  return <nav className="store-desktop-nav" aria-label="Store navigation">
    {navItems.map((item) => <Link key={item.href} href={item.href} aria-current={active(item.href) ? "page" : undefined}>{item.label}</Link>)}
  </nav>;
}
