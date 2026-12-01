import { describe, expect, it } from "vitest";
import { withVerifyFullSsl } from "./pg-ssl";

const base = "postgresql://user:p%40ss@ep.example.com/db";

describe("withVerifyFullSsl", () => {
  it.each(["prefer", "require", "verify-ca"])(
    "rewrites sslmode=%s to verify-full",
    (mode) => {
      expect(withVerifyFullSsl(`${base}?schema=public&sslmode=${mode}`)).toBe(
        `${base}?schema=public&sslmode=verify-full`,
      );
    },
  );

  it("leaves verify-full, disable, no-verify, and missing sslmode unchanged", () => {
    const samples = [
      `${base}?sslmode=verify-full`,
      `${base}?sslmode=disable`,
      `${base}?sslmode=no-verify`,
      `${base}?schema=public`,
      base,
    ];
    for (const sample of samples) {
      expect(withVerifyFullSsl(sample)).toBe(sample);
    }
  });

  it("keeps libpq compatibility when uselibpqcompat=true", () => {
    const input = `${base}?sslmode=require&uselibpqcompat=true`;
    expect(withVerifyFullSsl(input)).toBe(input);
  });

  it("returns undefined when the connection string is missing", () => {
    expect(withVerifyFullSsl(undefined)).toBeUndefined();
  });
});
