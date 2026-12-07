const descriptions: Record<string, string> = {
  "AI": "Local models and assistants that run on your own hardware, not someone else's cloud.",
  "Automation": "Make the house do the routine work while you get on with your day.",
  "Files": "Files, photos and documents that stay on hardware you own.",
  "Media": "Films, shows, music and audiobooks served from your own library.",
  "Networking": "Private access, name resolution and network services for your home.",
  "Productivity": "Notes, tasks, documents and everyday tools without the cloud.",
  "Security": "Passwords and network protection you keep in your own hands.",
  "Services": "Shared databases, caches and other building blocks that apps can use together.",
  "Sync & Backup": "Keep devices in step and keep the copies where you decide.",
  "Utilities": "Small tools that do one job well on rumahl OS.",
};

export function categorySlug(name: string): string {
  return name
    .normalize("NFKD")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function categoryHref(name: string): string {
  return `/categories/${categorySlug(name)}`;
}

export function categoryFromSlug(slug: string, categories: readonly string[]): string | null {
  const wanted = categorySlug(slug);
  return categories.find((category) => categorySlug(category) === wanted) ?? null;
}

export function categoryDescription(name: string): string {
  return descriptions[name] ?? `Apps and upcoming releases in ${name} for rumahl OS.`;
}
