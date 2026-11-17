import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/** The current session, or null. Cached per request. */
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

/**
 * The signed-in user, or a redirect to /login. Call this in every server
 * component, query and action that touches user data: proxy.ts only does an
 * optimistic check, and server actions are public endpoints.
 */
export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session.user;
}

/** Keeps a signed-in account off the login and signup pages. Guests may stay. */
export async function redirectSignedInUser() {
  const session = await getSession();
  if (session && !session.user.isAnonymous) redirect("/");
}
