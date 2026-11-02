const DEFAULT_URL =
  "postgresql://postgres:postgres@localhost:5433/bookmark_manager_test?schema=public";

/**
 * The URL integration tests run against. Defaults to the throwaway container
 * from docker-compose (port 5433). Override with TEST_DATABASE_URL.
 */
export function getTestDatabaseUrl(): string {
  const url = process.env.TEST_DATABASE_URL ?? DEFAULT_URL;

  // Safety net: tests delete every row, so refuse to run on anything that
  // doesn't look like a test database (for example your dev database).
  const dbName = new URL(url).pathname.replace("/", "");
  if (!dbName.endsWith("_test")) {
    throw new Error(
      `Refusing to run integration tests on "${dbName}". ` +
        `The database name must end with "_test".`,
    );
  }
  return url;
}
