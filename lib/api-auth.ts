import "server-only";
import { auth } from "@/lib/auth";
import { isAllowedOrigin, parseOrigins } from "@/lib/allowed-origin";

const allowedOrigins = parseOrigins(process.env.EXTENSION_ORIGINS);

/** The signed-in user for a Route Handler request, or null. Never redirects. */
export async function getApiUser(request: Request) {
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user ?? null;
}

/** Rejects cross-site requests that don't come from the app or the extension. */
export function isAllowedApiOrigin(request: Request): boolean {
  return isAllowedOrigin(
    request.headers.get("origin"),
    request.url,
    [...allowedOrigins, ...parseOrigins(process.env.BETTER_AUTH_URL)],
  );
}
