function sanitizeNextPath(
  raw: string | null | undefined,
  origin: string,
): string | null {
  if (!raw) return null;

  try {
    const url = new URL(raw, origin);
    if (url.origin !== origin) return null;

    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

export function readNextPathFromLocation(): string | null {
  if (typeof window === "undefined") return null;

  return sanitizeNextPath(
    new URLSearchParams(window.location.search).get("next"),
    window.location.origin,
  );
}

export function withNextPath(pathname: string, nextPath: string | null): string {
  return nextPath
    ? `${pathname}?next=${encodeURIComponent(nextPath)}`
    : pathname;
}
