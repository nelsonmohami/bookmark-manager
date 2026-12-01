const ALIAS_SSL_MODES = new Set(["prefer", "require", "verify-ca"]);

/**
 * node-postgres currently treats sslmode=prefer|require|verify-ca as verify-full,
 * and warns that pg 9 will weaken them. Hosted URLs (Neon, Vercel Postgres) ship
 * with sslmode=require. Rewrite those aliases to verify-full so certificate and
 * hostname checks stay on, and the warning goes away.
 *
 * Leaves the string untouched when sslmode is already explicit, or when
 * uselibpqcompat=true opts into libpq's weaker modes on purpose.
 */
export function withVerifyFullSsl(connectionString: string): string;
export function withVerifyFullSsl(connectionString: undefined): undefined;
export function withVerifyFullSsl(
  connectionString: string | undefined,
): string | undefined;
export function withVerifyFullSsl(
  connectionString: string | undefined,
): string | undefined {
  if (!connectionString) return connectionString;

  const queryIndex = connectionString.indexOf("?");
  if (queryIndex === -1) return connectionString;

  const params = connectionString.slice(queryIndex + 1).split("&");
  const compat = params.some((param) => {
    const [key, value] = splitParam(param);
    return key.toLowerCase() === "uselibpqcompat" && value === "true";
  });

  let rewritten = false;
  const next = params.map((param) => {
    const [key, value] = splitParam(param);
    if (key.toLowerCase() !== "sslmode") return param;
    if (compat || !ALIAS_SSL_MODES.has(value.toLowerCase())) return param;
    rewritten = true;
    return `${key}=verify-full`;
  });

  if (!rewritten) return connectionString;
  return `${connectionString.slice(0, queryIndex)}?${next.join("&")}`;
}

function splitParam(param: string): [string, string] {
  const eq = param.indexOf("=");
  if (eq === -1) return [param, ""];
  return [param.slice(0, eq), param.slice(eq + 1)];
}
