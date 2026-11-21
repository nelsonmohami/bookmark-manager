/** Parses a comma-separated list of origins, e.g. the EXTENSION_ORIGINS env var. */
export function parseOrigins(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

/**
 * Whether a cookie-authenticated API request may be served. Requests without
 * an Origin header (same-origin GETs, curl) and same-origin requests pass;
 * cross-origin requests must come from an allowed origin, such as the
 * browser extension.
 */
export function isAllowedOrigin(
  origin: string | null,
  requestUrl: string,
  allowed: string[],
): boolean {
  if (!origin) return true;
  if (origin === new URL(requestUrl).origin) return true;
  return allowed.includes(origin);
}
