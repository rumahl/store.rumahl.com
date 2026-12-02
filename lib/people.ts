/** URL slug for a developer display name. */
export function developerSlug(value: string): string {
  const slug = value
    .trim()
    .toLocaleLowerCase("en")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "developer";
}

export function developerHref(value: string): string {
  return `/developers/${encodeURIComponent(developerSlug(value))}`;
}

/** GitHub login rule; used to link a listing to the maintainer's profile. */
export function maintainerLogin(value: string): string | null {
  const login = value.trim();
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/.test(login)) return null;
  return login;
}

export function maintainerHref(login: string): string {
  return `/maintainers/${encodeURIComponent(login)}`;
}

export function githubProfile(login: string): string {
  return `https://github.com/${encodeURIComponent(login)}`;
}
