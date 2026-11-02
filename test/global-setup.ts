import { execSync } from "node:child_process";
import { getTestDatabaseUrl } from "./support/test-database";

/** Runs once before all integration tests: create the tables in the test DB. */
export default function globalSetup() {
  const databaseUrl = getTestDatabaseUrl();

  // `db push` syncs the schema without needing migration files.
  execSync("npx prisma db push", {
    env: { ...process.env, DATABASE_URL: databaseUrl },
    stdio: "inherit",
  });
}
